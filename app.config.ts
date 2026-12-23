// Week 14 · Production configuration at BUILD time. app.json holds the static config (name, identity,
// icons, permissions); this file adjusts it for the EAS build profile, which sets EXPO_PUBLIC_APP_ENV in
// eas.json, and refuses an unsafe production build before it starts:
//   production   EXPO_PUBLIC_API_URL must be an https:// address, and plain HTTP (cleartext) stays blocked
//   preview      plain HTTP allowed, so the test APK can reach `npm run server` on a laptop in the same Wi-Fi
//   development  Expo Go / development build: as before
// Security review: Android permissions that no Creativo feature uses are removed from the build
// (blockedPermissions). Production also drops location, which only the Lokasi Saya demo uses.
// At run time the same variables are read by src/services/config.ts.

import type { ConfigContext, ExpoConfig } from 'expo/config';

export type BuildEnv = 'development' | 'preview' | 'production';

export function buildEnv(value: string | undefined): BuildEnv {
  return value === 'preview' || value === 'production' ? value : 'development';
}

/** Why this build must not start, or null when it may */
export function releaseConfigProblem(env: BuildEnv, apiUrl: string | undefined): string | null {
  if (env !== 'production') return null;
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

export default function appConfig({ config }: ConfigContext): ExpoConfig {
  const env = buildEnv(process.env.EXPO_PUBLIC_APP_ENV);
  const problem = releaseConfigProblem(env, process.env.EXPO_PUBLIC_API_URL);
  if (problem) {
    throw new Error(`${problem} Atur di EAS: npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_API_URL --value https://…`);
  }

  return {
    ...config,
    name: config.name ?? 'Creativo',
    slug: config.slug ?? 'CREATIVO',
    android: { ...config.android, blockedPermissions: [...(config.android?.blockedPermissions ?? []), ...blockedPermissions(env)] },
    plugins: [...(config.plugins ?? []), ['expo-build-properties', { android: { usesCleartextTraffic: env !== 'production' } }]],
  };
}
