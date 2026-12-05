// Preferences from Pengaturan. They are ordinary data (not secret), so they live in
// LOCAL storage (AsyncStorage), unlike the login token which lives in secure storage.
//   textSize         scales every AppText, for people who find the default text small (Week 2 · readable text)
//   motionAccess     the answer to Creativo's own "Izinkan akses sensor?" (Week 7 · sensor permission)
//   shakeToDiscover  shaking the phone on Beranda opens a random professional (Week 7 · sensor interaction)
//
// Week 12 · Task 02 Persistence: these values outlive the app. Every change is written to storage at
// once; when the app starts, they are read back before anything uses them (hydration), and the state is
// set from what was saved (rehydration). `hydration` records when that happened and which values were
// really found in storage, for the State & Lifecycle screen.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { localKeys, localStore } from '@/services/storage';

export type TextSize = 'normal' | 'large';
/** ask: never answered · allowed: "Izinkan" · denied: "Tolak" */
export type MotionAccess = 'ask' | 'allowed' | 'denied';

const TEXT_SCALE: Record<TextSize, number> = { normal: 1, large: 1.15 };

/** What the start-up read found: when, how long it took, and which keys had a saved value */
export interface Hydration {
  at: number;
  ms: number;
  saved: { textSize: boolean; motionAccess: boolean; shakeToDiscover: boolean };
}

interface PreferencesContextValue {
  /** False until the saved preferences were read from storage */
  ready: boolean;
  /** Null until the saved preferences were read */
  hydration: Hydration | null;
  /** Keys changed (and so written to storage) since the app was opened */
  savedNow: { textSize: boolean; motionAccess: boolean; shakeToDiscover: boolean };
  textSize: TextSize;
  textScale: number;
  setTextSize: (size: TextSize) => void;
  motionAccess: MotionAccess;
  setMotionAccess: (access: MotionAccess) => void;
  shakeToDiscover: boolean;
  setShakeToDiscover: (on: boolean) => void;
}

// Outside the provider (e.g. in tests) text keeps its normal size and sensors stay off
const PreferencesContext = createContext<PreferencesContextValue>({
  ready: true,
  hydration: null,
  savedNow: { textSize: false, motionAccess: false, shakeToDiscover: false },
  textSize: 'normal',
  textScale: 1,
  setTextSize: () => {},
  motionAccess: 'ask',
  setMotionAccess: () => {},
  shakeToDiscover: false,
  setShakeToDiscover: () => {},
});

const asAccess = (saved: unknown): MotionAccess => (saved === 'allowed' || saved === 'denied' ? saved : 'ask');

/**
 * Task 02 · hydration, outside React so it can be tested: reads every saved preference at once.
 * A key with nothing saved keeps its default, and `saved` says which keys really came from storage.
 */
export async function hydratePreferences(now: () => number = Date.now) {
  const started = now();
  const [size, access, shake] = await Promise.all([
    localStore.get<TextSize | null>(localKeys.textSize, null),
    localStore.get<MotionAccess | null>(localKeys.motionAccess, null),
    localStore.get<boolean | null>(localKeys.shakeToDiscover, null),
  ]);
  const values = {
    textSize: (size === 'large' ? 'large' : 'normal') as TextSize,
    motionAccess: asAccess(access),
    shakeToDiscover: shake !== false,
  };
  const finished = now();
  const hydration: Hydration = {
    at: finished,
    ms: finished - started,
    saved: { textSize: size !== null, motionAccess: access !== null, shakeToDiscover: shake !== null },
  };
  if (__DEV__) {
    console.log(
      `[state] Hydration (${hydration.ms} ms): ukuran teks=${size ?? 'normal (bawaan)'}, akses sensor=${access ?? 'ask (bawaan)'}, goyang=${shake ?? 'true (bawaan)'}`,
    );
  }
  return { values, hydration };
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [textSize, setSize] = useState<TextSize>('normal');
  const [motionAccess, setAccess] = useState<MotionAccess>('ask');
  const [shakeToDiscover, setShake] = useState(true);
  const [hydration, setHydration] = useState<Hydration | null>(null);
  const [savedNow, setSavedNow] = useState({ textSize: false, motionAccess: false, shakeToDiscover: false });

  // Hydration: read what was saved, then put it into the state (rehydration)
  useEffect(() => {
    hydratePreferences().then(({ values, hydration: done }) => {
      setSize(values.textSize);
      setAccess(values.motionAccess);
      setShake(values.shakeToDiscover);
      setHydration(done);
      setReady(true);
    });
  }, []);

  const setTextSize = useCallback((size: TextSize) => {
    setSize(size);
    setSavedNow((cur) => ({ ...cur, textSize: true }));
    localStore.set(localKeys.textSize, size);
    if (__DEV__) console.log(`[state] Disimpan ke AsyncStorage: ukuran teks = ${size}`);
  }, []);

  const setMotionAccess = useCallback((access: MotionAccess) => {
    setAccess(access);
    setSavedNow((cur) => ({ ...cur, motionAccess: true }));
    localStore.set(localKeys.motionAccess, access);
  }, []);

  const setShakeToDiscover = useCallback((on: boolean) => {
    setShake(on);
    setSavedNow((cur) => ({ ...cur, shakeToDiscover: true }));
    localStore.set(localKeys.shakeToDiscover, on);
    if (__DEV__) console.log(`[state] Disimpan ke AsyncStorage: goyang & temukan = ${on}`);
  }, []);

  const value = useMemo(
    () => ({
      ready,
      hydration,
      savedNow,
      textSize,
      textScale: TEXT_SCALE[textSize],
      setTextSize,
      motionAccess,
      setMotionAccess,
      shakeToDiscover,
      setShakeToDiscover,
    }),
    [ready, hydration, savedNow, textSize, setTextSize, motionAccess, setMotionAccess, shakeToDiscover, setShakeToDiscover],
  );
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
