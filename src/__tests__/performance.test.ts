/// <reference types="jest" />
// Week 13 · Sprint 11 — Performance Optimization & Memory Management. The three tasks, as tests:
//   Task 01  monitor    FPS from frame timestamps, render counts from React's Profiler, JS heap,
//                       and the "sebelum → sesudah" comparison
//   Task 02  rendering  after liking one post, only that card renders again when the card is memoized
//                       AND its callbacks are stable; otherwise every card renders
//   Task 03  memory     timers/listeners are counted until cleanup: with cleanup nothing is left,
//                       without cleanup every open leaves two more running

import {
  averageMs,
  cardPropsEqual,
  cardsToRender,
  compareSnapshots,
  createResourceTracker,
  fpsFromFrames,
  recordRender,
  toMb,
  trimFrames,
  type CardProps,
  type PerfSnapshot,
} from '@/models/performance';
import type { Post } from '@/models/post';
import {
  clearSnapshots,
  getRenderStats,
  getSnapshots,
  isOptimized,
  onRender,
  readJsHeapMb,
  resetRenderStats,
  resources,
  saveSnapshot,
  setOptimized,
  subscribeOptimized,
  trackedInterval,
} from '@/services/perf.service';

let log: jest.SpyInstance;
beforeEach(() => {
  log = jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => log.mockRestore());

/** n frames spread evenly over the second before `now` */
const framesOver = (n: number, now: number) => Array.from({ length: n }, (_, i) => now - 1000 + ((i + 1) * 1000) / n);

describe('Task 01 · Monitor performance', () => {
  test('frame rate: 60 frames in the last second is 60 FPS, a blocked JS thread drops it', () => {
    expect(fpsFromFrames(framesOver(60, 5000), 5000)).toBe(60);
    expect(fpsFromFrames(framesOver(38, 5000), 5000)).toBe(38); // the slide's "sebelum: 38 FPS"
    expect(fpsFromFrames(framesOver(90, 5000), 5000)).toBe(60); // never above the screen's 60
    expect(fpsFromFrames([100, 200, 300], 5000)).toBe(0); // old frames don't count
  });

  test('old frame timestamps are dropped, so the list never grows', () => {
    expect(trimFrames([1000, 3500, 4200, 4900], 5000)).toEqual([4200, 4900]);
    expect(trimFrames([10, 20], 5000)).toEqual([]);
  });

  test('render counts and duration per component, as React Profiler reports them', () => {
    let stats = recordRender({}, 'PostCard', 2);
    stats = recordRender(stats, 'PostCard', 4);
    stats = recordRender(stats, 'Feed', 10);
    expect(stats.PostCard).toEqual({ count: 2, totalMs: 6, lastMs: 4 });
    expect(averageMs(stats.PostCard)).toBe(3);
    expect(averageMs(undefined)).toBe(0);

    resetRenderStats();
    onRender('PostCard', 'update', 1.5, 0, 0, 0);
    onRender('PostCard', 'update', 2.5, 0, 0, 0);
    expect(getRenderStats().PostCard.count).toBe(2);
    resetRenderStats();
    expect(getRenderStats()).toEqual({});
  });

  test('JS heap comes from Hermes, and is "not available" where the engine does not report it', () => {
    expect(readJsHeapMb()).toBeNull();
    (globalThis as { HermesInternal?: unknown }).HermesInternal = {
      getInstrumentedStats: () => ({ js_allocatedBytes: 48 * 1024 * 1024 }),
    };
    expect(readJsHeapMb()).toBe(48);
    delete (globalThis as { HermesInternal?: unknown }).HermesInternal;
    expect(toMb(1_900_000)).toBe(1.8);
  });

  test('before → after: each indicator is marked better, worse, or not measured', () => {
    const before: PerfSnapshot = {
      label: 'Sebelum',
      at: 1,
      optimized: false,
      jsFps: 38,
      heapMb: null,
      cardRenders: 30,
      cardAvgMs: 4.2,
      activeResources: 6,
    };
    const after: PerfSnapshot = {
      label: 'Sesudah',
      at: 2,
      optimized: true,
      jsFps: 58,
      heapMb: 41.5,
      cardRenders: 3,
      cardAvgMs: 4.2,
      activeResources: 2,
    };
    const rows = compareSnapshots(before, after);
    const row = (label: string) => rows.find((r) => r.label === label)!;
    expect(row('JS FPS')).toEqual({ label: 'JS FPS', before: '38 FPS', after: '58 FPS', improved: true });
    expect(row('JS heap')).toMatchObject({ before: '—', after: '41.5 MB', improved: null });
    expect(row('Render kartu feed')).toMatchObject({ before: '30 ×', after: '3 ×', improved: true });
    expect(row('Rata-rata per render').improved).toBeNull(); // same value
    expect(row('Timer/listener aktif').improved).toBe(true);
    expect(compareSnapshots(after, before).find((r) => r.label === 'JS FPS')!.improved).toBe(false);
  });

  test('snapshots are kept while the app runs and logged to the terminal', () => {
    clearSnapshots();
    const snap: PerfSnapshot = {
      label: 'Sebelum',
      at: 1,
      optimized: false,
      jsFps: 40,
      heapMb: 50,
      cardRenders: 12,
      cardAvgMs: 3,
      activeResources: 0,
    };
    saveSnapshot('before', snap);
    expect(getSnapshots()).toEqual({ before: snap, after: null });
    expect(log).toHaveBeenCalledWith(expect.stringContaining('[perf] Baseline (sebelum): JS 40 FPS'));
    clearSnapshots();
  });
});

describe('Task 02 · Optimize rendering', () => {
  const post = (id: string, likes = 0): Post => ({
    id,
    author_id: 'u1',
    image_paths: [`/uploads/${id}.jpg`],
    caption: '',
    kind: 'karya',
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z',
    like_count: likes,
    comment_count: 0,
  });
  /** The feed's list of card props, like renderItem builds it */
  const cards = (posts: Post[], liked: Set<string>, handlers: Pick<CardProps, 'onToggleLike' | 'onDelete'>): CardProps[] =>
    posts.map((p) => ({ post: p, isOwn: false, liked: liked.has(p.id), ...handlers }));
  /** What PostsProvider does on a like: only the liked post becomes a new object */
  const likeOne = (posts: Post[], id: string) => posts.map((p) => (p.id === id ? { ...p, like_count: p.like_count + 1 } : p));

  const posts = ['a', 'b', 'c', 'd', 'e'].map((id) => post(id));
  const stable = { onToggleLike: jest.fn(), onDelete: jest.fn() }; // useCallback: same functions every render

  test('sesudah: React.memo + stable callbacks → liking one post renders only that card', () => {
    const before = cards(posts, new Set(), stable);
    const after = cards(likeOne(posts, 'c'), new Set(['c']), stable);
    expect(cardsToRender(before, after, true)).toEqual(['c']);
  });

  test('sebelum: without React.memo every card renders again', () => {
    const before = cards(posts, new Set(), stable);
    const after = cards(likeOne(posts, 'c'), new Set(['c']), stable);
    expect(cardsToRender(before, after, false)).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  test('React.memo alone is not enough: new callback functions on each render make every card "changed"', () => {
    const inline = () => ({ onToggleLike: () => {}, onDelete: () => {} }); // arrow functions inside renderItem
    const before = cards(posts, new Set(), inline());
    const after = cards(likeOne(posts, 'c'), new Set(['c']), inline());
    expect(cardsToRender(before, after, true)).toHaveLength(5);
  });

  test('a card is equal only if every prop it shows is the same', () => {
    const base: CardProps = { post: posts[0], isOwn: false, liked: false, ...stable };
    expect(cardPropsEqual(base, { ...base })).toBe(true);
    expect(cardPropsEqual(base, { ...base, liked: true })).toBe(false);
    expect(cardPropsEqual(base, { ...base, post: { ...posts[0] } })).toBe(false); // a new post object
  });

  test('the optimization switch tells every screen at once', () => {
    const seen: boolean[] = [];
    const stop = subscribeOptimized(() => seen.push(isOptimized()));
    setOptimized(false);
    setOptimized(false); // no change, no notification
    setOptimized(true);
    stop();
    setOptimized(false);
    expect(seen).toEqual([false, true]);
    setOptimized(true);
  });
});

describe('Task 03 · Prevent memory leak', () => {
  /** A screen that starts a timer and a listener on mount, like the Jam demo widget */
  const mount = (tracker: ReturnType<typeof createResourceTracker>) => {
    const releaseTimer = tracker.start('timer', 'Jam demo');
    const releaseListener = tracker.start('listener', 'Jam demo');
    return () => {
      releaseTimer();
      releaseListener();
    };
  };

  test('with cleanup: opening and closing 5 times leaves nothing running', () => {
    const tracker = createResourceTracker();
    for (let i = 0; i < 5; i++) {
      const cleanup = mount(tracker);
      expect(tracker.count()).toBe(2); // only the open screen's own two
      cleanup(); // useEffect's return on unmount
    }
    expect(tracker.count()).toBe(0);
  });

  test('without cleanup: every open leaves a timer and a listener behind (memory leak)', () => {
    const tracker = createResourceTracker();
    for (let i = 0; i < 5; i++) mount(tracker); // the cleanup is never called
    expect(tracker.count('Jam demo')).toBe(10);
    expect(tracker.byKind()).toEqual({ timer: 5, listener: 5, subscription: 0, request: 0 });
  });

  test('a cleanup that runs twice is counted once, and watchers are told about every change', () => {
    const tracker = createResourceTracker();
    const changes = jest.fn();
    const stop = tracker.subscribe(changes);
    const release = tracker.start('subscription', 'Pesan');
    release();
    release();
    stop();
    tracker.start('timer', 'x');
    expect(tracker.count()).toBe(1);
    expect(changes).toHaveBeenCalledTimes(2); // start + one release; nothing after unsubscribe
  });

  test('a tracked setInterval stops ticking and is no longer counted after cleanup', () => {
    jest.useFakeTimers();
    const tick = jest.fn();
    const before = resources.count();
    const cleanup = trackedInterval('Tes', tick, 1000);
    jest.advanceTimersByTime(3000);
    expect(tick).toHaveBeenCalledTimes(3);
    expect(resources.count()).toBe(before + 1);
    cleanup(); // clearInterval
    jest.advanceTimersByTime(3000);
    expect(tick).toHaveBeenCalledTimes(3);
    expect(resources.count()).toBe(before);
    jest.useRealTimers();
  });
});
