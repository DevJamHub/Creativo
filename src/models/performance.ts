// Week 13 · Performance & Memory: the data side, pure so it is tested without a phone
// (src/__tests__/performance.test.ts).
//
//   Measure ──▶ Diagnose ──▶ Optimize ──▶ Verify      (slide: "ukur sebelum optimasi")
//
//   Task 01  monitor    JS frame rate from frame timestamps, JS heap, React render counts → a snapshot
//   Task 02  rendering  which feed cards must render again after a change (React.memo's question)
//   Task 03  memory     every listener/timer that is started is counted until it is released

import type { Post } from './post';
import type { PublicProfile } from './profile';

// ─── Task 01 · Monitor performance ─────────────────────────────────────────────────────────

/** Frames counted over this window give "frames per second" */
export const FPS_WINDOW_MS = 1000;
/** A phone screen refreshes 60 times a second; the JS thread should keep up */
export const TARGET_FPS = 60;

/**
 * Frames per second from requestAnimationFrame timestamps (ms): how many frames the JS thread
 * managed in the last second. A busy JS thread skips frames, so the number drops.
 */
export function fpsFromFrames(timestamps: number[], now: number, windowMs = FPS_WINDOW_MS): number {
  const from = now - windowMs;
  const frames = timestamps.filter((t) => t > from && t <= now).length;
  return Math.min(TARGET_FPS, Math.round((frames * 1000) / windowMs));
}

/** Keeps only the timestamps that can still count, so the list never grows without limit */
export function trimFrames(timestamps: number[], now: number, windowMs = FPS_WINDOW_MS): number[] {
  const from = now - windowMs;
  const first = timestamps.findIndex((t) => t > from);
  return first === -1 ? [] : timestamps.slice(first);
}

/** How many times each component rendered, and how long React spent on it (React Profiler) */
export interface RenderStat {
  count: number;
  totalMs: number;
  lastMs: number;
}
export type RenderStats = Record<string, RenderStat>;

/** One <Profiler onRender> call: component `id` rendered and took `actualMs` */
export function recordRender(stats: RenderStats, id: string, actualMs: number): RenderStats {
  const prev = stats[id] ?? { count: 0, totalMs: 0, lastMs: 0 };
  return { ...stats, [id]: { count: prev.count + 1, totalMs: prev.totalMs + actualMs, lastMs: actualMs } };
}

export const averageMs = (stat: RenderStat | undefined) => (stat && stat.count ? stat.totalMs / stat.count : 0);

/** One measurement: what the monitor showed at a moment, plus numbers read from the phone's tools */
export interface PerfSnapshot {
  label: string;
  at: number;
  /** Rendering optimizations on (Task 02) when it was taken */
  optimized: boolean;
  jsFps: number;
  /** JS heap in MB (Hermes); null where the engine doesn't report it (web) */
  heapMb: number | null;
  /** Feed cards rendered since the counters were reset */
  cardRenders: number;
  /** Average time per card render, ms */
  cardAvgMs: number;
  /** Timers and listeners still running */
  activeResources: number;
}

export type Better = 'higher' | 'lower';
export interface ComparisonRow {
  label: string;
  before: string;
  after: string;
  /** true = improved, false = worse, null = same or not measured */
  improved: boolean | null;
}

const fmt = (n: number | null, unit: string, digits = 0) => (n === null ? '—' : `${n.toFixed(digits)} ${unit}`.trim());

function judge(before: number | null, after: number | null, better: Better): boolean | null {
  if (before === null || after === null || before === after) return null;
  return better === 'higher' ? after > before : after < before;
}

/** The slide's "sebelum → sesudah" table, from two snapshots */
export function compareSnapshots(before: PerfSnapshot, after: PerfSnapshot): ComparisonRow[] {
  const rows: [string, number | null, number | null, Better, string, number][] = [
    ['JS FPS', before.jsFps, after.jsFps, 'higher', 'FPS', 0],
    ['JS heap', before.heapMb, after.heapMb, 'lower', 'MB', 1],
    ['Render kartu feed', before.cardRenders, after.cardRenders, 'lower', '×', 0],
    ['Rata-rata per render', before.cardAvgMs, after.cardAvgMs, 'lower', 'ms', 2],
    ['Timer/listener aktif', before.activeResources, after.activeResources, 'lower', '', 0],
  ];
  return rows.map(([label, b, a, better, unit, digits]) => ({
    label,
    before: fmt(b, unit, digits),
    after: fmt(a, unit, digits),
    improved: judge(b, a, better),
  }));
}

/** Bytes → MB, one decimal */
export const toMb = (bytes: number) => Math.round((bytes / (1024 * 1024)) * 10) / 10;

// ─── Task 02 · Optimize rendering ───────────────────────────────────────────────────────────

/** The props a feed card gets (PostCard) */
export interface CardProps {
  post: Post;
  author?: PublicProfile;
  isOwn: boolean;
  liked: boolean;
  onToggleLike: (postId: string) => void;
  onDelete: (post: Post) => void;
  onShareUnavailable?: () => void;
}

/**
 * React.memo's comparison for a feed card: render again only if something it shows changed.
 * Objects are compared by reference (===): an unchanged post keeps the same object after
 * `setPosts(cur => cur.map(...))`, so only the card whose post was replaced renders again.
 * The callbacks must be stable too (useCallback), or every card would look "changed".
 */
export function cardPropsEqual(prev: CardProps, next: CardProps): boolean {
  return (
    prev.post === next.post &&
    prev.author === next.author &&
    prev.isOwn === next.isOwn &&
    prev.liked === next.liked &&
    prev.onToggleLike === next.onToggleLike &&
    prev.onDelete === next.onDelete &&
    prev.onShareUnavailable === next.onShareUnavailable
  );
}

/** Ids of the cards that render again when the list goes from `before` to `after` */
export function cardsToRender(before: CardProps[], after: CardProps[], memoized: boolean): string[] {
  return after
    .filter((next) => {
      if (!memoized) return true; // without React.memo every visible card renders with its parent
      const prev = before.find((p) => p.post.id === next.post.id);
      return !prev || !cardPropsEqual(prev, next);
    })
    .map((p) => p.post.id);
}

// ─── Task 03 · Prevent memory leaks ─────────────────────────────────────────────────────────

export type ResourceKind = 'timer' | 'listener' | 'subscription' | 'request';

export interface Resource {
  id: number;
  kind: ResourceKind;
  owner: string;
  startedAt: number;
}

/**
 * Counts what is running: `start()` when a timer/listener is created, the returned function when
 * it is cleaned up. Whatever is still here after its screen closed is a leak.
 */
export function createResourceTracker(now: () => number = Date.now) {
  let nextId = 1;
  let active: Resource[] = [];
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  return {
    start(kind: ResourceKind, owner: string): () => void {
      const resource: Resource = { id: nextId++, kind, owner, startedAt: now() };
      active = [...active, resource];
      emit();
      let released = false;
      return () => {
        if (released) return; // cleanup may run twice; count it once
        released = true;
        active = active.filter((r) => r.id !== resource.id);
        emit();
      };
    },
    active: () => active,
    count: (owner?: string) => (owner ? active.filter((r) => r.owner === owner).length : active.length),
    byKind(): Record<ResourceKind, number> {
      const out: Record<ResourceKind, number> = { timer: 0, listener: 0, subscription: 0, request: 0 };
      for (const r of active) out[r.kind] += 1;
      return out;
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type ResourceTracker = ReturnType<typeof createResourceTracker>;
