/// <reference types="jest" />
// Week 12 · Sprint 10 — State Management & App Lifecycle. The three tasks, as tests:
//   Task 01  global state    one profile: the edit is saved once and every reader gets the same value
//   Task 02  persistence     preferences survive a restart: saved to AsyncStorage, read back (hydration)
//   Task 03  app lifecycle   AppState changes are recorded once, polling pauses in the background,
//                            and the listener is removed again (cleanup)

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';

import { hydratePreferences } from '@/controllers/PreferencesProvider';
import {
  describeChange,
  formatDuration,
  HISTORY_MAX,
  initialLifecycle,
  isForeground,
  nextLifecycle,
  type AppStatus,
} from '@/models/lifecycle';
import type { Profile } from '@/models/profile';
import { api, startPolling } from '@/services/api';
import * as auth from '@/services/auth.service';
import { subscribeAppState } from '@/services/lifecycle.service';
import { localKeys, localStore, secureKeys, secureStore } from '@/services/storage';

import { createTestServer } from '../../server/testing';

const RINA = { email: 'rina@creativo.id', password: 'Creativo123' };

let server: ReturnType<typeof createTestServer>;
let log: jest.SpyInstance;

beforeEach(async () => {
  log = jest.spyOn(console, 'log').mockImplementation(() => {});
  server = createTestServer();
  globalThis.fetch = server.fetch as unknown as typeof fetch;
  await secureStore.remove(secureKeys.accessToken);
  await AsyncStorage.clear();
});

