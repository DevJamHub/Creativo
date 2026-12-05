// Week 12 · App Lifecycle: the data side, pure so it is tested without a phone
// (src/__tests__/state.test.ts).
//
//   Launch ──▶ active ⇄ inactive ⇄ background ──▶ terminated (the process stops; nothing runs)
//
// React Native's AppState reports three of these: 'active' (in front, usable), 'inactive' (a short
// interruption: app switcher, a call, Control Center; iOS only) and 'background' (another app is in
// front). Launch and terminated are not events: the app starts, or it simply stops running.

/** What AppState.currentState / the 'change' event can say */
export type AppStatus = 'active' | 'inactive' | 'background' | 'unknown' | 'extension';

export interface LifecycleEntry {
  from: AppStatus;
  to: AppStatus;
  at: number;
  /** Only when coming back to 'active': how long the app was away from the front, in ms */
  awayMs: number | null;
}

export interface LifecycleState {
  status: AppStatus;
  /** When the app started (this process): the "launch" moment */
  launchedAt: number;
  /** When it left 'active' the last time, or null while it is in front */
  leftAt: number | null;
  /** How many times it came back to 'active' from inactive/background */
  resumes: number;
  /** Newest first, at most HISTORY_MAX */
  history: LifecycleEntry[];
}

export const HISTORY_MAX = 10;

export function initialLifecycle(status: AppStatus, now: number): LifecycleState {
  return { status, launchedAt: now, leftAt: status === 'active' ? null : now, resumes: 0, history: [] };
}

/**
 * The listener's job, as a pure function: AppState says `next`, so what changes?
 * Repeated reports of the same status are ignored, so one change is counted once.
 */
export function nextLifecycle(state: LifecycleState, next: AppStatus, now: number): LifecycleState {
  if (next === state.status) return state;
  const comingBack = next === 'active';
  const awayMs = comingBack && state.leftAt !== null ? now - state.leftAt : null;
  const entry: LifecycleEntry = { from: state.status, to: next, at: now, awayMs };
  return {
    status: next,
    launchedAt: state.launchedAt,
    // The first moment it left the front counts (active → inactive → background is one absence)
    leftAt: comingBack ? null : (state.leftAt ?? now),
    resumes: comingBack ? state.resumes + 1 : state.resumes,
    history: [entry, ...state.history].slice(0, HISTORY_MAX),
  };
}

/**
 * Whether work that only makes sense on screen should run: polling for new messages and
 * notifications. In the background it is paused (no data, no battery spent on a screen nobody
 * sees) and it starts again, with an immediate refresh, when the app is back in front.
 */
export const isForeground = (status: AppStatus) => status === 'active';

export const statusLabel: Record<AppStatus, string> = {
  active: 'Active · di depan layar',
  inactive: 'Inactive · interupsi sementara',
  background: 'Background · aplikasi lain di depan',
  unknown: 'Unknown · belum diketahui',
  extension: 'Extension',
};

/** "12 detik", "3 menit 5 detik" */
export function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} detik`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `${minutes} menit ${rest} detik` : `${minutes} menit`;
}

/** The terminal line for one change, like the slide's console.log('App State:', nextState) */
export function describeChange(entry: LifecycleEntry): string {
  const away = entry.awayMs !== null ? ` (kembali setelah ${formatDuration(entry.awayMs)})` : '';
  return `${entry.from} → ${entry.to}${away}`;
}
