// Week 14 · Production configuration at BUILD time. app.json holds the static config (name, identity,
// icons, permissions); this file adjusts it for the EAS build profile, which sets EXPO_PUBLIC_APP_ENV in
// eas.json, and refuses an unsafe production build before it starts:
//   production   offline-first by default (the data is inside the app, no server); when a server is set,
//                EXPO_PUBLIC_API_URL must be an https:// address. Plain HTTP (cleartext) stays blocked
//   preview      plain HTTP allowed, so the test APK can reach `npm run server` on a laptop in the same Wi-Fi
//   development  Expo Go / development build: as before
// Security review: Android permissions that no Creativo feature uses are removed from the build
// (blockedPermissions). Production also drops location, which only the Lokasi Saya demo uses.
// app.json also has a "splash" entry, read by the GitKarya catalog. Expo itself takes the splash screen from
// the expo-splash-screen plugin and doesn't know that key any more, so it is left out here.
// At run time the same variables are read by src/services/config.ts.

import type { ConfigContext, ExpoConfig } from 'expo/config';

type AppJsonContext = Omit<ConfigContext, 'config'> & { config: ConfigContext['config'] & { splash?: unknown } };

export type BuildEnv = 'development' | 'preview' | 'production';

export function buildEnv(value: string | undefined): BuildEnv {
  return value === 'preview' || value === 'production' ? value : 'development';
}

/** Why this build must not start, or null when it may. Without a server the app is complete by itself. */
export function releaseConfigProblem(env: BuildEnv, apiUrl: string | undefined, dataMode?: string): string | null {
  if (env !== 'production') return null;
  if (!apiUrl && dataMode !== 'server') return null;
  if (!apiUrl) return 'Build production butuh EXPO_PUBLIC_API_URL (alamat server production).';
  if (!/^https:\/\//i.test(apiUrl)) return `Build production wajib memakai HTTPS, bukan ${apiUrl}.`;
  return null;
}

const ANDROID = 'android.permission.';

/** Android permissions removed from the build (merged in by templates or libraries, never used) */
export function blockedPermissions(env: BuildEnv): string[] {
  // Uploads use the system photo picker and the camera for photos only: no storage access, no microphone
  const unused = ['RECORD_AUDIO', 'READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE'];
  // "Display over other apps" is only for the developer menu of a development build
  const devOnly = env === 'development' ? [] : ['SYSTEM_ALERT_WINDOW'];
  // Location is used only by Lokasi Saya (Lab Developer), which a production build doesn't have
  const demoOnly = env === 'production' ? ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'ACCESS_BACKGROUND_LOCATION'] : [];
  return [...unused, ...devOnly, ...demoOnly].map((name) => ANDROID + name);
}

/** Android refuses an update whose version code is lower than the installed one; GitHub Actions passes its run number */
export function versionCode(value: string | undefined): number | undefined {
  const code = Number(value);
  return Number.isInteger(code) && code > 0 ? code : undefined;
}

export default function appConfig({ config: { splash: _catalogOnly, ...config } }: AppJsonContext): ExpoConfig {
  const env = buildEnv(process.env.EXPO_PUBLIC_APP_ENV);
  const problem = releaseConfigProblem(env, process.env.EXPO_PUBLIC_API_URL, process.env.EXPO_PUBLIC_DATA_MODE);
  if (problem) {
    throw new Error(`${problem} Atur di EAS: npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_API_URL --value https://…`);
  }

  return {
    ...config,
    name: config.name ?? 'Creativo',
    slug: config.slug ?? 'CREATIVO',
    android: {
      ...config.android,
      versionCode: versionCode(process.env.CREATIVO_VERSION_CODE) ?? config.android?.versionCode,
      blockedPermissions: [...(config.android?.blockedPermissions ?? []), ...blockedPermissions(env)],
    },
    plugins: [...(config.plugins ?? []), ['expo-build-properties', { android: { usesCleartextTraffic: env !== 'production' } }]],
  };
}
