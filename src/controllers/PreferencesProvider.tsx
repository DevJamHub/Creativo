// Preferences from Pengaturan. They are ordinary data (not secret), so they live in
// LOCAL storage (AsyncStorage), unlike the login token which lives in secure storage.
//   textSize         scales every AppText, for people who find the default text small (Week 2 · readable text)
//   motionAccess     the answer to Creativo's own "Izinkan akses sensor?" (Week 7 · sensor permission)
//   shakeToDiscover  shaking the phone on Beranda opens a random professional (Week 7 · sensor interaction)

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { localKeys, localStore } from '@/services/storage';

export type TextSize = 'normal' | 'large';
/** ask: never answered · allowed: "Izinkan" · denied: "Tolak" */
export type MotionAccess = 'ask' | 'allowed' | 'denied';

const TEXT_SCALE: Record<TextSize, number> = { normal: 1, large: 1.15 };

interface PreferencesContextValue {
  /** False until the saved preferences were read from storage */
  ready: boolean;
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
  textSize: 'normal',
  textScale: 1,
  setTextSize: () => {},
  motionAccess: 'ask',
  setMotionAccess: () => {},
  shakeToDiscover: false,
  setShakeToDiscover: () => {},
});

const asAccess = (saved: unknown): MotionAccess => (saved === 'allowed' || saved === 'denied' ? saved : 'ask');

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [textSize, setSize] = useState<TextSize>('normal');
  const [motionAccess, setAccess] = useState<MotionAccess>('ask');
  const [shakeToDiscover, setShake] = useState(true);

  useEffect(() => {
    Promise.all([
      localStore.get<TextSize>(localKeys.textSize, 'normal'),
      localStore.get<MotionAccess>(localKeys.motionAccess, 'ask'),
      localStore.get<boolean>(localKeys.shakeToDiscover, true),
    ]).then(([size, access, shake]) => {
      setSize(size === 'large' ? 'large' : 'normal');
      setAccess(asAccess(access));
      setShake(shake !== false);
      setReady(true);
    });
  }, []);

  const setTextSize = useCallback((size: TextSize) => {
    setSize(size);
    localStore.set(localKeys.textSize, size);
  }, []);

  const setMotionAccess = useCallback((access: MotionAccess) => {
    setAccess(access);
    localStore.set(localKeys.motionAccess, access);
  }, []);

  const setShakeToDiscover = useCallback((on: boolean) => {
    setShake(on);
    localStore.set(localKeys.shakeToDiscover, on);
  }, []);

  const value = useMemo(
    () => ({
      ready,
      textSize,
      textScale: TEXT_SCALE[textSize],
      setTextSize,
      motionAccess,
      setMotionAccess,
      shakeToDiscover,
      setShakeToDiscover,
    }),
    [ready, textSize, setTextSize, motionAccess, setMotionAccess, shakeToDiscover, setShakeToDiscover],
  );
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
