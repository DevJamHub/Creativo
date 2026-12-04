/// <reference types="jest" />
// Week 10 · Sprint 08 — Build Location-Based Creativo. The checklists, as tests:
//   Task 01     GPS location: Location API used, permission handled, latitude/longitude/accuracy read
//   Task 02     location on a map: the camera (region) is centred on the user
//   Task 03     location intelligence: reverse geocoding to an address, and geofence enter/exit events
//   Battery     tracking options per mode, and the subscription removed again (cleanup)
//   Permission  never asked / Nanti saja / denied / blocked / GPS off → location stays off
// expo-location is replaced by a fake that the tests control.

import * as Location from 'expo-location';

import { locationStatus } from '@/controllers/useLocation';
import {
  accuracyLevel,
  createGeofence,
  distanceMeters,
  EXIT_MARGIN_M,
  formatAccuracy,
  formatAddress,
  formatCoordinate,
  formatCoordinates,
  formatDistance,
  geofenceMessage,
  regionAround,
  toReading,
  trackingModes,
  UMM_CAMPUS,
  type Coordinates,
} from '@/models/location';
import {
  getCurrentLocation,
  getLocationPermission,
  isLocationServiceEnabled,
  requestLocationPermission,
  reverseGeocode,
  toLocationPermission,
  watchLocation,
} from '@/services/location.service';

