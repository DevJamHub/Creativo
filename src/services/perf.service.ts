// Week 13 · the device side of performance monitoring, in one place:
//   renders     React's <Profiler onRender> reports every render of the feed and its cards here
//   heap        the JS heap size, read from the Hermes engine (Expo Go and builds use Hermes)
//   resources   the app-wide tracker: timers/listeners are counted from start until cleanup
//   switch      rendering optimizations on/off, so the same feed can be measured before and after
//   snapshots   the "sebelum" and "sesudah" measurements, kept while the app is running
//
// CPU and native RAM are not readable from JavaScript: they come from the phone's tools
// (Expo dev menu → Performance monitor, Android Studio Profiler, Xcode Instruments).

import type { ProfilerOnRenderCallback } from 'react';

import { createResourceTracker, recordRender, toMb, type PerfSnapshot, type RenderStats } from '@/models/performance';

// ─── Render counts (Task 01 + 02) ───────────────────────────────────────────────────────────

let renderStats: RenderStats = {};

/** Passed to <Profiler id="…" onRender={onRender}>: counts renders and their duration per id */
export const onRender: ProfilerOnRenderCallback = (id, _phase, actualDuration) => {
  renderStats = recordRender(renderStats, id, actualDuration);
};

export const getRenderStats = () => renderStats;

export function resetRenderStats() {
  renderStats = {};
  logPerf('Penghitung render direset');
}

// ─── JS heap (Task 01) ──────────────────────────────────────────────────────────────────────

interface HermesStats {
  js_allocatedBytes?: number;
  js_heapSize?: number;
}
interface HermesGlobal {
  HermesInternal?: { getInstrumentedStats?: () => HermesStats };
}

/** Memory used by JavaScript objects right now, in MB; null if the engine doesn't say (web, tests) */
export function readJsHeapMb(): number | null {
  const stats = (globalThis as HermesGlobal).HermesInternal?.getInstrumentedStats?.();
  const bytes = stats?.js_allocatedBytes ?? stats?.js_heapSize;
  return typeof bytes === 'number' ? toMb(bytes) : null;
}

// ─── Resources (Task 03) ────────────────────────────────────────────────────────────────────

/** Every timer/listener started through trackedInterval/trackedListener is counted here */
export const resources = createResourceTracker();

/** setInterval that is counted until its cleanup runs. Returns the cleanup. */
export function trackedInterval(owner: string, fn: () => void, ms: number): () => void {
  const id = setInterval(fn, ms);
  const release = resources.start('timer', owner);
  return () => {
    clearInterval(id);
    release();
  };
}

// ─── Optimization switch (Task 02) ──────────────────────────────────────────────────────────

let optimized = true;
const switchListeners = new Set<() => void>();

export const isOptimized = () => optimized;

export function setOptimized(next: boolean) {
  if (next === optimized) return;
  optimized = next;
  switchListeners.forEach((l) => l());
  logPerf(`Optimasi rendering ${next ? 'AKTIF (React.memo + useCallback)' : 'MATI (versi sebelum optimasi)'}`);
}

export function subscribeOptimized(listener: () => void): () => void {
  switchListeners.add(listener);
  return () => {
    switchListeners.delete(listener);
  };
}

// ─── Snapshots (sebelum / sesudah) ──────────────────────────────────────────────────────────

const snapshots: { before: PerfSnapshot | null; after: PerfSnapshot | null } = { before: null, after: null };

export const getSnapshots = () => ({ ...snapshots });

export function saveSnapshot(which: 'before' | 'after', snapshot: PerfSnapshot) {
  snapshots[which] = snapshot;
  logPerf(
    `${which === 'before' ? 'Baseline (sebelum)' : 'Hasil (sesudah)'}: JS ${snapshot.jsFps} FPS, heap ${snapshot.heapMb ?? '—'} MB, ` +
      `${snapshot.cardRenders} render kartu (${snapshot.cardAvgMs.toFixed(2)} ms/render), ${snapshot.activeResources} timer/listener aktif`,
  );
}

export function clearSnapshots() {
  snapshots.before = null;
  snapshots.after = null;
}

/** Metro terminal log */
export function logPerf(message: string) {
  if (__DEV__) console.log(`[perf] ${message}`);
}
