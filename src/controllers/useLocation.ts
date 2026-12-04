// Week 10 · Sprint 08: Build Location-Based Creativo. One hook for the Lokasi Saya screen does the
// whole flow from the slide "Ambil Lokasi → Tampilkan di Peta → Buat Geofencing → Tindak Lanjut":
//
//   1. check      is location switched on? what is the foreground permission?
//   2. permission Creativo explains why first, then the system dialog (Location Permission)
//   3. locate     Task 01: getCurrentPositionAsync → latitude, longitude, accuracy (+ console)
//   4. map        Task 02: the screen centres the map and the marker on `reading`
//   5. address    Task 03A: reverse geocoding, again only after moving GEOCODE_EVERY_M
//   6. geofence   Task 03B: watchPositionAsync while "Pantau area" is on and the screen is visible;
//                 entering/leaving the area shows a banner, vibrates and is logged
//
// The status at any moment is exactly one of LocationStatus, decided by locationStatus() below,
// which is pure so the permission flow can be tested without a phone.

import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import {
  createGeofence,
  distanceMeters,
  GEOCODE_EVERY_M,
  geofenceMessage,
  UMM_CAMPUS,
  type Coordinates,
  type GeofenceArea,
  type GeofenceEvent,
  type LocationReading,
  type TrackingMode,
} from '@/models/location';
import {
  getCurrentLocation,
  getLocationPermission,
  isLocationServiceEnabled,
  logLocation,
  requestLocationPermission,
  reverseGeocode,
  watchLocation,
  type LocationPermission,
} from '@/services/location.service';
import { openAppSettings, vibrate } from '@/services/sensor.service';

export type LocationStatus =
  /** Checking the location service and the permission */
  | 'checking'
  /** Never asked: show "Izinkan akses lokasi?" with the reason */
  | 'ask'
  /** "Nanti saja", or the system said no but may ask again */
  | 'denied'
  /** The system said no for good: only the phone's Settings can change it */
  | 'blocked'
  /** Allowed, but location (GPS) is switched off on the phone */
  | 'services-off'
  /** Allowed and switched on: the location can be read */
  | 'ready';

export interface LocationCheck {
  servicesEnabled: boolean;
  permission: LocationPermission;
}

/** Where the permission flow stands (slide "Location Permission": Allow → fitur aktif, Deny → fitur tidak aktif) */
export function locationStatus(check: LocationCheck | null, declined: boolean): LocationStatus {
  if (!check) return 'checking';
  if (check.permission === 'blocked') return 'blocked';
  if (check.permission === 'denied') return 'denied';
  if (check.permission === 'undetermined') return declined ? 'denied' : 'ask';
  if (!check.servicesEnabled) return 'services-off';
  return 'ready';
}

export interface GeofenceLogEntry {
  event: GeofenceEvent;
  area: string;
  at: number;
}

/** How long the enter/exit banner stays on screen */
const BANNER_MS = 6_000;

