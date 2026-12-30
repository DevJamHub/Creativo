// Week 11 · Push Notification: everything Creativo asks of expo-notifications and of the server.
// Only this file and PushProvider use expo-notifications (through expoNotifications.ts); the screens use the PushProvider controller.
//
//   1. setupNotifications()      how a notification is shown while the app is open + Android channel
//   2. requestPushPermission()   Notification Permission (runtime): Izinkan / Jangan izinkan
//   3. getPushToken()            register device → Expo Push Token (identity of this phone)
//   4. registerDevice()          send the token to the server: POST /devices
//   5. sendTestPush()            ask the server to send a push to this account: POST /push/test

import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { isRunningInExpoGo } from 'expo';
import * as Notifications from '@/services/expoNotifications';
import { AndroidImportance } from '@/services/expoNotifications';
import { Platform } from 'react-native';

import { isExpoPushToken, testTargets, type TestTarget, type TokenProblem } from '@/models/push';
import { apiOrThrow } from '@/services/api';
import { isLocalData } from '@/services/config';

/** Android groups notifications into channels; the server sends to this one (channelId: 'default') */
export const ANDROID_CHANNEL_ID = 'default';

/** Notifications exist on phones only: in a browser expo-notifications throws, so nothing here calls it there */
export const notificationsSupported = Platform.OS !== 'web';

let configured = false;

/**
 * 1. Called once when the app starts.
 *  - Foreground: without a handler, iOS/Android hide a notification while the app is open. Creativo
 *    shows it as a banner too (slide "Notification States · Foreground").
 *  - Android 8+: notifications need a channel, and on Android 13+ the permission dialog only appears
 *    after one exists, so it is created before anything else.
 */
export async function setupNotifications(): Promise<void> {
  if (configured || !notificationsSupported) return;
  configured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Notifikasi Creativo',
      description: 'Suka, komentar, pengikut baru, pesan, dan pengumuman',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#D9775A',
    }).catch(() => {});
  }
}

/** granted · denied (can ask again) · blocked (only the phone's Settings) · undetermined (never asked) */
export type PushPermission = 'granted' | 'denied' | 'blocked' | 'undetermined';

export function toPushPermission({ status, granted, canAskAgain }: { status: string; granted: boolean; canAskAgain: boolean }): PushPermission {
  if (granted) return 'granted';
  if (status === 'undetermined') return 'undetermined';
  return canAskAgain ? 'denied' : 'blocked';
}

/** The notification permission as it is now, without asking */
export async function getPushPermission(): Promise<PushPermission> {
  if (!notificationsSupported) return 'denied';
  try {
    return toPushPermission(await Notifications.getPermissionsAsync());
  } catch {
    return 'denied';
  }
}

/** 2. The system dialog "Creativo ingin mengirimi Anda notifikasi" (iOS: alert, badge, sound) */
export async function requestPushPermission(): Promise<PushPermission> {
  if (!notificationsSupported) return 'denied';
  try {
    const permission = toPushPermission(await Notifications.requestPermissionsAsync());
    logPush(`Izin notifikasi → ${permission}`);
    return permission;
  } catch {
    return 'denied';
  }
}

/** The app's EAS project id, which Expo needs to issue a push token (app.json → extra.eas.projectId) */
export function easProjectId(): string | null {
  const id = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  return typeof id === 'string' && id ? id : null;
}

/** Why this phone can't get a push token, checked before asking Expo (null = it can) */
export function pushTokenBlocker(): TokenProblem | null {
  if (isLocalData()) return 'local-data';
  if (Platform.OS === 'web') return 'web';
  if (Platform.OS === 'android' && isRunningInExpoGo()) return 'expo-go-android';
  if (!Device.isDevice) return 'simulator';
  if (!easProjectId()) return 'no-project-id';
  return null;
}

/** 3. Register device → push token. Returns the token or the reason there is none. */
export async function getPushToken(): Promise<{ token: string } | { problem: TokenProblem }> {
  const blocker = pushTokenBlocker();
  if (blocker) return { problem: blocker };
  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId: easProjectId() ?? undefined });
    if (!isExpoPushToken(data)) return { problem: 'failed' };
    logPush(`Expo Push Token didapat: ${data}`);
    return { token: data };
  } catch (err) {
    logPush(`Gagal mengambil push token: ${err instanceof Error ? err.message : String(err)}`);
    return { problem: 'failed' };
  }
}

/** 4. POST /devices: the server keeps the token with the logged-in account */
export async function registerDevice(token: string): Promise<void> {
  await apiOrThrow('/devices', {
    method: 'POST',
    body: { token, platform: Platform.OS, device_name: Device.modelName ?? null },
  });
  logPush('Token dikirim ke server → POST /devices');
}

/** 5. POST /push/test: the server sends a push to every phone of this account */
export async function sendTestPush(screen: TestTarget, delay = 0): Promise<{ message: string }> {
  const result = await apiOrThrow<{ message: string }>('/push/test', { method: 'POST', body: { screen, delay } });
  logPush(`Minta server mengirim notifikasi uji → ${result.message}`);
  return result;
}

/**
 * Without a push token (Expo Go on Android), the phone can still show a notification it creates
 * itself. Same title, body and data as the server's test, so tapping it works the same way.
 */
export async function showLocalTestNotification(screen: TestTarget, delay = 0): Promise<void> {
  if (!notificationsSupported) throw new Error('Notifikasi hanya ada di aplikasi Android/iOS.');
  const target = testTargets[screen];
  await Notifications.scheduleNotificationAsync({
    content: { title: target.title, body: target.body, data: { type: 'test', screen, id: null }, sound: 'default' },
    trigger:
      delay > 0
        ? { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: delay, channelId: ANDROID_CHANNEL_ID }
        : Platform.OS === 'android'
          ? { channelId: ANDROID_CHANNEL_ID }
          : null,
  });
  logPush('Notifikasi uji lokal ditampilkan (tanpa server)');
}

/** Console log (Metro terminal), like the slide's console.log(token.data) */
export function logPush(message: string) {
  if (__DEV__) console.log(`[push] ${message}`);
}
