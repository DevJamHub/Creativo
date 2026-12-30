// Week 11 · Push Notification: the data side, pure so it is tested without a phone
// (src/__tests__/push.test.ts).
//
//   Creativo (app) ── permission ──▶ register device ──▶ Expo Push Token ──▶ POST /devices (server)
//   Creativo API ──▶ Expo Push Service ──▶ Apple / Google ──▶ the phone shows { title, body }
//   tap ──▶ the app reads data { screen, id } ──▶ opens that screen (deep linking)

import type { Href } from 'expo-router';

/** What the server puts in a notification's `data` (slide "Notification Payload": Data Payload) */
export interface PushData {
  /** Which screen to open when the notification is tapped */
  screen?: string;
  /** The post, person or chat that screen is about */
  id?: string | null;
  /** like_post · comment · reply · like_comment · follow · message · test */
  type?: string;
}

/** "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]", the same check as the server's */
const PUSH_TOKEN = /^Expo(nent)?PushToken\[[^\]\s]{10,}\]$/;
export const isExpoPushToken = (value: unknown): value is string => typeof value === 'string' && PUSH_TOKEN.test(value);

/** Enough of a token to recognise it on screen or in a log, never the whole token */
export function maskPushToken(token: string): string {
  const open = token.indexOf('[');
  if (open < 0) return '***';
  return `${token.slice(0, open)}[${token.slice(open + 1, -1).slice(0, 6)}…]`;
}

/** Reads `data` from a notification safely: anything that isn't a plain object counts as empty */
export function toPushData(raw: unknown): PushData {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const { screen, id, type } = raw as Record<string, unknown>;
  return {
    screen: typeof screen === 'string' ? screen : undefined,
    id: typeof id === 'string' && id ? id : null,
    type: typeof type === 'string' ? type : undefined,
  };
}

/**
 * Task 03 · "Identify destination": which Creativo screen a tapped notification opens.
 * Only known screens are allowed, so a notification can never send the app somewhere unexpected;
 * unknown or incomplete data opens the Notifikasi list instead.
 * Week 14: the demo screens (Lokasi Saya, Notifikasi Push) don't exist in a production build, so there
 * their notifications open the Notifikasi list too.
 */
export function routeForPush(data: PushData, labEnabled = true): Href {
  const id = data.id ?? null;
  switch (data.screen) {
    case 'post':
      return id ? { pathname: '/post/[id]', params: { id } } : '/notifications';
    case 'comments':
      return id ? { pathname: '/post/[id]/comments', params: { id } } : '/notifications';
    case 'user':
      return id ? { pathname: '/user/[id]', params: { id } } : '/notifications';
    case 'chat':
      return id ? { pathname: '/chat/[id]', params: { id } } : '/notifications';
    case 'todos':
      return '/todos';
    case 'location':
      return labEnabled ? '/location' : '/notifications';
    case 'push':
      return labEnabled ? '/push' : '/notifications';
    default:
      return '/notifications';
  }
}

/** A readable name for the destination, for the log on the Notifikasi Push screen */
export function destinationLabel(data: PushData): string {
  switch (data.screen) {
    case 'post':
      return 'Detail karya';
    case 'comments':
      return 'Komentar karya';
    case 'user':
      return 'Profil pengguna';
    case 'chat':
      return 'Percakapan';
    case 'todos':
      return 'Daftar Tugas';
    case 'location':
      return 'Lokasi Saya';
    case 'push':
      return 'Notifikasi Push';
    default:
      return 'Notifikasi';
  }
}

/** Slide "Notification States": what Creativo was doing when the notification arrived or was tapped */
export type AppLifecycle = 'foreground' | 'background' | 'terminated';

export const lifecycleLabel: Record<AppLifecycle, string> = {
  foreground: 'Foreground (aplikasi terbuka)',
  background: 'Background (aplikasi di belakang)',
  terminated: 'Terminated (aplikasi ditutup)',
};

/** The test notifications the server can send (POST /push/test { screen }) */
export type TestTarget = 'notifications' | 'todos' | 'location';

export const testTargets: Record<TestTarget, { label: string; title: string; body: string }> = {
  notifications: { label: 'Notifikasi', title: 'Pengumuman Baru', body: 'Ada aktivitas baru di Creativo. Ketuk untuk melihat notifikasimu.' },
  todos: { label: 'Daftar Tugas', title: 'Pengingat Tugas', body: 'Jangan lupa cek Daftar Tugas karyamu hari ini.' },
  location: { label: 'Lokasi Saya', title: 'Info Kampus', body: 'Ketuk untuk melihat posisimu terhadap area Kampus UMM.' },
};

/**
 * Why there is no push token. Expo Go on Android can't receive pushes from a server since SDK 53
 * (a development build can); a simulator has no push service; and the token needs the app's EAS
 * project id (app.json → extra.eas.projectId, written by `npx eas-cli@latest init`).
 * In the offline-first mode there is no server that could send a push.
 */
export type TokenProblem = 'local-data' | 'expo-go-android' | 'simulator' | 'no-project-id' | 'web' | 'failed';

export const tokenProblemText: Record<TokenProblem, string> = {
  'local-data':
    'Versi ini menyimpan data di perangkat dan berjalan tanpa server, jadi tidak ada push dari luar. Notifikasi di dalam aplikasi tetap ada di menu lonceng.',
  'expo-go-android':
    'Expo Go di Android tidak bisa menerima push dari server sejak Expo SDK 53. Pakai iPhone (Expo Go) atau development build. Notifikasi uji lokal di bawah tetap bisa dicoba.',
  simulator: 'Push notification butuh HP sungguhan; emulator/simulator tidak punya layanan push.',
  'no-project-id': 'Project Expo belum terhubung. Jalankan `npx eas-cli@latest init` sekali (login akun Expo), lalu buka ulang aplikasi.',
  web: 'Push notification Expo hanya untuk aplikasi Android/iOS, bukan versi web.',
  failed: 'Token belum bisa diambil. Pastikan HP terhubung ke internet, lalu coba lagi.',
};
