/// <reference types="jest" />
// Week 11 · Sprint 09 — Connect Creativo to Push Notification. The slide's tasks, as tests:
//   Task 01  register device: permission, push token, token saved on the server (POST /devices)
//   Task 02  send push: the server builds { to, title, body, data } and hands it to the Expo Push
//            Service, for the test button and automatically for likes, comments, follows and messages
//   Task 03  handle response: the tapped notification's data → the screen Creativo opens
// The server runs inside the test (server/testing.js); the Expo Push Service is a fake that records
// every message, so nothing is sent over the internet. expo-notifications is a fake too.

import * as Notifications from 'expo-notifications';

import { destinationLabel, isExpoPushToken, maskPushToken, routeForPush, toPushData } from '@/models/push';
import { ApiRequestError } from '@/services/api';
import * as auth from '@/services/auth.service';
import {
  getPushToken,
  pushTokenBlocker,
  registerDevice,
  requestPushPermission,
  sendTestPush,
  setupNotifications,
  showLocalTestNotification,
  toPushPermission,
} from '@/services/notifications.service';
import { secureKeys, secureStore } from '@/services/storage';

import { buildMessage, createExpoPushSender, MAX_PAYLOAD_BYTES } from '../../server/lib/push';
import { createTestServer } from '../../server/testing';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 5 },
  SchedulableTriggerInputTypes: { TIME_INTERVAL: 'timeInterval' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(async () => ({ status: 'undetermined', granted: false, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted', granted: true, canAskAgain: true })),
  getExpoPushTokenAsync: jest.fn(async () => ({ type: 'expo', data: 'ExponentPushToken[AbCdEf123456GhIjKl]' })),
  scheduleNotificationAsync: jest.fn(async () => 'local-1'),
}));
jest.mock('expo-device', () => ({ isDevice: true, modelName: 'iPhone 15' }));
// app.json → extra.eas.projectId, which `npx eas-cli init` writes; the tests change it
jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: {}, easConfig: null } }));

const PROJECT_ID = 'b6f0c2a4-1234-4cde-9f00-abcdefabcdef';
const constants = jest.requireMock('expo-constants').default as { expoConfig: { extra?: { eas?: { projectId?: string } } } };

const mocked = Notifications as jest.Mocked<typeof Notifications>;
const TOKEN = 'ExponentPushToken[AbCdEf123456GhIjKl]';
const OTHER_TOKEN = 'ExponentPushToken[ZyXwVu987654TsRqPo]';
const RINA = { email: 'rina@creativo.id', password: 'Creativo123' };
const BAGAS = { email: 'bagas@creativo.id', password: 'Creativo123' };
const RINA_ID = '9012cf5b-75ad-50c7-aa54-4964831835cf';
const BAGAS_ID = '1dffb406-baca-5563-a28b-853a5d69ba59';
const RINA_POST = '75bcd945-2db8-5d7f-ab46-980e2320b716';

let server: ReturnType<typeof createTestServer>;
let log: jest.SpyInstance;

beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

beforeEach(async () => {
  jest.clearAllMocks();
  log = jest.spyOn(console, 'log').mockImplementation(() => {});
  server = createTestServer();
  globalThis.fetch = server.fetch as unknown as typeof fetch;
  await secureStore.remove(secureKeys.accessToken);
  constants.expoConfig = { extra: { eas: { projectId: PROJECT_ID } } };
});

afterEach(() => server.cleanup());

async function loginAs(account: { email: string; password: string }) {
  const result = await auth.login(account.email, account.password);
  if (!result.session) throw new Error(result.error);
  return result.session.token;
}

