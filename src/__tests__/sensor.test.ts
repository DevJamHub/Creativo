/// <reference types="jest" />
// Week 7 · Sprint 06 — Connect Creativo to Device Sensor. The checklists, as tests:
//   Task 01     the Sensor API is used: is the sensor there, permission, a listener every 100 ms,
//               X/Y/Z printed to the console, and the listener removed again (cleanup)
//   Task 02     the data is processed for the UI: raw → filtering → transform (g → m/s²) → 2 decimals,
//               the chart keeps the last 6 seconds, and the values are turned into meaning
//   Task 03     sensor interaction: a shake past the threshold is detected once, and the phone vibrates
//   Permission  never asked / Tolak / denied by the system / blocked / no sensor → the sensor stays off
// expo-sensors is replaced by a fake sensor that the tests move by hand.

import { Accelerometer, Gyroscope } from 'expo-sensors';
import { Platform, Vibration } from 'react-native';

import { sensorStatus, type SensorCheck } from '@/controllers/useSensor';
import {
  appendHistory,
  createShakeDetector,
  DEMO_SHAKE,
  DISCOVER_SHAKE,
  formatReading,
  HISTORY_LENGTH,
  insightOf,
  lowPass,
  postureOf,
  processReading,
  transform,
  UPDATE_INTERVAL_MS,
  type SensorReading,
} from '@/models/sensor';
import {
  createReadingLogger,
  getSensorPermission,
  isSensorAvailable,
  requestSensorPermission,
  subscribeSensor,
  vibrate,
} from '@/services/sensor.service';

// jest.mock calls are hoisted above the imports by babel-jest, so the code under test gets the fakes.
// The factory may only use names starting with "mock"; mockSensor is a function declaration, so it exists in time.
jest.mock('expo-sensors', () => ({ Accelerometer: mockSensor(), Gyroscope: mockSensor(), Magnetometer: mockSensor() }));
jest.mock('expo-router', () => ({ useIsFocused: () => true }));

type MockListener = (measurement: { x: number; y: number; z: number; timestamp: number }) => void;

/** A fake expo-sensors module: the tests make it send readings with __emit */
function mockSensor() {
  const listeners = new Set<MockListener>();
  const granted = { granted: true, canAskAgain: true, status: 'granted', expires: 'never' };
  return {
    isAvailableAsync: jest.fn(async () => true),
    getPermissionsAsync: jest.fn(async () => granted),
    requestPermissionsAsync: jest.fn(async () => granted),
    setUpdateInterval: jest.fn(),
    addListener: jest.fn((listener: MockListener) => {
      listeners.add(listener);
      return { remove: jest.fn(() => listeners.delete(listener)) };
    }),
    /** Test helper: the sensor sends one reading */
    __emit: (x: number, y: number, z: number) => listeners.forEach((l) => l({ x, y, z, timestamp: 123.4 })),
    __listeners: () => listeners.size,
  };
}

type FakeControls = { __emit: (x: number, y: number, z: number) => void; __listeners: () => number };
const fake = Accelerometer as unknown as typeof Accelerometer & FakeControls;
const fakeGyroscope = Gyroscope as unknown as typeof Gyroscope & FakeControls;
/** What the operating system answers; `as never` because the real type also carries an enum status */
const answer = (granted: boolean, canAskAgain: boolean) =>
  ({ granted, canAskAgain, status: granted ? 'granted' : 'denied', expires: 'never' }) as never;

let log: jest.SpyInstance;
beforeEach(() => {
  jest.clearAllMocks();
  log = jest.spyOn(console, 'log').mockImplementation(() => {});
});