jest.mock('expo-location', () => ({
  Accuracy: { Lowest: 1, Low: 2, Balanced: 3, High: 4, Highest: 5, BestForNavigation: 6 },
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(async () => true),
  getCurrentPositionAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));
jest.mock('expo-sensors', () => ({ Accelerometer: {}, Gyroscope: {}, Magnetometer: {} }));
jest.mock('expo-router', () => ({ useIsFocused: () => true }));

const mocked = Location as jest.Mocked<typeof Location>;
/** What the operating system answers; `as never` because the real type also carries more fields */
const answer = (status: 'granted' | 'denied' | 'undetermined', canAskAgain = true) =>
  ({ status, granted: status === 'granted', canAskAgain, expires: 'never' }) as never;
const position = (latitude: number, longitude: number, accuracy: number | null = 5) =>
  ({ coords: { latitude, longitude, accuracy, altitude: null, altitudeAccuracy: null, heading: null, speed: null }, timestamp: 1_733_280_000_000 }) as never;

/** A point `meters` north of `from` (1° latitude ≈ 111,195 m on the haversine sphere) */
const north = (from: Coordinates, meters: number): Coordinates => ({ latitude: from.latitude + meters / 111_195, longitude: from.longitude });

let log: jest.SpyInstance;
beforeEach(() => {
  jest.clearAllMocks();
  log = jest.spyOn(console, 'log').mockImplementation(() => {});
});

describe('Task 01 · Implement GPS location', () => {
  it('membaca izin lokasi foreground: granted, belum ditanya, ditolak, diblokir', async () => {
    expect(toLocationPermission(answer('granted'))).toBe('granted');
    expect(toLocationPermission(answer('undetermined'))).toBe('undetermined');
    expect(toLocationPermission(answer('denied', true))).toBe('denied');
    expect(toLocationPermission(answer('denied', false))).toBe('blocked');

    mocked.getForegroundPermissionsAsync.mockResolvedValueOnce(answer('undetermined'));
    expect(await getLocationPermission()).toBe('undetermined');
  });

  it('meminta izin lewat dialog sistem dan mencatatnya di console', async () => {
    mocked.requestForegroundPermissionsAsync.mockResolvedValueOnce(answer('granted'));
    expect(await requestLocationPermission()).toBe('granted');
    expect(mocked.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith('[lokasi] Izin lokasi (foreground) → granted');
  });

  it('error dari API izin atau GPS tidak membuat aplikasi crash', async () => {
    mocked.requestForegroundPermissionsAsync.mockRejectedValueOnce(new Error('boom'));
    mocked.getForegroundPermissionsAsync.mockRejectedValueOnce(new Error('boom'));
    mocked.hasServicesEnabledAsync.mockRejectedValueOnce(new Error('boom'));
    expect(await requestLocationPermission()).toBe('denied');
    expect(await getLocationPermission()).toBe('denied');
    expect(await isLocationServiceEnabled()).toBe(false);
  });

  it('getCurrentPositionAsync → latitude, longitude, accuracy (seperti contoh slide)', async () => {
    mocked.getCurrentPositionAsync.mockResolvedValueOnce(position(-7.9666, 112.6326, 5));
    const reading = await getCurrentLocation();

    expect(mocked.getCurrentPositionAsync).toHaveBeenCalledWith({ accuracy: Location.Accuracy.High });
    expect(reading).toEqual({ latitude: -7.9666, longitude: 112.6326, accuracy: 5, timestamp: 1_733_280_000_000 });
    expect(log).toHaveBeenCalledWith('[lokasi] Lokasi saat ini: lat=-7.9666, lng=112.6326, akurasi=5.0 m');
  });

  it('koordinat yang mustahil ditolak, accuracy yang kosong menjadi null', () => {
    expect(() => toReading({ latitude: 91, longitude: 0 }, 0)).toThrow('Koordinat tidak valid');
    expect(() => toReading({ latitude: NaN, longitude: 0 }, 0)).toThrow();
    expect(toReading({ latitude: 1, longitude: 2 }, 3)).toEqual({ latitude: 1, longitude: 2, accuracy: null, timestamp: 3 });
  });

  it('menampilkan koordinat 4 desimal dan tingkat akurasi (tinggi ±5–20 m, rendah > 100 m)', () => {
    expect(formatCoordinate(-7.96661234)).toBe('-7.9666');
    expect(formatCoordinates({ latitude: -7.9666, longitude: 112.6326 })).toBe('-7.9666, 112.6326');
    expect(accuracyLevel(5)).toBe('tinggi');
    expect(accuracyLevel(20)).toBe('tinggi');
    expect(accuracyLevel(65)).toBe('sedang');
    expect(accuracyLevel(150)).toBe('rendah');
    expect(accuracyLevel(null)).toBe('tidak diketahui');
    expect(formatAccuracy(5)).toBe('±5,0 m');
    expect(formatAccuracy(null)).toBe('–');
  });
});

describe('Task 02 · Display location on map (camera position)', () => {
  it('region peta berpusat di lokasi pengguna dengan lebar sesuai jarak', () => {
    const user = { latitude: -7.9666, longitude: 112.6326 };
    const region = regionAround(user, 1_200);
    expect(region.latitude).toBe(user.latitude);
    expect(region.longitude).toBe(user.longitude);
    expect(region.latitudeDelta).toBeCloseTo(1_200 / 111_320, 6);
    // Near the equator a degree of longitude is almost as long as a degree of latitude
    expect(region.longitudeDelta).toBeGreaterThan(region.latitudeDelta);
    expect(region.longitudeDelta / region.latitudeDelta).toBeCloseTo(1 / Math.cos((user.latitude * Math.PI) / 180), 6);
  });
});

describe('Task 03A · Reverse geocoding', () => {
  it('Android: memakai formattedAddress yang sudah jadi', () => {
    expect(formatAddress({ formattedAddress: 'Jl. Raya Tlogomas No.246, Lowokwaru, Kota Malang, Jawa Timur 65144' })).toBe(
      'Jl. Raya Tlogomas No.246, Lowokwaru, Kota Malang, Jawa Timur 65144',
    );
  });

  it('iOS: menyusun alamat dari bagian-bagiannya, tanpa bagian kosong atau berulang', () => {
    expect(
      formatAddress({ street: 'Jl. Raya Tlogomas', streetNumber: '246', district: 'Lowokwaru', city: 'Malang', subregion: 'Malang', region: 'Jawa Timur', postalCode: '65144' }),
    ).toBe('Jl. Raya Tlogomas 246, Lowokwaru, Malang, Jawa Timur 65144');
    expect(formatAddress({ name: 'Universitas Muhammadiyah Malang', city: null, subregion: 'Kota Malang' })).toBe(
      'Universitas Muhammadiyah Malang, Kota Malang',
    );
    expect(formatAddress({})).toBeNull();
    expect(formatAddress(null)).toBeNull();
  });

  it('reverseGeocodeAsync → alamat; gagal (offline/dibatasi) → null tanpa crash', async () => {
    mocked.reverseGeocodeAsync.mockResolvedValueOnce([{ formattedAddress: 'Jl. Raya Tlogomas No.246, Malang' }] as never);
    expect(await reverseGeocode(UMM_CAMPUS.center)).toBe('Jl. Raya Tlogomas No.246, Malang');
    expect(mocked.reverseGeocodeAsync).toHaveBeenCalledWith(UMM_CAMPUS.center);

    mocked.reverseGeocodeAsync.mockResolvedValueOnce([]);
    expect(await reverseGeocode(UMM_CAMPUS.center)).toBeNull();

    mocked.reverseGeocodeAsync.mockRejectedValueOnce(new Error('rate limit'));
    expect(await reverseGeocode(UMM_CAMPUS.center)).toBeNull();
  });
});

describe('Task 03B · Geofencing (area Kampus UMM, radius 500 m)', () => {
  it('menghitung jarak di permukaan bumi (haversine)', () => {
    expect(distanceMeters(UMM_CAMPUS.center, UMM_CAMPUS.center)).toBe(0);
    expect(distanceMeters(UMM_CAMPUS.center, north(UMM_CAMPUS.center, 500))).toBeCloseTo(500, 0);
    // Kampus UMM to the slide's example point in the middle of Malang: roughly 6 km
    const d = distanceMeters(UMM_CAMPUS.center, { latitude: -7.9666, longitude: 112.6326 });
    expect(d).toBeGreaterThan(5_500);
    expect(d).toBeLessThan(6_500);
    expect(formatDistance(320.4)).toBe('320 m');
    expect(formatDistance(6_123)).toBe('6,1 km');
  });

  it('di luar → masuk area: Enter Event; keluar area: Exit Event', () => {
    const detect = createGeofence(UMM_CAMPUS);
    expect(detect(north(UMM_CAMPUS.center, 900))).toBeNull(); // starts outside: nothing to report
    expect(detect(north(UMM_CAMPUS.center, 700))).toBeNull(); // still outside
    expect(detect(north(UMM_CAMPUS.center, 450))).toBe('enter');
    expect(detect(north(UMM_CAMPUS.center, 100))).toBeNull(); // still inside
    expect(detect(north(UMM_CAMPUS.center, 600))).toBe('exit');
  });

  it('membuka aplikasi saat sudah di dalam area langsung dianggap masuk', () => {
    expect(createGeofence(UMM_CAMPUS)(UMM_CAMPUS.center)).toBe('enter');
  });

  it(`GPS yang loncat-loncat di tepi area tidak membuat event bolak-balik (margin ${EXIT_MARGIN_M} m)`, () => {
    const detect = createGeofence(UMM_CAMPUS);
    expect(detect(north(UMM_CAMPUS.center, 495))).toBe('enter');
    expect(detect(north(UMM_CAMPUS.center, 510))).toBeNull(); // inside the margin
    expect(detect(north(UMM_CAMPUS.center, 498))).toBeNull();
    expect(detect(north(UMM_CAMPUS.center, 500 + EXIT_MARGIN_M + 5))).toBe('exit');
  });

  it('pesan notifikasi untuk event masuk dan keluar', () => {
    expect(geofenceMessage('enter', UMM_CAMPUS).title).toBe('Anda masuk area Kampus UMM');
    expect(geofenceMessage('exit', UMM_CAMPUS).title).toBe('Anda keluar dari area Kampus UMM');
  });
});

describe('Battery optimization · track location efficiently', () => {
  function fakeWatch() {
    const remove = jest.fn();
    let emit: (p: never) => void = () => {};
    mocked.watchPositionAsync.mockImplementationOnce(async (_options, callback) => {
      emit = callback as never;
      return { remove } as never;
    });
    return { remove, emit: (p: never) => emit(p) };
  }

  it('mode hemat: akurasi Balanced, update per jarak 20 m dan paling cepat 10 detik', async () => {
    fakeWatch();
    await watchLocation('hemat', jest.fn(), jest.fn());
    expect(mocked.watchPositionAsync).toHaveBeenCalledWith(
      { accuracy: Location.Accuracy.Balanced, distanceInterval: 20, timeInterval: 10_000 },
      expect.any(Function),
      expect.any(Function),
    );
  });

  it('mode akurat: akurasi High dan update lebih rapat', async () => {
    fakeWatch();
    await watchLocation('akurat', jest.fn(), jest.fn());
    expect(mocked.watchPositionAsync).toHaveBeenCalledWith(
      { accuracy: Location.Accuracy.High, distanceInterval: trackingModes.akurat.distanceIntervalM, timeInterval: trackingModes.akurat.timeIntervalMs },
      expect.any(Function),
      expect.any(Function),
    );
    expect(trackingModes.akurat.distanceIntervalM).toBeLessThan(trackingModes.hemat.distanceIntervalM);
  });

  it('cleanup melepas subscription supaya GPS berhenti', async () => {
    const watch = fakeWatch();
    const stop = await watchLocation('hemat', jest.fn(), jest.fn());
    stop();
    expect(watch.remove).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith('[lokasi] Pelacakan berhenti → subscription dilepas (cleanup)');
  });

  it('alur lengkap: posisi baru → geofence → event masuk area; koordinat rusak dilewati', async () => {
    const watch = fakeWatch();
    const detect = createGeofence(UMM_CAMPUS);
    const events: (string | null)[] = [];
    await watchLocation('hemat', (reading) => events.push(detect(reading)), jest.fn());

    const far = north(UMM_CAMPUS.center, 800);
    const near = north(UMM_CAMPUS.center, 200);
    watch.emit(position(far.latitude, far.longitude));
    watch.emit(position(999, 0)); // impossible, skipped
    watch.emit(position(near.latitude, near.longitude));
    expect(events).toEqual([null, 'enter']);
  });
});

describe('Permission · status halaman Lokasi Saya', () => {
  const ok = { servicesEnabled: true, permission: 'granted' as const };

  it('urutan status: memeriksa → minta izin → siap', () => {
    expect(locationStatus(null, false)).toBe('checking');
    expect(locationStatus({ ...ok, permission: 'undetermined' }, false)).toBe('ask');
    expect(locationStatus(ok, false)).toBe('ready');
  });

  it('Nanti saja / ditolak / diblokir → fitur lokasi tidak aktif', () => {
    expect(locationStatus({ ...ok, permission: 'undetermined' }, true)).toBe('denied');
    expect(locationStatus({ ...ok, permission: 'denied' }, false)).toBe('denied');
    expect(locationStatus({ ...ok, permission: 'blocked' }, false)).toBe('blocked');
  });

  it('izin ada tapi GPS HP dimatikan → minta menyalakan lokasi', () => {
    expect(locationStatus({ servicesEnabled: false, permission: 'granted' }, false)).toBe('services-off');
  });
});
