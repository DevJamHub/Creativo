// Week 10 · Location-Based Services: the data side. Everything here is pure (no expo-location, no
// react-native-maps), so it is tested without a phone (src/__tests__/location.test.ts).
//
//   GPS / network provider ──▶ expo-location ──▶ { latitude, longitude, accuracy }   (Task 01)
//                                               ──▶ map region, marker, camera        (Task 02)
//                                               ──▶ address, geofence enter / exit    (Task 03)
//
// Latitude and longitude are numbers on the earth's surface; accuracy is the radius in metres within
// which the real position probably lies (smaller = more precise).

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** One position, ready to show: what the slide prints as { lat: -7.9666, lng: 112.6326 } plus accuracy */
export interface LocationReading extends Coordinates {
  /** Radius in metres, or null when the provider doesn't say */
  accuracy: number | null;
  /** When the position was measured, in ms since 1970 */
  timestamp: number;
}

/** A virtual boundary: a centre and a radius (slide "Geofencing · Tentukan Area & Radius") */
export interface GeofenceArea {
  name: string;
  center: Coordinates;
  radiusM: number;
}

/**
 * Kampus III Universitas Muhammadiyah Malang, Jl. Raya Tlogomas No. 246, the example area on the
 * slides ("Area Kampus UMM", radius 500 m). Coordinates from uniRank's UMM map page.
 */
export const UMM_CAMPUS: GeofenceArea = {
  name: 'Kampus UMM',
  center: { latitude: -7.9215169, longitude: 112.5973649 },
  radiusM: 500,
};

/**
 * Once inside, the user only counts as "out" after this many extra metres. GPS jumps a few metres
 * between readings; without the margin, standing on the edge would fire enter, exit, enter, ...
 */
export const EXIT_MARGIN_M = 25;

/* ------------------------------------------------------------------ */
/*  Task 01 · coordinates and accuracy                                  */
/* ------------------------------------------------------------------ */

/** 4 decimals ≈ 11 m, like the slide's -7.9666, 112.6326 */
export function formatCoordinate(value: number, decimals = 4): string {
  return value.toFixed(decimals);
}

export function formatCoordinates({ latitude, longitude }: Coordinates): string {
  return `${formatCoordinate(latitude)}, ${formatCoordinate(longitude)}`;
}

export type AccuracyLevel = 'tinggi' | 'sedang' | 'rendah' | 'tidak diketahui';

/** Slide "Location Accuracy": high ±5–20 m, low > 100 m; in between counts as medium */
export function accuracyLevel(accuracy: number | null): AccuracyLevel {
  if (accuracy == null || !Number.isFinite(accuracy)) return 'tidak diketahui';
  if (accuracy <= 20) return 'tinggi';
  if (accuracy <= 100) return 'sedang';
  return 'rendah';
}

/** "±5,0 m" */
export function formatAccuracy(accuracy: number | null): string {
  if (accuracy == null || !Number.isFinite(accuracy)) return '–';
  return `±${accuracy.toFixed(1).replace('.', ',')} m`;
}

/** The provider's raw object → the reading the screen uses. Rejects impossible coordinates. */
export function toReading(coords: { latitude: number; longitude: number; accuracy?: number | null }, timestamp: number): LocationReading {
  const { latitude, longitude } = coords;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Koordinat tidak valid');
  }
  return { latitude, longitude, accuracy: coords.accuracy ?? null, timestamp };
}

/* ------------------------------------------------------------------ */
/*  Task 02 · map region                                                */
/* ------------------------------------------------------------------ */

export interface MapRegion extends Coordinates {
  latitudeDelta: number;
  longitudeDelta: number;
}

const METERS_PER_DEGREE = 111_320;

/** The map's camera: centred on `center`, wide enough to show `spanM` metres from edge to edge */
export function regionAround(center: Coordinates, spanM: number): MapRegion {
  const latitudeDelta = spanM / METERS_PER_DEGREE;
  const longitudeDelta = spanM / (METERS_PER_DEGREE * Math.max(Math.cos((center.latitude * Math.PI) / 180), 0.01));
  return { ...center, latitudeDelta, longitudeDelta };
}

