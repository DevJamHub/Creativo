// Week 7 · Sprint 06: connect Creativo to a device sensor. One hook per screen does the whole flow:
//
//   1. check     is the sensor on this phone? (device capability) · what did the user answer?
//   2. permission "Izinkan akses sensor?" → Izinkan / Tolak, then the operating system's permission
//   3. listen    expo-sensors listener, one reading every 100 ms, only while the screen is visible
//   4. process   raw → filtering → transform → ready to use (models/sensor.ts)
//   5. state     the newest reading and the last 6 s for the chart; the UI re-renders on each reading
//   6. interact  accelerometer only: a shake past the threshold vibrates and shows "Goyang terdeteksi!"
//
// The sensor's status at any moment is exactly one of SensorStatus, decided by sensorStatus() below,
// which is pure so the permission flow can be tested without a phone.

import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { usePreferences, type MotionAccess } from '@/controllers/PreferencesProvider';
import {
  appendHistory,
  createShakeDetector,
  DEMO_SHAKE,
  processReading,
  transform,
  type SensorKind,
  type SensorReading,
  type Vector3,
} from '@/models/sensor';
import {
  createReadingLogger,
  getSensorPermission,
  isSensorAvailable,
  logSensor,
  openAppSettings,
  requestSensorPermission,
  subscribeSensor,
  vibrate,
  type SensorPermission,
} from '@/services/sensor.service';

export type SensorStatus =
  /** Checking the sensor and the saved answer */
  | 'checking'
  /** This phone has no such sensor */
  | 'unavailable'
  /** Never asked: show "Izinkan akses sensor?" */
  | 'ask'
  /** "Tolak", or the system said no but may ask again */
  | 'denied'
  /** The system said no for good: only the phone's Settings can change it */
  | 'blocked'
  /** Reading data */
  | 'active'
  /** Allowed, but stopped with "Jeda" */
  | 'paused';

export interface SensorCheck {
  available: boolean;
  permission: SensorPermission;
}

/** Where the permission flow stands, from the device, the user's answer and the system permission */
export function sensorStatus(check: SensorCheck | null, access: MotionAccess, paused: boolean): SensorStatus {
  if (!check) return 'checking';
  if (!check.available) return 'unavailable';
  if (access === 'ask') return 'ask';
  if (access === 'denied') return 'denied';
  if (check.permission === 'blocked') return 'blocked';
  if (check.permission === 'denied') return 'denied';
  return paused ? 'paused' : 'active';
}

/** How long "Goyang terdeteksi!" stays on screen */
const SHAKE_ALERT_MS = 1_500;

export function useSensor(kind: SensorKind) {
  const { ready, motionAccess, setMotionAccess } = usePreferences();
  const focused = useIsFocused();
  const [check, setCheck] = useState<(SensorCheck & { kind: SensorKind }) | null>(null);
  const [paused, setPaused] = useState(false);
  const [data, setData] = useState<{ kind: SensorKind; reading: SensorReading | null; history: SensorReading[] }>({
    kind,
    reading: null,
    history: [],
  });
  const [shakes, setShakes] = useState(0);
  const [shaking, setShaking] = useState(false);
  const shakeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Bumped when the app comes back to the foreground, e.g. from the phone's Settings after "Buka Pengaturan"
  const [recheck, setRecheck] = useState(0);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setRecheck((n) => n + 1);
    });
    return () => sub.remove();
  }, []);

  // 1. Device capability and the current system permission, again whenever the sensor changes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const available = await isSensorAvailable(kind);
      const permission = available ? await getSensorPermission(kind) : 'denied';
      if (cancelled) return;
      logSensor(`${kind}: ${available ? 'tersedia' : 'TIDAK tersedia di perangkat ini'} · izin sistem ${permission}`);
      setCheck({ kind, available, permission });
    })();
    return () => {
      cancelled = true;
    };
  }, [kind, recheck]);

  const current = ready && check?.kind === kind ? check : null;
  const status = sensorStatus(current, motionAccess, paused);
  const listening = status === 'active' && focused;

  // 3–6. Listener: on while active and visible; removed on Jeda, on leaving the screen and on switching sensor
  useEffect(() => {
    if (!listening) return;
    let previousRaw: Vector3 | null = null;
    let fresh = true;
    const detectShake = kind === 'accelerometer' ? createShakeDetector(DEMO_SHAKE) : null;
    const log = createReadingLogger(kind);

    const stop = subscribeSensor(kind, (raw) => {
      const now = Date.now();
      const { reading, filteredRaw } = processReading(raw, kind, previousRaw, now);
      previousRaw = filteredRaw;
      // A new session starts the chart from empty
      const restart = fresh;
      fresh = false;
      setData((d) => ({ kind, reading, history: appendHistory(restart || d.kind !== kind ? [] : d.history, reading) }));

      const shook = detectShake?.(raw, now) ?? false;
      log(transform(raw, kind), now, shook ? 'Gerakan terdeteksi' : undefined);
      if (shook) {
        vibrate(500);
        setShakes((n) => n + 1);
        setShaking(true);
        if (shakeTimer.current) clearTimeout(shakeTimer.current);
        shakeTimer.current = setTimeout(() => setShaking(false), SHAKE_ALERT_MS);
      }
    });
    return stop;
  }, [listening, kind]);

  useEffect(
    () => () => {
      if (shakeTimer.current) clearTimeout(shakeTimer.current);
    },
    [],
  );

  /** "Izinkan": remember the answer, then ask the operating system */
  async function allow() {
    setMotionAccess('allowed');
    setPaused(false);
    const permission = await requestSensorPermission(kind);
    setCheck((c) => (c && c.kind === kind ? { ...c, permission } : c));
  }

  /** "Tolak": the sensor stays off; nothing is read */
  function deny() {
    setMotionAccess('denied');
    logSensor('Akses sensor ditolak pengguna → sensor tidak dinyalakan');
  }

  const shown = data.kind === kind ? data : { reading: null, history: [] };
  return {
    status,
    reading: shown.reading,
    history: shown.history,
    /** Shakes counted since the screen opened, and whether "Goyang terdeteksi!" is showing */
    shake: { count: shakes, detected: shaking && status === 'active' },
    allow,
    deny,
    pause: () => setPaused(true),
    resume: () => setPaused(false),
    openSettings: openAppSettings,
  };
}
