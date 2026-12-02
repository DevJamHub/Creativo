// Week 7 · Device Sensor: the data side ("Sensor Data · Understanding Sensor Data").
// A sensor gives numbers that change in real time, and they are processed before the UI uses them,
// in the order on the slide:
//
//   RAW DATA      what expo-sensors sends: { x, y, z } in the sensor's own unit (accelerometer: g)
//   FILTERING     low-pass smoothing, so the numbers on screen don't jitter
//   TRANSFORM     into the unit shown on screen (accelerometer: g × 9.81 = m/s²), rounded to 2 decimals
//   READY TO USE  { x: 0.42, y: 9.81, z: 0.15, timestamp: 1728530400000 } → cards, chart, insight
//
// Then the values are turned into something meaningful: how the phone is held, how fast it turns,
// how strong the magnetic field is, and whether it is being shaken (Task 03 · threshold).
// Everything here is pure, so it is tested without a phone (src/__tests__/sensor.test.ts).

import type { IconName } from '@/models/icon';

export type SensorKind = 'accelerometer' | 'gyroscope' | 'magnetometer';

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface SensorReading extends Vector3 {
  /** When the value was read, in ms since 1970 (Date.now()) */
  timestamp: number;
}

export interface SensorInfo {
  kind: SensorKind;
  label: string;
  /** What it detects, one line */
  detects: string;
  /** Unit shown on screen */
  unit: string;
  /** Raw value × scale = value in `unit` */
  scale: number;
  icon: IconName;
  /** What each axis means for this sensor, in the order x, y, z */
  axes: [string, string, string];
}

/** 1 g in m/s². expo-sensors reports the accelerometer in g; the screen shows m/s², like the slide. */
export const STANDARD_GRAVITY = 9.81;

export const sensors: Record<SensorKind, SensorInfo> = {
  accelerometer: {
    kind: 'accelerometer',
    label: 'Accelerometer',
    detects: 'Percepatan dan pergerakan perangkat',
    unit: 'm/s²',
    scale: STANDARD_GRAVITY,
    icon: 'walk-outline',
    axes: ['Kiri – Kanan', 'Atas – Bawah', 'Depan – Belakang'],
  },
  gyroscope: {
    kind: 'gyroscope',
    label: 'Gyroscope',
    detects: 'Kecepatan rotasi perangkat',
    unit: 'rad/s',
    scale: 1,
    icon: 'sync-outline',
    axes: ['Roll', 'Pitch', 'Yaw'],
  },
  magnetometer: {
    kind: 'magnetometer',
    label: 'Magnetometer',
    detects: 'Arah dan kekuatan medan magnet',
    unit: 'µT',
    scale: 1,
    icon: 'magnet-outline',
    axes: ['Sumbu X', 'Sumbu Y', 'Sumbu Z'],
  },
};

export const sensorKinds: SensorKind[] = ['accelerometer', 'gyroscope', 'magnetometer'];

/** Time between two readings, as on the slide: Accelerometer.setUpdateInterval(100) */
export const UPDATE_INTERVAL_MS = 100;
/** Readings kept for the chart: 60 × 100 ms = the last 6 seconds */
export const HISTORY_LENGTH = 60;
/** Share of the new value in the low-pass filter: 1 = no smoothing, lower = smoother but slower */
export const SMOOTHING = 0.5;

const round2 = (value: number) => Math.round(value * 100) / 100;

/** FILTERING: exponential low-pass filter. Without a previous value the new one is used as is. */
export function lowPass(previous: Vector3 | null, next: Vector3, alpha = SMOOTHING): Vector3 {
  if (!previous) return next;
  const mix = (a: number, b: number) => a + alpha * (b - a);
  return { x: mix(previous.x, next.x), y: mix(previous.y, next.y), z: mix(previous.z, next.z) };
}

/** TRANSFORM: raw value in the sensor's unit → the unit on screen, rounded to 2 decimals */
export function transform(raw: Vector3, kind: SensorKind): Vector3 {
  const { scale } = sensors[kind];
  return { x: round2(raw.x * scale), y: round2(raw.y * scale), z: round2(raw.z * scale) };
}

/**
 * The whole pipeline, raw → filtering → transform → ready to use.
 * `previousRaw` is the previous filtered raw value (kept by the caller), so the filter works in the
 * sensor's own unit; it is returned again as `filteredRaw` for the next reading.
 */
export function processReading(raw: Vector3, kind: SensorKind, previousRaw: Vector3 | null, timestamp: number, alpha = SMOOTHING) {
  const filteredRaw = lowPass(previousRaw, raw, alpha);
  const reading: SensorReading = { ...transform(filteredRaw, kind), timestamp };
  return { reading, filteredRaw };
}

/** Chart history: the newest reading at the end, at most `limit` readings */
export function appendHistory(history: SensorReading[], reading: SensorReading, limit = HISTORY_LENGTH): SensorReading[] {
  const next = history.length >= limit ? history.slice(history.length - limit + 1) : history.slice();
  next.push(reading);
  return next;
}

