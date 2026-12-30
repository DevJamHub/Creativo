// Week 14 · Production Readiness & Release Engineering (Sprint 12). The rules, kept free of React
// Native so the tests can check them without a phone:
//   environment     development (Expo Go / dev client) · preview (release build for testing, APK)
//                   · production (store build, AAB), from EXPO_PUBLIC_APP_ENV in the EAS build profile
//   API address     offline-first by default (the API runs inside the app, no server needed); with a server,
//                   a release build never guesses its address, and production must use HTTPS
//   release checks  what Kesiapan Rilis shows (pass / warn / fail), from the app that is running
//   error details   the crash screen shows the technical message in development only

export type AppEnv = 'development' | 'preview' | 'production';

export const APP_ENVS: readonly AppEnv[] = ['development', 'preview', 'production'];

export const appEnvLabels: Record<AppEnv, string> = {
  development: 'Development',
  preview: 'Preview (uji rilis)',
  production: 'Production',
};

/**
 * EXPO_PUBLIC_APP_ENV as the EAS build profile sets it. When it is missing, a development bundle is
 * 'development' and a release build is 'production': the strict choice, so a forgotten variable can
 * never turn the debug tools on in a store build.
 */
export function parseAppEnv(value: string | undefined, isDev: boolean): AppEnv {
  if (value && (APP_ENVS as readonly string[]).includes(value)) return value as AppEnv;
  return isDev ? 'development' : 'production';
}

/* ------------------------------------------------------------------ */
/*  API address                                                        */
/* ------------------------------------------------------------------ */

export const DEFAULT_API_PORT = 4000;

/** Stands in for a server address in the offline-first mode: requests are answered on the device itself */
export const LOCAL_API_URL = 'creativo://perangkat';

/**
 * Where the data lives, from EXPO_PUBLIC_DATA_MODE:
 *   local    offline-first (default): the API and its demo data are inside the app (services/localApi.ts)
 *   server   a Creativo server: `npm run server` on the laptop, or EXPO_PUBLIC_API_URL
 */
export type DataMode = 'local' | 'server';

export const parseDataMode = (value: string | undefined): DataMode => (value === 'server' ? 'server' : 'local');

/** Where the address came from: typed in Lab Developer, EXPO_PUBLIC_API_URL, the dev laptop, or this device */
export type ApiUrlSource = 'override' | 'env' | 'dev-host' | 'local' | 'missing';

export const apiUrlSourceLabels: Record<ApiUrlSource, string> = {
  override: 'diisi di Lab Developer',
  env: 'EXPO_PUBLIC_API_URL',
  'dev-host': 'laptop yang menjalankan expo start',
  local: 'mode offline-first (tanpa server)',
  missing: 'belum diatur',
};

