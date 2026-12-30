// Week 14 · Production configuration: what depends on WHERE the app runs, in one place.
//   APP_ENV       EXPO_PUBLIC_APP_ENV from the EAS build profile (eas.json): development · preview · production
//   LAB_ENABLED   the course's demo screens (Lab Developer) exist only outside production
//   Data mode     offline-first unless a server is asked for: the API runs inside the app (localApi.ts)
//   API address   resolveApiUrl() (models/release.ts): EXPO_PUBLIC_API_URL, the dev laptop in development
//                 with EXPO_PUBLIC_DATA_MODE=server, or a test server typed in Lab Developer (preview /
//                 development), saved in AsyncStorage
// EXPO_PUBLIC_* values are copied into the app bundle as plain text, so they hold addresses, never secrets.
// Debug follows __DEV__, which is true only in a development bundle.

import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { normalizeApiUrl, parseAppEnv, parseDataMode, resolveApiUrl, type ResolvedApiUrl } from '@/models/release';
import { localKeys, localStore } from '@/services/storage';

// Read with dot access on purpose: Expo only inlines process.env.EXPO_PUBLIC_X written out in full
export const APP_ENV = parseAppEnv(process.env.EXPO_PUBLIC_APP_ENV, __DEV__);
export const LAB_ENABLED = APP_ENV !== 'production';

const mode = parseDataMode(process.env.EXPO_PUBLIC_DATA_MODE);
const configured = process.env.EXPO_PUBLIC_API_URL ?? null;
const devHost = Constants.expoConfig?.hostUri?.split(':')[0] ?? null;
const webHost = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.hostname : null;

let override: string | null = null;
let current: ResolvedApiUrl = resolve();
let loading: Promise<void> | null = null;

function resolve(): ResolvedApiUrl {
  return resolveApiUrl({ env: APP_ENV, mode, configured, override, devHost, webHost });
}

/** Loads the saved test server once, before the first request (api() waits for it). */
export function apiConfigReady(): Promise<void> {
  loading ??= LAB_ENABLED
    ? localStore.get<string | null>(localKeys.apiUrlOverride, null).then((saved) => {
        override = saved;
        current = resolve();
      })
    : Promise.resolve();
  return loading;
}

/** The server every request goes to, or null when a release build has no address */
export const apiUrl = (): string | null => current.url;

export const apiUrlSource = () => current.source;

/** Offline-first: requests are answered inside the app and the data stays on this device */
export const isLocalData = (): boolean => current.source === 'local';

/**
 * Lab Developer · "Server untuk pengujian": point a preview build at the laptop running
 * `npm run server` without rebuilding. null clears it. False when the address is not http(s) or the
 * build is production.
 */
export async function setApiUrlOverride(value: string | null): Promise<boolean> {
  if (!LAB_ENABLED) return false;
  const next = value === null ? null : normalizeApiUrl(value);
  if (value !== null && !next) return false;
  await apiConfigReady();
  if (next) await localStore.set(localKeys.apiUrlOverride, next);
  else await localStore.remove(localKeys.apiUrlOverride);
  override = next;
  current = resolve();
  return true;
}