describe('Task 01 · Connect Creativo to sensor (Sensor API)', () => {
  it('memeriksa apakah sensor tersedia di perangkat (device capability)', async () => {
    expect(await isSensorAvailable('accelerometer')).toBe(true);
    jest.mocked(Accelerometer.isAvailableAsync).mockResolvedValueOnce(false);
    expect(await isSensorAvailable('accelerometer')).toBe(false);
    jest.mocked(Accelerometer.isAvailableAsync).mockRejectedValueOnce(new Error('no sensor'));
    expect(await isSensorAvailable('accelerometer')).toBe(false);
  });

  it('listener dipasang dengan interval 100 ms dan menerima x, y, z secara real-time', () => {
    const received: number[][] = [];
    const stop = subscribeSensor('gyroscope', (raw) => received.push([raw.x, raw.y, raw.z]));

    expect(Gyroscope.setUpdateInterval).toHaveBeenCalledWith(UPDATE_INTERVAL_MS);
    expect(UPDATE_INTERVAL_MS).toBe(100);
    fakeGyroscope.__emit(0.12, -0.35, 0.08);
    fakeGyroscope.__emit(0.1, -0.3, 0.05);
    stop();
    expect(received).toEqual([
      [0.12, -0.35, 0.08],
      [0.1, -0.3, 0.05],
    ]);
  });

  it('accelerometer dibaca dengan arah yang sama di Android dan iOS (tegak → Y positif, seperti slide)', () => {
    // Android sends +1 g on Y when the phone is upright; iOS (CoreMotion) sends -1 g, so iOS is flipped
    const upright = Platform.OS === 'ios' ? -1 : 1;
    const received: number[] = [];
    const stop = subscribeSensor('accelerometer', (raw) => received.push(raw.y));
    fake.__emit(0, upright, 0);
    stop();
    expect(received).toEqual([1]);
    expect(transform({ x: 0, y: received[0], z: 0 }, 'accelerometer').y).toBe(9.81);
  });

  it('cleanup: listener dilepas (subscription.remove) saat layar ditutup, data tidak masuk lagi', () => {
    const received = jest.fn();
    const stop = subscribeSensor('accelerometer', received);
    expect(fake.__listeners()).toBe(1);
    stop();
    expect(fake.__listeners()).toBe(0);
    fake.__emit(1, 1, 1);
    expect(received).not.toHaveBeenCalled();
  });

  it('nilai X, Y, Z dicetak di console dengan format slide, paling sering sekali per detik', () => {
    const print = createReadingLogger('accelerometer');
    print({ x: 0.42, y: 9.81, z: 0.15 }, 0);
    print({ x: 0.39, y: 9.78, z: 0.18 }, 500); // too soon: skipped
    print({ x: 0.45, y: 9.82, z: 0.12 }, 1_000);
    print({ x: 2.34, y: 11.21, z: 1.08 }, 1_100, 'Gerakan terdeteksi'); // a note is always printed

    expect(log.mock.calls.map(([line]) => line)).toEqual([
      '[sensor] Accelerometer: x=0.42, y=9.81, z=0.15',
      '[sensor] Accelerometer: x=0.45, y=9.82, z=0.12',
      '[sensor] Accelerometer: x=2.34, y=11.21, z=1.08  ← Gerakan terdeteksi',
    ]);
  });
});

