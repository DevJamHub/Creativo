// Week 12 · Task 03: the only place Creativo talks to React Native's AppState.
// The slide's pattern, as one function: subscribe → receive the next status → (the caller responds) → cleanup.
//
//   const stop = subscribeAppState((next) => …);   // AppState.addEventListener('change', …)
//   stop();                                         // subscription.remove()

import { AppState } from 'react-native';

import type { AppStatus } from '@/models/lifecycle';

/** The status right now, before any change event */
export const currentAppStatus = (): AppStatus => AppState.currentState as AppStatus;

/** Listens for status changes; returns the cleanup that removes the listener */
export function subscribeAppState(onChange: (next: AppStatus) => void): () => void {
  const subscription = AppState.addEventListener('change', (next) => onChange(next as AppStatus));
  return () => subscription.remove();
}

/** Metro terminal log, like the slide's console.log('App State:', nextState) */
export function logLifecycle(message: string) {
  if (__DEV__) console.log(`[lifecycle] ${message}`);
}