/** Length of the vector √(x² + y² + z²): total acceleration, rotation speed or field strength */
export function magnitude({ x, y, z }: Vector3): number {
  return Math.sqrt(x * x + y * y + z * z);
}

/** Console line in the slide's format: "Accelerometer: x=0.42, y=9.81, z=0.15" */
export function formatReading(kind: SensorKind, v: Vector3): string {
  return `${sensors[kind].label}: x=${v.x.toFixed(2)}, y=${v.y.toFixed(2)}, z=${v.z.toFixed(2)}`;
}

/* ------------------------------------------------------------------ */
/*  Meaningful data: what the numbers say                              */
/* ------------------------------------------------------------------ */

export type Posture = 'portrait' | 'landscape' | 'flat' | 'moving';

export const postureLabels: Record<Posture, string> = {
  portrait: 'Tegak (portrait)',
  landscape: 'Miring (landscape)',
  flat: 'Datar (layar menghadap atas/bawah)',
  moving: 'Sedang digerakkan',
};

/**
 * How the phone is held, from the accelerometer in m/s². At rest the sensor only feels gravity
 * (≈ 9.81 m/s²), and gravity pulls along the axis pointing down: Y when upright, X when sideways,
 * Z when lying flat. Far from 9.81 the phone is being moved, so it can't tell.
 * Absolute values are compared, so it reads the same on Android and iOS (their signs differ).
 */
export function postureOf(acc: Vector3): Posture {
  if (Math.abs(magnitude(acc) - STANDARD_GRAVITY) > 2.5) return 'moving';
  const ax = Math.abs(acc.x);
  const ay = Math.abs(acc.y);
  const az = Math.abs(acc.z);
  if (az >= ax && az >= ay) return 'flat';
  return ay >= ax ? 'portrait' : 'landscape';
}

export interface SensorInsight {
  label: string;
  value: string;
  detail: string;
}

/** Earth's own magnetic field is roughly 25–65 µT; much more means a magnet or speaker is close by */
const EARTH_FIELD_MAX = 100;

/** One processed fact per sensor, shown under the X/Y/Z cards */
export function insightOf(kind: SensorKind, reading: Vector3): SensorInsight {
  const size = magnitude(reading);
  switch (kind) {
    case 'accelerometer':
      return {
        label: 'Posisi HP',
        value: postureLabels[postureOf(reading)],
        detail: `Total percepatan ${size.toFixed(2)} m/s² (diam ≈ 9,81 karena gravitasi)`,
      };
    case 'gyroscope': {
      const degrees = (size * 180) / Math.PI;
      return {
        label: 'Rotasi',
        value: degrees < 5 ? 'Diam' : degrees < 90 ? 'Berputar pelan' : 'Berputar cepat',
        detail: `Kecepatan rotasi ${degrees.toFixed(0)}°/s (${size.toFixed(2)} rad/s)`,
      };
    }
    case 'magnetometer':
      return {
        label: 'Medan magnet',
        value: size > EARTH_FIELD_MAX ? 'Ada magnet di dekat HP' : 'Normal (medan bumi)',
        detail: `Kekuatan medan ${size.toFixed(1)} µT (medan bumi ±25–65 µT)`,
      };
  }
}

/* ------------------------------------------------------------------ */
/*  Task 03 · Shake detection with a threshold                          */
/* ------------------------------------------------------------------ */

export interface ShakeOptions {
  /** Total acceleration, in g, that counts as a jolt. At rest it is 1 g (gravity). */
  thresholdG: number;
  /** Jolts needed within `windowMs` */
  peaks: number;
  windowMs: number;
  /** After a shake, ignore jolts for this long so one shake isn't counted twice */
  cooldownMs: number;
}

/** Sensor Perangkat screen: one jolt past 1.5 g, like the slide (magnitude > threshold) */
export const DEMO_SHAKE: ShakeOptions = { thresholdG: 1.5, peaks: 1, windowMs: 1_000, cooldownMs: 1_000 };

/**
 * Beranda: shaking opens a random professional, so a single bump (putting the phone down, a step)
 * must not trigger it. It takes two strong jolts within one second.
 */
export const DISCOVER_SHAKE: ShakeOptions = { thresholdG: 1.8, peaks: 2, windowMs: 1_000, cooldownMs: 2_500 };

/**
 * Returns a function to feed every raw accelerometer reading (in g); it answers true once per shake.
 * A jolt is counted when the total acceleration crosses the threshold upward, so the several readings
 * of one swing count once.
 */
export function createShakeDetector(options: ShakeOptions) {
  const { thresholdG, peaks, windowMs, cooldownMs } = options;
  let above = false;
  let jolts: number[] = [];
  let lastShake = -Infinity;

  return function detect(raw: Vector3, now: number): boolean {
    const strong = magnitude(raw) > thresholdG;
    const crossed = strong && !above;
    above = strong;
    if (!crossed || now - lastShake < cooldownMs) return false;

    jolts = jolts.filter((t) => now - t <= windowMs);
    jolts.push(now);
    if (jolts.length < peaks) return false;

    jolts = [];
    lastShake = now;
    return true;
  };
}