afterEach(() => {
  server.cleanup();
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('Task 01 · Global state (satu sumber data profil)', () => {
  async function me(): Promise<Profile> {
    const result = await api<{ user: Profile }>('/auth/me');
    if (result.error) throw new Error(result.error.message);
    return result.data.user;
  }

  it('nama yang diubah disimpan sekali dan dibaca sama oleh semua pembaca', async () => {
    const login = await auth.login(RINA.email, RINA.password);
    expect(login.session).toBeTruthy();
    const before = await me();

    const saved = await auth.saveProfileEdits({
      full_name: 'Rina Kartika Putri',
      avatar_url: before.avatar_url,
      profession: before.profession,
      specializations: before.specializations,
      experience_level: before.experience_level,
      headline: before.headline,
      open_to_work: before.open_to_work,
    });

    // What AuthProvider puts into the shared state (useAuth → setLoadedProfile)
    expect(saved.error).toBeNull();
    expect(saved.profile?.full_name).toBe('Rina Kartika Putri');
    // Reading the profile again (another screen, or the app reopened) gives the same value
    expect((await me()).full_name).toBe('Rina Kartika Putri');
    // And what other people see of Rina: the same source on the server
    const publicView = await api<{ profile: { full_name: string } }>(`/profiles/${before.id}`);
    expect(publicView.data?.profile.full_name).toBe('Rina Kartika Putri');
  });
});

describe('Task 02 · Persistence (AsyncStorage + hydration)', () => {
  it('belum pernah disimpan → nilai bawaan, ditandai bukan dari penyimpanan', async () => {
    const { values, hydration } = await hydratePreferences();
    expect(values).toEqual({ textSize: 'normal', motionAccess: 'ask', shakeToDiscover: true });
    expect(hydration.saved).toEqual({ textSize: false, motionAccess: false, shakeToDiscover: false });
  });

  it('nilai yang disimpan dipulihkan saat aplikasi dibuka lagi (restart = baca ulang storage)', async () => {
    // Session 1: the user changes preferences; every change is written at once
    await localStore.set(localKeys.textSize, 'large');
    await localStore.set(localKeys.shakeToDiscover, false);
    await localStore.set(localKeys.motionAccess, 'allowed');

    // Session 2: memory starts empty; only storage remains → hydration
    let clock = 1_000;
    const { values, hydration } = await hydratePreferences(() => (clock += 5));
    expect(values).toEqual({ textSize: 'large', motionAccess: 'allowed', shakeToDiscover: false });
    expect(hydration.saved).toEqual({ textSize: true, motionAccess: true, shakeToDiscover: true });
    expect(hydration.ms).toBe(5);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('[state] Hydration'));
  });

  it('isi penyimpanan yang rusak tidak membuat aplikasi crash: kembali ke nilai bawaan', async () => {
    await AsyncStorage.setItem('creativo.textSize', '{rusak');
    await AsyncStorage.setItem('creativo.motionAccess', JSON.stringify('nilai-aneh'));
    const { values } = await hydratePreferences();
    expect(values.textSize).toBe('normal');
    expect(values.motionAccess).toBe('ask');
  });

  it('sesi login juga bertahan: token di SecureStore dibaca lagi setelah restart', async () => {
    await auth.login(RINA.email, RINA.password);
    expect(await secureStore.get(secureKeys.accessToken)).toMatch(/^eyJ/);
  });
});

describe('Task 03 · App lifecycle (AppState)', () => {
  it('mencatat setiap perubahan sekali; laporan status yang sama diabaikan', () => {
    let s = initialLifecycle('active', 0);
    s = nextLifecycle(s, 'inactive', 1_000);
    const again = nextLifecycle(s, 'inactive', 1_500);
    expect(again).toBe(s);
    s = nextLifecycle(s, 'background', 2_000);
    s = nextLifecycle(s, 'active', 14_000);

    expect(s.status).toBe('active');
    expect(s.resumes).toBe(1);
    expect(s.history.map((e) => `${e.from}→${e.to}`)).toEqual(['background→active', 'inactive→background', 'active→inactive']);
    // Away from the front since the FIRST moment it left (inactive at 1 s), not since background
    expect(s.history[0].awayMs).toBe(13_000);
    expect(describeChange(s.history[0])).toBe('background → active (kembali setelah 13 detik)');
  });

  it('riwayat dibatasi, dan hanya status active yang dianggap foreground', () => {
    let s = initialLifecycle('active', 0);
    for (let i = 1; i <= 30; i += 1) s = nextLifecycle(s, i % 2 ? 'background' : 'active', i * 1_000);
    expect(s.history).toHaveLength(HISTORY_MAX);
    expect(s.resumes).toBe(15);
    expect((['active', 'inactive', 'background'] as AppStatus[]).map(isForeground)).toEqual([true, false, false]);
    expect(formatDuration(65_000)).toBe('1 menit 5 detik');
    expect(formatDuration(120_000)).toBe('2 menit');
  });

  it('subscribe → terima status → cleanup: listener dilepas dan tidak dipanggil lagi', () => {
    const handlers: ((s: string) => void)[] = [];
    const remove = jest.fn();
    jest.spyOn(AppState, 'addEventListener').mockImplementation(((type: string, handler: (s: string) => void) => {
      expect(type).toBe('change');
      handlers.push(handler);
      return { remove };
    }) as never);

    const seen: AppStatus[] = [];
    const stop = subscribeAppState((next) => seen.push(next));
    handlers[0]('background');
    handlers[0]('active');
    expect(seen).toEqual(['background', 'active']);

    stop();
    expect(remove).toHaveBeenCalledTimes(1);
    expect(handlers).toHaveLength(1); // one listener, not one per screen
  });

  it('polling berhenti saat dijeda (background) dan langsung jalan lagi saat dilanjutkan (active)', async () => {
    jest.useFakeTimers();
    const task = jest.fn(async () => {});

    // In front: asks immediately, then every 8 s
    let stop = startPolling(task, 8_000);
    await jest.advanceTimersByTimeAsync(16_000);
    expect(task).toHaveBeenCalledTimes(3);

    // Background: the provider's effect cleans up → nothing more is asked
    stop();
    await jest.advanceTimersByTimeAsync(60_000);
    expect(task).toHaveBeenCalledTimes(3);

    // Back to active: the effect runs again → an immediate refresh
    stop = startPolling(task, 8_000);
    await jest.advanceTimersByTimeAsync(0);
    expect(task).toHaveBeenCalledTimes(4);
    stop();
  });
});