describe('Task 02 · Display sensor data (pengolahan data)', () => {
  it('transform: accelerometer dari g (expo-sensors) ke m/s² seperti di slide, 2 desimal', () => {
    expect(transform({ x: 0.0428, y: 1, z: 0.0153 }, 'accelerometer')).toEqual({ x: 0.42, y: 9.81, z: 0.15 });
    // Gyroscope (rad/s) and magnetometer (µT) are already in the unit shown
    expect(transform({ x: 0.123, y: -0.351, z: 0.08 }, 'gyroscope')).toEqual({ x: 0.12, y: -0.35, z: 0.08 });
    expect(transform({ x: 12.4, y: -3.2, z: 5.6 }, 'magnetometer')).toEqual({ x: 12.4, y: -3.2, z: 5.6 });
  });

  it('filtering: low-pass meredam noise, nilai pertama dipakai apa adanya', () => {
    expect(lowPass(null, { x: 1, y: 1, z: 1 })).toEqual({ x: 1, y: 1, z: 1 });
    expect(lowPass({ x: 0, y: 0, z: 0 }, { x: 1, y: -1, z: 0.5 }, 0.5)).toEqual({ x: 0.5, y: -0.5, z: 0.25 });
  });

  it('raw → filtering → transform → ready to use: { x, y, z, timestamp }', () => {
    const first = processReading({ x: 0, y: 1, z: 0 }, 'accelerometer', null, 1728530400000);
    expect(first.reading).toEqual({ x: 0, y: 9.81, z: 0, timestamp: 1728530400000 });

    // A sudden spike is softened by the filter
    const next = processReading({ x: 1, y: 1, z: 0 }, 'accelerometer', first.filteredRaw, 1728530400100);
    expect(next.reading.x).toBeCloseTo(4.91, 2);
    expect(next.reading.timestamp).toBe(1728530400100);
  });

  it('grafik menyimpan 60 nilai terakhir (6 detik), terbaru di ujung, tanpa mengubah array lama', () => {
    let history: SensorReading[] = [];
    for (let i = 0; i < HISTORY_LENGTH + 5; i++) history = appendHistory(history, { x: i, y: 0, z: 0, timestamp: i });
    expect(history).toHaveLength(HISTORY_LENGTH);
    expect(history[0].x).toBe(5);
    expect(history[HISTORY_LENGTH - 1].x).toBe(HISTORY_LENGTH + 4);

    const before = [{ x: 1, y: 1, z: 1, timestamp: 1 }];
    appendHistory(before, { x: 2, y: 2, z: 2, timestamp: 2 });
    expect(before).toHaveLength(1);
  });

  it('data diolah menjadi informasi: posisi HP, rotasi, medan magnet', () => {
    expect(postureOf({ x: 0.2, y: 9.8, z: 0.3 })).toBe('portrait');
    expect(postureOf({ x: -9.7, y: 0.4, z: 0.5 })).toBe('landscape');
    expect(postureOf({ x: 0.1, y: 0.2, z: -9.81 })).toBe('flat'); // signs differ per platform: abs() is used
    expect(postureOf({ x: 3, y: 18, z: 6 })).toBe('moving');

    expect(insightOf('accelerometer', { x: 0.2, y: 9.8, z: 0.3 }).value).toBe('Tegak (portrait)');
    expect(insightOf('gyroscope', { x: 0, y: 0.01, z: 0 }).value).toBe('Diam');
    expect(insightOf('gyroscope', { x: 3, y: 0, z: 0 }).value).toBe('Berputar cepat');
    expect(insightOf('magnetometer', { x: 20, y: -30, z: 25 }).value).toBe('Normal (medan bumi)');
    expect(insightOf('magnetometer', { x: 300, y: 40, z: 10 }).value).toBe('Ada magnet di dekat HP');
  });

  it('format console sama dengan slide', () => {
    expect(formatReading('accelerometer', { x: 0.42, y: 9.81, z: 0.15 })).toBe('Accelerometer: x=0.42, y=9.81, z=0.15');
    expect(formatReading('gyroscope', { x: 0.12, y: -0.35, z: 0.08 })).toBe('Gyroscope: x=0.12, y=-0.35, z=0.08');
  });
});