/* ------------------------------------------------------------------ */
/*  Task 03 · geofencing                                                */
/* ------------------------------------------------------------------ */

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Distance along the earth's surface in metres (haversine formula) */
export function distanceMeters(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** "320 m" or "2,4 km" */
export function formatDistance(meters: number): string {
  if (meters < 1_000) return `${Math.round(meters)} m`;
  return `${(meters / 1_000).toFixed(1).replace('.', ',')} km`;
}

export type GeofenceEvent = 'enter' | 'exit';

/**
 * Remembers whether the user is inside `area` and reports when that changes (slide: Enter Event /
 * Exit Event). The first reading only sets the starting state, except that starting inside counts
 * as entering, so opening the app on campus still says "Anda berada di area kampus".
 */
export function createGeofence(area: GeofenceArea, exitMarginM = EXIT_MARGIN_M) {
  let inside: boolean | null = null;
  return (position: Coordinates): GeofenceEvent | null => {
    const distance = distanceMeters(position, area.center);
    const nowInside = inside ? distance <= area.radiusM + exitMarginM : distance <= area.radiusM;
    const before = inside;
    inside = nowInside;
    if (before === nowInside) return null;
    if (before === null) return nowInside ? 'enter' : null;
    return nowInside ? 'enter' : 'exit';
  };
}

export function geofenceMessage(event: GeofenceEvent, area: GeofenceArea): { title: string; detail: string } {
  return event === 'enter'
    ? { title: `Anda masuk area ${area.name}`, detail: `Selamat datang! Kamu berada dalam radius ${formatDistance(area.radiusM)} dari pusat area.` }
    : { title: `Anda keluar dari area ${area.name}`, detail: 'Sampai jumpa lagi. Creativo tetap memantau selama halaman ini terbuka.' };
}

/* ------------------------------------------------------------------ */
/*  Task 03 · reverse geocoding                                         */
/* ------------------------------------------------------------------ */

/** The fields of expo-location's LocationGeocodedAddress that Creativo uses (all may be null) */
export interface AddressParts {
  name?: string | null;
  street?: string | null;
  streetNumber?: string | null;
  district?: string | null;
  city?: string | null;
  subregion?: string | null;
  region?: string | null;
  postalCode?: string | null;
  country?: string | null;
  formattedAddress?: string | null;
}

/**
 * "Jl. Raya Tlogomas No.246, Lowokwaru, Kota Malang, Jawa Timur 65144". Android gives a ready-made
 * formattedAddress; iOS only gives the parts, so they are joined here, skipping empty or repeated ones.
 */
export function formatAddress(parts: AddressParts | null | undefined): string | null {
  if (!parts) return null;
  if (parts.formattedAddress?.trim()) return parts.formattedAddress.trim();
  const street = [parts.street, parts.streetNumber].filter(Boolean).join(' ') || parts.name || '';
  const regionLine = [parts.region, parts.postalCode].filter(Boolean).join(' ');
  const pieces = [street, parts.district, parts.city ?? parts.subregion, regionLine]
    .map((p) => (p ?? '').trim())
    .filter((p, i, all) => p.length > 0 && all.indexOf(p) === i);
  return pieces.length ? pieces.join(', ') : null;
}

/** Ask for a new address only after moving this far: geocoding is rate-limited and costs battery/data */
export const GEOCODE_EVERY_M = 100;

/* ------------------------------------------------------------------ */
/*  Battery optimization · two tracking modes                           */
/* ------------------------------------------------------------------ */

export type TrackingMode = 'hemat' | 'akurat';

export interface TrackingOptions {
  label: string;
  /** Name of the expo-location Accuracy enum member */
  accuracy: 'Balanced' | 'High';
  /** Only report after moving at least this many metres (distance-based updates) */
  distanceIntervalM: number;
  /** Minimum time between updates, ms (honoured on Android) */
  timeIntervalMs: number;
  detail: string;
}

/**
 * Slide "Battery Optimization": choose the accuracy the feature needs, report on distance, keep the
 * interval controlled, track only in the foreground and remove the subscription when not needed.
 * Hemat is the default: a 500 m geofence doesn't need metre-level GPS.
 */
export const trackingModes: Record<TrackingMode, TrackingOptions> = {
  hemat: {
    label: 'Hemat baterai',
    accuracy: 'Balanced',
    distanceIntervalM: 20,
    timeIntervalMs: 10_000,
    detail: 'Akurasi seimbang (Wi-Fi/seluler + GPS), update tiap pindah 20 m, paling cepat 10 detik sekali.',
  },
  akurat: {
    label: 'Akurat',
    accuracy: 'High',
    distanceIntervalM: 5,
    timeIntervalMs: 3_000,
    detail: 'GPS penuh, update tiap pindah 5 m, paling cepat 3 detik sekali. Lebih boros baterai.',
  },
};