/** Calls the API directly as an account, like another phone would */
async function as(token: string, method: string, path: string, body?: unknown) {
  const res = await server.fetch(`http://api.test${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: (await res.json()) as Record<string, any> };
}

describe('Task 01 · Register device for notification', () => {
  it('menyiapkan handler foreground (tampilkan banner) sebelum apa pun', async () => {
    await setupNotifications();
    expect(mocked.setNotificationHandler).toHaveBeenCalledTimes(1);
    const handler = mocked.setNotificationHandler.mock.calls[0][0]!;
    await expect(handler.handleNotification({} as never)).resolves.toEqual({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    });
  });

  it('membaca jawaban izin notifikasi: diizinkan, belum ditanya, ditolak, diblokir', async () => {
    expect(toPushPermission({ status: 'granted', granted: true, canAskAgain: true })).toBe('granted');
    expect(toPushPermission({ status: 'undetermined', granted: false, canAskAgain: true })).toBe('undetermined');
    expect(toPushPermission({ status: 'denied', granted: false, canAskAgain: true })).toBe('denied');
    expect(toPushPermission({ status: 'denied', granted: false, canAskAgain: false })).toBe('blocked');

    expect(await requestPushPermission()).toBe('granted');
    expect(mocked.requestPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith('[push] Izin notifikasi → granted');
  });

  it('mendapatkan Expo Push Token memakai projectId EAS (seperti slide: getExpoPushTokenAsync)', async () => {
    expect(await getPushToken()).toEqual({ token: TOKEN });
    expect(mocked.getExpoPushTokenAsync).toHaveBeenCalledWith({ projectId: PROJECT_ID });
    expect(log).toHaveBeenCalledWith(`[push] Expo Push Token didapat: ${TOKEN}`);
  });

  it('tanpa projectId (belum `eas init`) atau gagal mengambil token → alasan jelas, tidak crash', async () => {
    constants.expoConfig = {};
    expect(pushTokenBlocker()).toBe('no-project-id');
    expect(await getPushToken()).toEqual({ problem: 'no-project-id' });
    expect(mocked.getExpoPushTokenAsync).not.toHaveBeenCalled();

    mocked.getExpoPushTokenAsync.mockRejectedValueOnce(new Error('offline'));
    constants.expoConfig = { extra: { eas: { projectId: PROJECT_ID } } };
    expect(await getPushToken()).toEqual({ problem: 'failed' });
  });

  it('token disimpan di server untuk akun yang login (POST /devices) dan bisa dilihat lagi', async () => {
    const token = await loginAs(RINA);
    await registerDevice(TOKEN);

    const mine = await as(token, 'GET', '/devices');
    expect(mine.body.devices).toEqual([expect.objectContaining({ token: TOKEN, platform: 'ios', device_name: 'iPhone 15' })]);
    expect(server.logs.some((l) => l.includes('[push] Perangkat terdaftar: rina@creativo.id · ios · ExponentPushToken[AbCdEf…]'))).toBe(true);
  });

  it('server menolak token yang bukan Expo Push Token, dan request tanpa login', async () => {
    const token = await loginAs(RINA);
    expect((await as(token, 'POST', '/devices', { token: 'abc' })).status).toBe(400);
    expect((await as(token, 'POST', '/devices', {})).status).toBe(400);
    const anonymous = await server.fetch('http://api.test/devices', { method: 'POST', body: JSON.stringify({ token: TOKEN }) });
    expect(anonymous.status).toBe(401);
  });

  it('satu HP = satu baris: daftar ulang tidak menggandakan, login akun lain memindahkan token', async () => {
    const rina = await loginAs(RINA);
    expect((await as(rina, 'POST', '/devices', { token: TOKEN, platform: 'ios' })).status).toBe(201);
    expect((await as(rina, 'POST', '/devices', { token: TOKEN, platform: 'ios' })).status).toBe(200);
    expect(server.app.store.db.devices).toHaveLength(1);

    const bagas = await loginAs(BAGAS);
    await as(bagas, 'POST', '/devices', { token: TOKEN, platform: 'ios' });
    expect((await as(rina, 'GET', '/devices')).body.devices).toEqual([]);
    expect((await as(bagas, 'GET', '/devices')).body.devices).toHaveLength(1);
  });

  it('logout dan DELETE /devices/:token membuat HP berhenti menerima notifikasi', async () => {
    const rina = await loginAs(RINA);
    await as(rina, 'POST', '/devices', { token: TOKEN, platform: 'ios' });
    await as(rina, 'POST', '/devices', { token: OTHER_TOKEN, platform: 'android' });

    expect((await as(rina, 'DELETE', `/devices/${encodeURIComponent(OTHER_TOKEN)}`)).status).toBe(200);
    expect((await as(rina, 'DELETE', `/devices/${encodeURIComponent(OTHER_TOKEN)}`)).status).toBe(404);

    await as(rina, 'POST', '/auth/logout');
    expect(server.app.store.db.devices).toEqual([]);
  });
});

describe('Task 02 · Send push notification from the server', () => {
  it('payload berisi to, title, body, data (+ channel Android dan suara iOS), maksimal 4096 byte', () => {
    expect(buildMessage(TOKEN, { title: 'Pengumuman Baru', body: 'Jadwal diperbarui.', data: { screen: 'notifications' } })).toEqual({
      to: TOKEN,
      title: 'Pengumuman Baru',
      body: 'Jadwal diperbarui.',
      data: { screen: 'notifications' },
      sound: 'default',
      channelId: 'default',
      priority: 'high',
    });
    expect(() => buildMessage(TOKEN, { title: 'x', body: 'y'.repeat(MAX_PAYLOAD_BYTES) })).toThrow('4096');
  });

  it('pengirim asli memanggil Expo Push API, maksimal 100 pesan per request', async () => {
    const calls: { url: string; count: number }[] = [];
    const fakeFetch = jest.fn(async (url: string, init: { body: string }) => {
      const messages = JSON.parse(init.body);
      calls.push({ url, count: messages.length });
      return { ok: true, status: 200, json: async () => ({ data: messages.map((_: unknown, i: number) => ({ status: 'ok', id: `t${i}` })) }) };
    });
    const send = createExpoPushSender({ fetchImpl: fakeFetch as never });
    const tickets = await send(Array.from({ length: 150 }, () => buildMessage(TOKEN, { title: 'a', body: 'b' })));

    expect(calls).toEqual([
      { url: 'https://exp.host/--/api/v2/push/send', count: 100 },
      { url: 'https://exp.host/--/api/v2/push/send', count: 50 },
    ]);
    expect(tickets).toHaveLength(150);
  });

  it('tombol uji: server mengirim notifikasi ke HP akun ini (POST /push/test)', async () => {
    await loginAs(RINA);
    await registerDevice(TOKEN);

    const result = await sendTestPush('todos');
    expect(result.message).toBe('Notifikasi dikirim ke 1 perangkat.');
    expect(server.pushes).toEqual([
      expect.objectContaining({ to: TOKEN, title: 'Pengingat Tugas', data: expect.objectContaining({ type: 'test', screen: 'todos' }) }),
    ]);
  });

  it('belum ada perangkat terdaftar → 409 dengan pesan jelas; Expo tidak bisa dihubungi → 502', async () => {
    await loginAs(RINA);
    const noDevice = await sendTestPush('notifications').catch((e: unknown) => e);
    expect(noDevice).toBeInstanceOf(ApiRequestError);
    expect((noDevice as ApiRequestError).status).toBe(409);

    await registerDevice(TOKEN);
    server.push.answer = () => {
      throw new Error('getaddrinfo ENOTFOUND exp.host');
    };
    const offline = await sendTestPush('notifications').catch((e: unknown) => e);
    expect((offline as ApiRequestError).status).toBe(502);
    expect((offline as ApiRequestError).message).toContain('Expo Push Service');
  });

  it('delay: server langsung menjawab 202, notifikasinya dikirim belakangan (untuk uji background/terminated)', async () => {
    const rina = await loginAs(RINA);
    await as(rina, 'POST', '/devices', { token: TOKEN, platform: 'ios' });

    const answer = await as(rina, 'POST', '/push/test', { screen: 'location', delay: 1 });
    expect(answer.status).toBe(202);
    expect(server.pushes).toHaveLength(0);
    await server.app.idle();
    expect(server.pushes).toEqual([expect.objectContaining({ title: 'Info Kampus', data: expect.objectContaining({ screen: 'location' }) })]);
  });

  it('otomatis: like, komentar, follow, dan pesan masuk dikirim sebagai push ke pemilik akun', async () => {
    const rina = await loginAs(RINA);
    await as(rina, 'POST', '/devices', { token: TOKEN, platform: 'ios' });
    const bagas = await loginAs(BAGAS);

    await as(bagas, 'POST', `/posts/${RINA_POST}/like`);
    await as(bagas, 'POST', `/posts/${RINA_POST}/comments`, { body: 'Keren banget karyanya!' });
    await as(bagas, 'POST', `/messages/${RINA_ID}`, { body: 'Halo Rina, boleh kolaborasi?' });
    await server.app.idle();

    expect(server.pushes.map((p) => [p.title, p.body, p.data.screen, p.data.id])).toEqual([
      ['Karyamu disukai', 'Bagas menyukai postinganmu.', 'post', RINA_POST],
      ['Komentar baru', 'Bagas mengomentari postinganmu: “Keren banget karyanya!”', 'comments', RINA_POST],
      ['Pesan dari Bagas', 'Halo Rina, boleh kolaborasi?', 'chat', BAGAS_ID],
    ]);
    expect(server.pushes.every((p) => p.to === TOKEN)).toBe(true);
  });

  it('follow baru → push yang membuka profil pengikut; tanpa perangkat terdaftar → tidak ada push', async () => {
    const bagas = await loginAs(BAGAS);
    await as(bagas, 'POST', '/devices', { token: TOKEN, platform: 'ios' });
    const rina = await loginAs(RINA);
    const followsBagas = server.app.store.db.follows.some((f: { follower_id: string; following_id: string }) => f.follower_id === RINA_ID && f.following_id === BAGAS_ID);
    if (followsBagas) await as(rina, 'DELETE', `/users/${BAGAS_ID}/follow`);
    await as(rina, 'POST', `/users/${BAGAS_ID}/follow`);
    await as(bagas, 'POST', `/posts/${RINA_POST}/like`); // Rina has no phone registered
    await server.app.idle();

    expect(server.pushes.map((p) => [p.title, p.data.screen, p.data.id])).toEqual([['Pengikut baru', 'user', RINA_ID]]);
  });

  it('Expo menjawab DeviceNotRegistered (aplikasi dihapus) → token dihapus dari server', async () => {
    const rina = await loginAs(RINA);
    await as(rina, 'POST', '/devices', { token: TOKEN, platform: 'ios' });
    server.push.answer = () => ({ status: 'error', message: 'not registered', details: { error: 'DeviceNotRegistered' } });

    expect((await as(rina, 'POST', '/push/test', {})).status).toBe(502);
    expect(server.app.store.db.devices).toEqual([]);
  });

  it('push yang gagal tidak menggagalkan like yang memicunya', async () => {
    const rina = await loginAs(RINA);
    await as(rina, 'POST', '/devices', { token: TOKEN, platform: 'ios' });
    server.push.answer = () => {
      throw new Error('offline');
    };
    const bagas = await loginAs(BAGAS);
    const like = await as(bagas, 'POST', `/posts/${RINA_POST}/like`);
    await server.app.idle();
    expect(like.status).toBeLessThan(300);
  });
});

describe('Task 03 · Handle notification response (deep linking)', () => {
  it('data payload → halaman tujuan', () => {
    expect(routeForPush({ screen: 'post', id: 'p1' })).toEqual({ pathname: '/post/[id]', params: { id: 'p1' } });
    expect(routeForPush({ screen: 'comments', id: 'p1' })).toEqual({ pathname: '/post/[id]/comments', params: { id: 'p1' } });
    expect(routeForPush({ screen: 'user', id: 'u1' })).toEqual({ pathname: '/user/[id]', params: { id: 'u1' } });
    expect(routeForPush({ screen: 'chat', id: 'u1' })).toEqual({ pathname: '/chat/[id]', params: { id: 'u1' } });
    expect(routeForPush({ screen: 'todos' })).toBe('/todos');
    expect(routeForPush({ screen: 'location' })).toBe('/location');
    expect(routeForPush({ screen: 'notifications' })).toBe('/notifications');
    expect(destinationLabel({ screen: 'post' })).toBe('Detail karya');
  });

  it('data yang tidak dikenal, rusak, atau tanpa id → aman ke daftar Notifikasi', () => {
    expect(routeForPush({ screen: 'admin' })).toBe('/notifications');
    expect(routeForPush({ screen: 'post' })).toBe('/notifications');
    expect(routeForPush(toPushData('bukan objek'))).toBe('/notifications');
    expect(toPushData({ screen: 'post', id: 42, extra: true })).toEqual({ screen: 'post', id: null, type: undefined });
  });

  it('alur lengkap: server → payload → ditekan → Creativo membuka halaman yang dimaksud', async () => {
    const rina = await loginAs(RINA);
    await as(rina, 'POST', '/devices', { token: TOKEN, platform: 'ios' });
    const bagas = await loginAs(BAGAS);
    await as(bagas, 'POST', `/posts/${RINA_POST}/comments`, { body: 'Mantap' });
    await server.app.idle();

    const delivered = server.pushes[0];
    // What the phone hands the app when the notification is tapped: content.data, exactly as sent
    const tapped = toPushData(JSON.parse(JSON.stringify(delivered.data)));
    expect(routeForPush(tapped)).toEqual({ pathname: '/post/[id]/comments', params: { id: RINA_POST } });
  });

  it('notifikasi uji lokal (Expo Go Android) membawa data yang sama dengan push dari server', async () => {
    await showLocalTestNotification('todos');
    const request = mocked.scheduleNotificationAsync.mock.calls[0][0];
    expect(request.content).toEqual(expect.objectContaining({ title: 'Pengingat Tugas', data: { type: 'test', screen: 'todos', id: null } }));
    expect(routeForPush(toPushData(request.content.data))).toBe('/todos');
  });
});

describe('Push token', () => {
  it('format token dikenali sama di aplikasi dan server, dan hanya ditampilkan sebagian di log', () => {
    expect(isExpoPushToken(TOKEN)).toBe(true);
    expect(isExpoPushToken('ExpoPushToken[AbCdEf123456GhIjKl]')).toBe(true);
    expect(isExpoPushToken('ExponentPushToken[]')).toBe(false);
    expect(isExpoPushToken('fcm-token-abc')).toBe(false);
    expect(maskPushToken(TOKEN)).toBe('ExponentPushToken[AbCdEf…]');
  });
});
