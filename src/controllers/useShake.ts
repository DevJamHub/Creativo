// Week 7 · Sensor interaction inside Creativo itself: shake the phone on Beranda to open a random
// professional ("Goyang & Temukan"), for clients who want to be surprised by someone's karya.
//
//   phone shaken → accelerometer → total acceleration past 1.8 g twice within 1 s → vibrate → onShake()
//
// Only listens when everything agrees: the screen is visible, the user turned it on in Pengaturan,
// answered "Izinkan" (Pengaturan or Sensor Perangkat), and the phone has an accelerometer. Nothing is
// drawn here; the screen decides what a shake does.

import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { usePreferences } from '@/controllers/PreferencesProvider';
import { createShakeDetector, DISCOVER_SHAKE } from '@/models/sensor';
import { getSensorPermission, isSensorAvailable, logSensor, subscribeSensor, vibrate } from '@/services/sensor.service';

export function useShake(onShake: () => void) {
  const focused = useIsFocused();
  const { ready, motionAccess, shakeToDiscover } = usePreferences();
  const enabled = ready && focused && shakeToDiscover && motionAccess === 'allowed';
  /** True only once the listener is really running (sensor present, permission granted) */
  const [listening, setListening] = useState(false);

  // The newest callback, without restarting the sensor every render
  const onShakeRef = useRef(onShake);
  useEffect(() => {
    onShakeRef.current = onShake;
  });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let stop: (() => void) | null = null;

    (async () => {
      if (!(await isSensorAvailable('accelerometer'))) return;
      if ((await getSensorPermission('accelerometer')) !== 'granted' || cancelled) return;
      const detect = createShakeDetector(DISCOVER_SHAKE);
      stop = subscribeSensor('accelerometer', (raw) => {
        if (!detect(raw, Date.now())) return;
        logSensor('Goyangan terdeteksi di Beranda → membuka profesional acak');
        vibrate(300);
        onShakeRef.current();
      });
      setListening(true);
    })();

    return () => {
      cancelled = true;
      stop?.();
      setListening(false);
    };
  }, [enabled]);

  return { listening: enabled && listening };
}
