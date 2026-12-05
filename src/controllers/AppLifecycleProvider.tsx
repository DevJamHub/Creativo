// Week 12 · Task 03 Handle App Lifecycle. ONE AppState listener for the whole app, at the root,
// so screens don't each subscribe their own (slide: "hindari listener ganda").
//
//   1. Subscribe   AppState.addEventListener('change', …) when the app starts (lifecycle.service.ts)
//   2. Receive     the next status: active · inactive · background
//   3. Respond     nextLifecycle() records it; screens read `status` / `foreground`:
//                  Messages and Social pause their polling in the background and refresh on return
//   4. Cleanup     subscription.remove() when the provider unmounts
//
// Every change is printed in the Metro terminal: [lifecycle] active → background

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { describeChange, initialLifecycle, isForeground, nextLifecycle, type LifecycleState } from '@/models/lifecycle';
import { currentAppStatus, logLifecycle, subscribeAppState } from '@/services/lifecycle.service';

interface AppLifecycleValue extends LifecycleState {
  /** True while the app is in front and usable */
  foreground: boolean;
}

const fallback = initialLifecycle('active', 0);
// Outside the provider (e.g. in tests) the app counts as being in front
const AppLifecycleContext = createContext<AppLifecycleValue>({ ...fallback, foreground: true });

export function AppLifecycleProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LifecycleState>(() => initialLifecycle(currentAppStatus(), Date.now()));
  const latest = useRef(state);

  useEffect(() => {
    logLifecycle(`Launch → ${latest.current.status}`);
    // 1. Subscribe (AppState.addEventListener('change', …))
    const stop = subscribeAppState((next) => {
      // 2. Receive
      const updated = nextLifecycle(latest.current, next, Date.now());
      if (updated === latest.current) return;
      // 3. Respond: every screen reading useAppLifecycle() gets the new status
      latest.current = updated;
      setState(updated);
      logLifecycle(describeChange(updated.history[0]));
    });
    // 4. Cleanup (subscription.remove())
    return stop;
  }, []);

  const value = useMemo(() => ({ ...state, foreground: isForeground(state.status) }), [state]);
  return <AppLifecycleContext.Provider value={value}>{children}</AppLifecycleContext.Provider>;
}

export function useAppLifecycle() {
  return useContext(AppLifecycleContext);
}
