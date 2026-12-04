// Week 10 · Location Provider API: how Creativo gets the phone's position.
//
//   Creativo ──▶ expo-location (Location Provider API) ──▶ Android / iOS ──▶ GPS provider (satellites)
//                                                                       └─▶ network provider (Wi-Fi / cellular)
//
// The operating system picks and mixes the providers; the app only asks for an accuracy level.
// This is the only file that imports expo-location; the screen uses the useLocation controller.

import * as Location from 'expo-location';

import { formatAddress, toReading, trackingModes, type Coordinates, type LocationReading, type TrackingMode } from '@/models/location';

/** granted · denied (can be asked again) · blocked (only the phone's Settings can change it) · undetermined (never asked) */
export type LocationPermission = 'granted' | 'denied' | 'blocked' | 'undetermined';

export function toLocationPermission({ status, granted, canAskAgain }: { status: string; granted: boolean; canAskAgain: boolean }): LocationPermission {
  if (granted) return 'granted';
  if (status === 'undetermined') return 'undetermined';
  return canAskAgain ? 'denied' : 'blocked';
}

/** The foreground permission as it is now, without asking */
export async function getLocationPermission(): Promise<LocationPermission> {
  try {
    return toLocationPermission(await Location.getForegroundPermissionsAsync());
  } catch {
    return 'denied';
  }
}

/**
 * Shows the system dialog ("Izinkan Creativo mengakses lokasi?": Saat aplikasi digunakan / Hanya kali
 * ini / Tolak). Foreground only: Creativo reads the location only while the app is open.
 */
export async function requestLocationPermission(): Promise<LocationPermission> {
  try {
    const permission = toLocationPermission(await Location.requestForegroundPermissionsAsync());
    logLocation(`Izin lokasi (foreground) → ${permission}`);
    return permission;
  } catch {
    return 'denied';
  }
}

/** Is location (GPS) switched on in the phone's settings? */
export async function isLocationServiceEnabled(): Promise<boolean> {
  try {
    return await Location.hasServicesEnabledAsync();
  } catch {
    return false;
  }
}

/** Task 01 · the slide's getCurrentPositionAsync(): one position, now */
export async function getCurrentLocation(mode: TrackingMode = 'akurat'): Promise<LocationReading> {
  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy[trackingModes[mode].accuracy] });
  const reading = toReading(position.coords, position.timestamp);
  logLocation(`Lokasi saat ini: lat=${reading.latitude.toFixed(4)}, lng=${reading.longitude.toFixed(4)}, akurasi=${reading.accuracy?.toFixed(1) ?? '-'} m`);
  return reading;
}

/**
 * Task 03 · follows the position while the screen is open (watchPositionAsync, foreground only).
 * Returns the cleanup function that removes the subscription, so tracking stops when it is not needed.
 */
export async function watchLocation(
  mode: TrackingMode,
  onReading: (reading: LocationReading) => void,
  onError: (message: string) => void,
): Promise<() => void> {
  const options = trackingModes[mode];
  const subscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy[options.accuracy],
      distanceInterval: options.distanceIntervalM,
      timeInterval: options.timeIntervalMs,
    },
    (position) => {
      try {
        onReading(toReading(position.coords, position.timestamp));
      } catch {
        // An impossible coordinate is skipped; the next reading replaces it
      }
    },
    (reason) => onError(reason),
  );
  logLocation(`Pelacakan aktif (${options.label}) → update tiap ${options.distanceIntervalM} m`);
  return () => {
    subscription.remove();
    logLocation('Pelacakan berhenti → subscription dilepas (cleanup)');
  };
}

/**
 * Task 03 · reverse geocoding: coordinates → readable address, through the phone's own geocoder
 * (Android Geocoder / Apple CLGeocoder), so no API key is needed. Returns null when there is no answer
 * (offline, rate limit, or the web, where expo-location has no geocoder).
 */
export async function reverseGeocode(coords: Coordinates): Promise<string | null> {
  try {
    const [first] = await Location.reverseGeocodeAsync({ latitude: coords.latitude, longitude: coords.longitude });
    const address = formatAddress(first);
    logLocation(`Reverse geocoding → ${address ?? 'alamat tidak ditemukan'}`);
    return address;
  } catch {
    logLocation('Reverse geocoding gagal (offline atau dibatasi), koordinat tetap dipakai');
    return null;
  }
}

/** Console log (Metro terminal), like the slide's console.log({ lat, lng }) */
export function logLocation(message: string) {
  if (__DEV__) console.log(`[lokasi] ${message}`);
}