describe('Task 03 · Sensor interaction (threshold → getar → status)', () => {
  const rest = { x: 0, y: 1, z: 0 }; // 1 g: only gravity
  const jolt = { x: 1.6, y: 1.2, z: 0.3 }; // ≈ 2 g

  it('diam tidak dianggap goyangan; satu hentakan melewati 1,5 g terdeteksi (seperti slide)', () => {
    const detect = createShakeDetector(DEMO_SHAKE);
    expect(detect(rest, 0)).toBe(false);
    expect(detect({ x: 0.5, y: 1.1, z: 0.3 }, 100)).toBe(false); // ≈ 1.24 g, under the threshold
    expect(detect(jolt, 200)).toBe(true);
  });

  it('satu ayunan dihitung sekali, dan ada jeda (cooldown) sebelum goyangan berikutnya', () => {
    const detect = createShakeDetector(DEMO_SHAKE);
    expect(detect(jolt, 0)).toBe(true);
    expect(detect(jolt, 100)).toBe(false); // the same swing, still above
    detect(rest, 200);
    expect(detect(jolt, 500)).toBe(false); // new jolt, but inside the 1 s cooldown
    detect(rest, 600);
    expect(detect(jolt, 1_200)).toBe(true);
  });

  it('Beranda: butuh dua hentakan kuat dalam 1 detik, supaya HP diletakkan tidak membuka profil', () => {
    const detect = createShakeDetector(DISCOVER_SHAKE);
    const strong = { x: 1.8, y: 1, z: 0 }; // ≈ 2.06 g
    expect(detect(strong, 0)).toBe(false);
    detect(rest, 100);
    expect(detect(strong, 400)).toBe(true);

    const slow = createShakeDetector(DISCOVER_SHAKE);
    slow(strong, 0);
    slow(rest, 100);
    expect(slow(strong, 1_500)).toBe(false); // too far apart
  });

  it('feedback getaran: Vibration.vibrate(500)', () => {
    const spy = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
    vibrate();
    expect(spy).toHaveBeenCalledWith(500);
  });

  it('alur lengkap: sensor bergerak → listener → threshold → aksi', () => {
    const onShake = jest.fn();
    const detect = createShakeDetector(DEMO_SHAKE);
    let now = 0;
    const stop = subscribeSensor('accelerometer', (raw) => {
      now += UPDATE_INTERVAL_MS;
      if (detect(raw, now)) onShake();
    });
    fake.__emit(0.01, 1, 0.02); // ≈ 1 g, HP diam: "Siap mendeteksi…"
    fake.__emit(0.24, 1.14, 0.11); // ≈ 1.17 g, still calm
    expect(onShake).not.toHaveBeenCalled();
    fake.__emit(0.24, 1.75, 0.11); // ≈ 1.77 g: Goyang terdeteksi!
    expect(onShake).toHaveBeenCalledTimes(1);
    stop();
  });
});

describe('Permission · izin sensor ditangani', () => {
  const ok: SensorCheck = { available: true, permission: 'granted' };

  it('status sensor dari jawaban pengguna dan izin sistem', () => {
    expect(sensorStatus(null, 'allowed', false)).toBe('checking');
    expect(sensorStatus({ available: false, permission: 'denied' }, 'allowed', false)).toBe('unavailable');
    expect(sensorStatus(ok, 'ask', false)).toBe('ask'); // "Izinkan akses sensor?" first
    expect(sensorStatus(ok, 'denied', false)).toBe('denied'); // Tolak: sensor stays off
    expect(sensorStatus({ available: true, permission: 'denied' }, 'allowed', false)).toBe('denied');
    expect(sensorStatus({ available: true, permission: 'blocked' }, 'allowed', false)).toBe('blocked'); // Buka Pengaturan
    expect(sensorStatus(ok, 'allowed', false)).toBe('active');
    expect(sensorStatus(ok, 'allowed', true)).toBe('paused');
  });

  it('jawaban sistem: diizinkan, ditolak (bisa ditanya lagi), atau diblokir', async () => {
    expect(await requestSensorPermission('accelerometer')).toBe('granted');
    jest.mocked(Accelerometer.requestPermissionsAsync).mockResolvedValueOnce(answer(false, true));
    expect(await requestSensorPermission('accelerometer')).toBe('denied');
    jest.mocked(Accelerometer.requestPermissionsAsync).mockResolvedValueOnce(answer(false, false));
    expect(await requestSensorPermission('accelerometer')).toBe('blocked');
  });

  it('izin yang tidak bisa dibaca dianggap ditolak, aplikasi tidak crash', async () => {
    jest.mocked(Accelerometer.getPermissionsAsync).mockRejectedValueOnce(new Error('unsupported'));
    expect(await getSensorPermission('accelerometer')).toBe('denied');
  });
});