export function useLocation() {
  const focused = useIsFocused();
  const [check, setCheck] = useState<LocationCheck | null>(null);
  const [declined, setDeclined] = useState(false);
  // Bumped when the app comes back to the foreground, e.g. from the phone's Settings
  const [recheck, setRecheck] = useState(0);

  const [reading, setReading] = useState<LocationReading | null>(null);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [addressLoading, setAddressLoading] = useState(false);
  const geocodedAt = useRef<Coordinates | null>(null);
  /** A position has been read at least once */
  const located = useRef(false);

  const [mode, setMode] = useState<TrackingMode>('hemat');
  const [tracking, setTracking] = useState(false);
  const [area, setArea] = useState<GeofenceArea>(UMM_CAMPUS);
  const [log, setLog] = useState<GeofenceLogEntry[]>([]);
  const [banner, setBanner] = useState<{ event: GeofenceEvent; title: string; detail: string } | null>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setRecheck((n) => n + 1);
    });
    return () => sub.remove();
  }, []);

  // 1. Location service and permission, again when coming back from the phone's Settings
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [servicesEnabled, permission] = await Promise.all([isLocationServiceEnabled(), getLocationPermission()]);
      if (cancelled) return;
      logLocation(`GPS ${servicesEnabled ? 'aktif' : 'MATI'} · izin ${permission}`);
      setCheck({ servicesEnabled, permission });
      // The first position comes by itself once location is readable, so the map has something to show
      if (permission === 'granted' && servicesEnabled && !located.current) locate();
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs on open and on coming back to the app, not when locate() is recreated
  }, [recheck]);

  const status = locationStatus(check, declined);
  const ready = status === 'ready';

  /** 5. Address for a position, skipped when the last address is still within GEOCODE_EVERY_M */
  async function updateAddress(position: Coordinates, force = false) {
    if (!force && geocodedAt.current && distanceMeters(geocodedAt.current, position) < GEOCODE_EVERY_M) return;
    geocodedAt.current = position;
    setAddressLoading(true);
    const found = await reverseGeocode(position);
    setAddress(found);
    setAddressLoading(false);
  }

  /** 3. Task 01 · "Ambil Lokasi" */
  async function locate() {
    setLocating(true);
    setError(null);
    try {
      const current = await getCurrentLocation('akurat');
      located.current = true;
      setReading(current);
      updateAddress(current, true);
    } catch {
      setError('Lokasi belum bisa diambil. Pastikan GPS aktif dan coba di tempat terbuka.');
      logLocation('Gagal mengambil lokasi');
    } finally {
      setLocating(false);
    }
  }

  const watching = ready && tracking && focused;

  // 6. Task 03 · geofencing: subscription on while watching; removed on "Berhenti", leaving the screen,
  //    or changing the mode or the area (a new area starts a new detector)
  useEffect(() => {
    if (!watching) return;
    let stop: (() => void) | null = null;
    let cancelled = false;
    const detect = createGeofence(area);

    watchLocation(
      mode,
      (next) => {
        located.current = true;
        setReading(next);
        setError(null);
        updateAddress(next);
        const event = detect(next);
        if (!event) return;
        const message = geofenceMessage(event, area);
        logLocation(`Geofence ${event === 'enter' ? 'ENTER' : 'EXIT'} → ${message.title}`);
        vibrate(event === 'enter' ? 400 : 200);
        setLog((entries) => [{ event, area: area.name, at: next.timestamp }, ...entries].slice(0, 5));
        setBanner({ event, ...message });
        if (bannerTimer.current) clearTimeout(bannerTimer.current);
        bannerTimer.current = setTimeout(() => setBanner(null), BANNER_MS);
      },
      (reason) => setError(`Pelacakan terganggu: ${reason}`),
    )
      .then((cleanup) => {
        if (cancelled) cleanup();
        else stop = cleanup;
      })
      .catch(() => setError('Pelacakan lokasi tidak bisa dimulai.'));

    return () => {
      cancelled = true;
      stop?.();
    };
  }, [watching, mode, area]);

  useEffect(
    () => () => {
      if (bannerTimer.current) clearTimeout(bannerTimer.current);
    },
    [],
  );

  /** "Izinkan": the system dialog */
  async function allow() {
    setDeclined(false);
    const permission = await requestLocationPermission();
    const servicesEnabled = await isLocationServiceEnabled();
    setCheck({ servicesEnabled, permission });
    if (permission === 'granted' && servicesEnabled && !located.current) locate();
  }

  /** "Nanti saja": nothing is read; location features stay off */
  function deny() {
    setDeclined(true);
    logLocation('Akses lokasi ditolak pengguna → fitur lokasi tidak aktif');
  }

  /** Geofence around where the user stands now, so the enter/exit event can be shown anywhere */
  function centerAreaOnMe(radiusM: number) {
    if (!reading) return;
    setArea({ name: 'Lokasiku', center: { latitude: reading.latitude, longitude: reading.longitude }, radiusM });
    setBanner(null);
  }

  const distance = reading ? distanceMeters(reading, area.center) : null;

  return {
    status,
    reading,
    locating,
    error,
    address,
    addressLoading,
    locate,
    allow,
    deny,
    openSettings: openAppSettings,
    retryCheck: () => setRecheck((n) => n + 1),
    mode,
    setMode,
    tracking,
    watching,
    startTracking: () => setTracking(true),
    stopTracking: () => setTracking(false),
    area,
    setRadius: (radiusM: number) => setArea((a) => ({ ...a, radiusM })),
    centerAreaOnMe,
    resetArea: () => setArea(UMM_CAMPUS),
    distance,
    inside: distance === null ? null : distance <= area.radiusM,
    banner,
    dismissBanner: () => setBanner(null),
    log,
  };
}
