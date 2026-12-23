// Week 13 · Task 01: the live performance monitor on the "Performa & Memori" screen.
//
//   frame loop   requestAnimationFrame runs once per frame while JavaScript is free; counting the
//                frames in the last second gives the JS frame rate (60 = smooth, lower = jank)
//   every 1 s    read the JS heap (Hermes), the render counts (React Profiler) and the running
//                timers/listeners, then show them
//   cleanup      both loops stop when the screen loses focus (cancelAnimationFrame, clearInterval),
//                so the monitor itself never keeps running in the background (Task 03)

import { useFocusEffect } from 'expo-router';
import { useCallback, useState, useSyncExternalStore } from 'react';

import { fpsFromFrames, trimFrames, type RenderStats, type Resource } from '@/models/performance';
import { getRenderStats, isOptimized, readJsHeapMb, resources, subscribeOptimized } from '@/services/perf.service';

export const MONITOR_INTERVAL_MS = 1000;

export interface PerfReading {
  jsFps: number;
  heapMb: number | null;
  renders: RenderStats;
}

export function usePerfMonitor(): PerfReading {
  const [reading, setReading] = useState<PerfReading>({ jsFps: 0, heapMb: readJsHeapMb(), renders: getRenderStats() });

  useFocusEffect(
    useCallback(() => {
      let frames: number[] = [];
      let frameId = 0;

      // 1. Create: one callback per frame records its timestamp
      const onFrame = (t: number) => {
        frames.push(t);
        frameId = requestAnimationFrame(onFrame);
      };
      frameId = requestAnimationFrame(onFrame);

      // 2. Use: once a second, turn the timestamps into FPS and read the other numbers
      const timer = setInterval(() => {
        const now = performance.now();
        frames = trimFrames(frames, now);
        setReading({ jsFps: fpsFromFrames(frames, now), heapMb: readJsHeapMb(), renders: getRenderStats() });
      }, MONITOR_INTERVAL_MS);

      // 3–4. Unmount / blur → cleanup: stop both loops
      return () => {
        cancelAnimationFrame(frameId);
        clearInterval(timer);
      };
    }, []),
  );

  return reading;
}

/** Task 02 switch: rendering optimizations on (sesudah) or off (sebelum). Same value on every screen. */
export function useRenderOptimization(): boolean {
  return useSyncExternalStore(subscribeOptimized, isOptimized, isOptimized);
}

/** Task 03: the timers/listeners running right now, updated as soon as one starts or is cleaned up */
export function useActiveResources(): Resource[] {
  return useSyncExternalStore(resources.subscribe, resources.active, resources.active);
}