/** "http(s)://host[:port][/path]" without the trailing slash, or null for anything else */
export function normalizeApiUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim().replace(/\/+$/, '');
  if (!trimmed || !/^https?:\/\/[^\s/?#]+(\/[^\s]*)?$/i.test(trimmed)) return null;
  return trimmed;
}

export const isHttps = (url: string | null): boolean => url !== null && /^https:\/\//i.test(url);

export interface ApiUrlInput {
  env: AppEnv;
  /** Without an address: 'local' keeps the data on the device (default), 'server' looks for a server */
  mode?: DataMode;
  /** EXPO_PUBLIC_API_URL, from .env (development) or the EAS build profile (release builds) */
  configured?: string | null;
  /** An address a tester typed in Lab Developer; ignored in production */
  override?: string | null;
  /** The computer that serves the bundle in development (Expo Go loads the app from it) */
  devHost?: string | null;
  /** The page's host when the app runs in a browser */
  webHost?: string | null;
}

export interface ResolvedApiUrl {
  url: string | null;
  source: ApiUrlSource;
}

/**
 * Which server the app talks to. Before Week 14 a release build fell back to the phone's own address,
 * so every request failed with "server tidak dapat dihubungi".
 * Then only development guessed, and a release build without an address said so. Now a build without an
 * address is complete by itself: it keeps the data on the device (offline-first).
 */
export function resolveApiUrl({ env, mode = 'local', configured, override, devHost, webHost }: ApiUrlInput): ResolvedApiUrl {
  // 1. A tester's server, typed in Lab Developer (preview / development only)
  const typed = env === 'production' ? null : normalizeApiUrl(override);
  if (typed) return { url: typed, source: 'override' };
  // 2. EXPO_PUBLIC_API_URL
  const fromEnv = normalizeApiUrl(configured);
  if (fromEnv) return { url: fromEnv, source: 'env' };
  // 3. No server asked for: the API inside the app answers
  if (mode === 'local') return { url: LOCAL_API_URL, source: 'local' };
  // 4. Development: `npm run server` runs on the laptop that serves the app
  const host = devHost || webHost;
  if (env === 'development' && host) return { url: `http://${host}:${DEFAULT_API_PORT}`, source: 'dev-host' };
  return { url: null, source: 'missing' };
}

/* ------------------------------------------------------------------ */
/*  Release checks (Kesiapan Rilis)                                    */
/* ------------------------------------------------------------------ */

/** Expo Go (development), an installed build (preview / production), or a browser */
export type Runtime = 'expo-go' | 'build' | 'web';

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'info';

export interface ReleaseCheck {
  id: 'env' | 'debug' | 'api' | 'lab' | 'identity' | 'version';
  title: string;
  status: CheckStatus;
  detail: string;
}

/** What the running app knows about itself */
export interface ReleaseFacts {
  env: AppEnv;
  /** __DEV__: true only in a development bundle */
  isDev: boolean;
  runtime: Runtime;
  apiUrl: string | null;
  apiSource: ApiUrlSource;
  /** Application ID of the installed app (expo-application) */
  applicationId: string | null;
  /** The ID in app.json (android.package / ios.bundleIdentifier) */
  expectedApplicationId: string | null;
  version: string | null;
  buildNumber: string | null;
  labVisible: boolean;
}

export function releaseChecks(f: ReleaseFacts): ReleaseCheck[] {
  const inBuild = f.runtime === 'build';
  const checks: ReleaseCheck[] = [];

  checks.push({
    id: 'env',
    title: 'Environment',
    status: inBuild ? (f.env === 'development' ? 'fail' : 'pass') : 'info',
    detail: inBuild
      ? f.env === 'development'
        ? 'Build ini memakai konfigurasi development. Buat ulang dengan profil preview atau production.'
        : `${appEnvLabels[f.env]}, dari profil build di eas.json.`
      : `${appEnvLabels[f.env]}. Expo Go selalu berjalan sebagai development.`,
  });

  checks.push({
    id: 'debug',
    title: 'Debug mode',
    status: f.isDev ? (inBuild ? 'fail' : 'info') : 'pass',
    detail: f.isDev
      ? inBuild
        ? 'Debug masih aktif di build terpasang. Build rilis harus dibuat dengan EAS Build, bukan development build.'
        : 'Aktif (__DEV__), wajar di Expo Go. Log dan detail error hanya tampil di mode ini.'
      : 'Nonaktif: log developer dan detail teknis error tidak ditampilkan.',
  });

  const api = apiCheck(f);
  checks.push({ id: 'api', title: 'Alamat API', ...api });

  checks.push({
    id: 'lab',
    title: 'Lab Developer',
    status: f.env === 'production' ? (f.labVisible ? 'fail' : 'pass') : 'info',
    detail:
      f.env === 'production'
        ? f.labVisible
          ? 'Halaman demo masih terlihat di production.'
          : 'Disembunyikan: halaman demo tidak ada di build production.'
        : 'Terlihat di development dan preview untuk pengujian; disembunyikan di production.',
  });

  checks.push({
    id: 'identity',
    title: 'Application ID',
    status: !inBuild ? 'info' : f.applicationId && f.applicationId === f.expectedApplicationId ? 'pass' : 'fail',
    detail: !inBuild
      ? `Di ${f.runtime === 'web' ? 'browser' : 'Expo Go'} identitasnya milik ${f.runtime === 'web' ? 'browser' : 'Expo Go'}. Di build rilis harus ${f.expectedApplicationId ?? '(belum diatur di app.json)'}.`
      : f.applicationId === f.expectedApplicationId
        ? `${f.applicationId}, sama dengan app.json.`
        : `Terpasang ${f.applicationId ?? '—'}, app.json ${f.expectedApplicationId ?? '—'}.`,
  });

  checks.push({
    id: 'version',
    title: 'Versi & build number',
    status: !inBuild ? 'info' : f.version && f.buildNumber ? 'pass' : 'fail',
    detail: !inBuild
      ? `Versi ${f.version ?? '—'} (app.json). Build number baru ada di build EAS.`
      : `Versi ${f.version ?? '—'} · build ${f.buildNumber ?? '—'}.`,
  });

  return checks;
}

function apiCheck(f: ReleaseFacts): Pick<ReleaseCheck, 'status' | 'detail'> {
  if (!f.apiUrl) return { status: 'fail', detail: 'Belum diatur. Isi EXPO_PUBLIC_API_URL di profil build (eas.json / EAS environment variables).' };
  if (f.apiSource === 'local') return { status: 'pass', detail: 'Offline-first: data tersimpan di perangkat ini, tidak butuh server atau internet.' };
  const from = apiUrlSourceLabels[f.apiSource];
  if (isHttps(f.apiUrl)) return { status: 'pass', detail: `${f.apiUrl} (HTTPS, ${from}).` };
  if (f.env === 'production') return { status: 'fail', detail: `${f.apiUrl} memakai HTTP. Production wajib HTTPS.` };
  if (f.env === 'preview') return { status: 'warn', detail: `${f.apiUrl} memakai HTTP (${from}). Hanya untuk server lokal saat pengujian.` };
  return { status: 'info', detail: `${f.apiUrl} (${from}).` };
}

export function summarizeChecks(checks: ReleaseCheck[]): Record<CheckStatus, number> {
  const count: Record<CheckStatus, number> = { pass: 0, warn: 0, fail: 0, info: 0 };
  for (const check of checks) count[check.status] += 1;
  return count;
}

/* ------------------------------------------------------------------ */
/*  Unexpected errors (ErrorBoundary)                                  */
/* ------------------------------------------------------------------ */

/** The technical message, for the developer only: a release build never shows internal details. */
export function errorDetails(error: unknown, isDev: boolean): string | null {
  if (!isDev) return null;
  if (error instanceof Error) return `${error.name}: ${error.message}`;
  return String(error);
}
