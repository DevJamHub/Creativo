// Week 7 · Sensor API: how the app reaches the hardware.
//
//   Creativo ──▶ expo-sensors (Sensor API) ──▶ Android / iOS ──▶ accelerometer · gyroscope · magnetometer
//
// The app never talks to the sensor chip itself. It asks the library, the library asks the operating
// system, and the operating system handles the hardware, permissions and security (hardware abstraction).
// This is the only file that imports expo-sensors; screens use the useSensor / useShake controllers.

import { Accelerometer, Gyroscope, Magnetometer } from 'expo-sensors';
import { Linking, Platform, Vibration } from 'react-native';

import { formatReading, sensors, UPDATE_INTERVAL_MS, type SensorKind, type Vector3 } from '@/models/sensor';

/** The part of each expo-sensors module Creativo uses; Accelerometer, Gyroscope and Magnetometer share it */
interface SensorModule {
  isAvailableAsync(): Promise<boolean>;
  getPermissionsAsync(): Promise<{ granted: boolean; canAskAgain: boolean }>;
  requestPermissionsAsync(): Promise<{ granted: boolean; canAskAgain: boolean }>;
  setUpdateInterval(intervalMs: number): void;
  addListener(listener: (measurement: Vector3) => void): { remove(): void };
}

const modules: Record<SensorKind, SensorModule> = {
  accelerometer: Accelerometer,
  gyroscope: Gyroscope,
  magnetometer: Magnetometer,
};

/** granted · denied (can be asked again) · blocked (only the phone's Settings can change it) */
export type SensorPermission = 'granted' | 'denied' | 'blocked';

const toPermission = ({ granted, canAskAgain }: { granted: boolean; canAskAgain: boolean }): SensorPermission =>
  granted ? 'granted' : canAskAgain ? 'denied' : 'blocked';

/** Device capability: not every phone has every sensor (the web has no magnetometer, for example) */
export async function isSensorAvailable(kind: SensorKind): Promise<boolean> {
  try {
    return await modules[kind].isAvailableAsync();
  } catch {
    return false;
  }
}

/** The permission as it is now, without asking */
export async function getSensorPermission(kind: SensorKind): Promise<SensorPermission> {
  try {
    return toPermission(await modules[kind].getPermissionsAsync());
  } catch {
    return 'denied';
  }
}

/**
 * Asks the operating system (runtime permission). Android has no runtime permission for motion
 * sensors, so it answers "granted" at once; iOS may show its Motion & Fitness dialog; a mobile
 * browser asks on this tap.
 */
export async function requestSensorPermission(kind: SensorKind): Promise<SensorPermission> {
  try {
    const permission = toPermission(await modules[kind].requestPermissionsAsync());
    logSensor(`Izin ${sensors[kind].label} → ${permission}`);
    return permission;
  } catch {
    return 'denied';
  }
}

/**
 * Starts the listener: the sensor sends a reading every `intervalMs` (the slide's
 * Accelerometer.setUpdateInterval(100) + Accelerometer.addListener). Returns the cleanup function,
 * which removes the listener (subscription.remove()) so the sensor stops when the screen closes.
 */
export function subscribeSensor(kind: SensorKind, listener: (raw: Vector3) => void, intervalMs = UPDATE_INTERVAL_MS): () => void {
  const sensor = modules[kind];
  // iOS reports the accelerometer with the opposite sign of Android (CoreMotion: upright → y = -1 g).
  // Flipped here so both read like the slide: upright → y = +9.81 m/s².
  const sign = kind === 'accelerometer' && Platform.OS === 'ios' ? -1 : 1;
  sensor.setUpdateInterval(intervalMs);
  const subscription = sensor.addListener(({ x, y, z }) => listener({ x: x * sign, y: y * sign, z: z * sign }));
  logSensor(`${sensors[kind].label} aktif → listener dipasang, data setiap ${intervalMs} ms`);
  return () => {
    subscription.remove();
    logSensor(`${sensors[kind].label} berhenti → listener dilepas (cleanup)`);
  };
}

/** Feedback for a shake (Task 03): the slide's Vibration.vibrate(500). iOS uses its own fixed length. */
export function vibrate(ms = 500) {
  Vibration.vibrate(ms);
}

/** "Buka Pengaturan": the app's page in the phone's Settings, where a blocked permission can be turned on */
export function openAppSettings() {
  Linking.openSettings().catch(() => {});
}

/* ------------------------------------------------------------------ */
/*  Console log (Metro terminal), like the slide's Expo Go console      */
/* ------------------------------------------------------------------ */

export function logSensor(message: string) {
  if (__DEV__) console.log(`[sensor] ${message}`);
}

/**
 * Prints readings as "Accelerometer: x=0.42, y=9.81, z=0.15". Ten lines a second would bury
 * everything else in Metro, so it prints at most once per `everyMs`, plus every reading with a note
 * ("← Gerakan terdeteksi").
 */
export function createReadingLogger(kind: SensorKind, everyMs = 1_000) {
  let last = -Infinity;
  return (value: Vector3, now: number, note?: string) => {
    if (!__DEV__ || (!note && now - last < everyMs)) return;
    last = now;
    console.log(`[sensor] ${formatReading(kind, value)}${note ? `  ← ${note}` : ''}`);
  };
}
