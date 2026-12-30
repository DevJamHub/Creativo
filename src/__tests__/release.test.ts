/// <reference types="jest" />
// Week 14 · Sprint 12 — Production Readiness & Release Engineering, as tests:
//   Task 01  final polish & error handling: invalid responses become a clear error, never a crash; the
//            crash screen hides technical details in a release build
//   Task 02  production configuration & security: environment, API address per environment (no more
//            localhost in a release build), Lab Developer only outside production, the build refuses
//            production without HTTPS, unused permissions are removed, no secrets or server code in the app
//   Task 03  build & release: eas.json profiles (APK for testing, AAB + automatic build number for
//            production), application ID, and the release checks shown on Kesiapan Rilis

import { routeForPush } from '@/models/push';
import {
  errorDetails,
  LOCAL_API_URL,
  normalizeApiUrl,
  parseAppEnv,
  parseDataMode,
  releaseChecks,
  resolveApiUrl,
  summarizeChecks,
  type ReleaseFacts,
} from '@/models/release';
import { api } from '@/services/api';
import { arrayAt, validated, type ApiResult } from '@/services/http';

import appConfig, { blockedPermissions, buildEnv, releaseConfigProblem } from '../../app.config';
import { createTestServer } from '../../server/testing';

// Node's fs and path, loaded through Jest: the app's TypeScript setup has no Node types
const { readFileSync, readdirSync } = jest.requireActual<{
  readFileSync(path: string, encoding: 'utf8'): string;
  readdirSync(path: string, options: { recursive: true }): string[];
}>('fs');
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');
declare const __dirname: string; // set by Jest for every test file

const root = join(__dirname, '..', '..');
const readJson = <T,>(file: string): T => JSON.parse(readFileSync(join(root, file), 'utf8')) as T;

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

/* ------------------------------------------------------------------ */

describe('Task 01 · Final polish & error handling', () => {
  let server: ReturnType<typeof createTestServer>;
  beforeEach(() => {
    server = createTestServer();
    globalThis.fetch = server.fetch as unknown as typeof fetch;
  });
  afterEach(() => server.cleanup());

  test('invalid response: an HTML page where JSON is expected → "invalid_json", no data', async () => {
    const result = await api('/demo/invalid', { auth: false });
    expect(result.data).toBeNull();
    expect(result.error).toMatchObject({ kind: 'invalid_json', status: 200, message: 'Data dari server tidak dapat dibaca.' });
  });

  test('invalid response: JSON of the wrong shape is caught before a screen uses it', async () => {
    const result = validated(await api('/demo/invalid?shape=wrong', { auth: false }), arrayAt<unknown>('data'));
    expect(result.data).toBeNull();
    expect(result.error).toMatchObject({ kind: 'invalid_json', status: 200, message: 'Format data dari server tidak sesuai. Coba muat ulang.' });
  });

  test('validated() lets good data and earlier errors through unchanged', () => {
    const good: ApiResult<{ data: number[] }> = { data: { data: [1, 2] }, error: null };
    expect(validated(good, arrayAt<number>('data'))).toEqual({ data: [1, 2], error: null });
    const failed: ApiResult<{ data: number[] }> = { data: null, error: { kind: 'timeout', status: null, message: 'x' } };
    expect(validated(failed, arrayAt<number>('data'))).toBe(failed);
    expect(validated({ data: null, error: null }, arrayAt<number>('data')).error?.kind).toBe('invalid_json');
  });

  test('the feed checks its list: posts that are not a list show "Data tidak valid"', async () => {
    const { fetchPosts } = jest.requireActual<typeof import('@/services/posts.service')>('@/services/posts.service');
    globalThis.fetch = (async () => ({ ok: true, status: 200, json: async () => ({ posts: { not: 'a list' } }) })) as unknown as typeof fetch;
    expect(await fetchPosts()).toEqual({ data: null, error: 'Format data dari server tidak sesuai. Coba muat ulang.', kind: 'invalid_json' });
  });

  test('unexpected state: the crash screen shows the technical message in development only', () => {
    const error = new TypeError("Cannot read properties of undefined (reading 'map')");
    expect(errorDetails(error, true)).toBe("TypeError: Cannot read properties of undefined (reading 'map')");
    expect(errorDetails(error, false)).toBeNull();
  });
});

/* ------------------------------------------------------------------ */

describe('Task 02 · Production configuration & security', () => {
  test('environment comes from the build profile; a release build without it is production', () => {
    expect(parseAppEnv('preview', false)).toBe('preview');
    expect(parseAppEnv('production', true)).toBe('production');
    expect(parseAppEnv(undefined, true)).toBe('development');
    expect(parseAppEnv(undefined, false)).toBe('production');
    expect(parseAppEnv('staging', false)).toBe('production');
  });

  test('API address: a release build never falls back to localhost (the old bug)', () => {
    const mode = 'server';
    expect(resolveApiUrl({ env: 'preview', mode })).toEqual({ url: null, source: 'missing' });
    expect(resolveApiUrl({ env: 'production', mode, devHost: '192.168.1.5' })).toEqual({ url: null, source: 'missing' });
    expect(resolveApiUrl({ env: 'development', mode })).toEqual({ url: null, source: 'missing' });
    expect(resolveApiUrl({ env: 'development', mode, devHost: '192.168.1.5' })).toEqual({ url: 'http://192.168.1.5:4000', source: 'dev-host' });
    expect(resolveApiUrl({ env: 'production', configured: 'https://api.creativo.id/' })).toEqual({ url: 'https://api.creativo.id', source: 'env' });
  });

  test('without a server asked for, every environment keeps the data on the device (offline-first)', () => {
    for (const env of ['development', 'preview', 'production'] as const) {
      expect(resolveApiUrl({ env, devHost: '192.168.1.5' })).toEqual({ url: LOCAL_API_URL, source: 'local' });
    }
    expect([parseDataMode(undefined), parseDataMode('local'), parseDataMode('salah'), parseDataMode('server')]).toEqual(['local', 'local', 'local', 'server']);
  });

  test('preview build that should use a server but has no address: a clear error and no request, until a test server is typed', async () => {
    const saved = { env: process.env.EXPO_PUBLIC_APP_ENV, url: process.env.EXPO_PUBLIC_API_URL, fetch: globalThis.fetch };
    process.env.EXPO_PUBLIC_APP_ENV = 'preview';
    delete process.env.EXPO_PUBLIC_API_URL;
    const fetchSpy = jest.fn();
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    try {
      await jest.isolateModulesAsync(async () => {
        const config = jest.requireActual<typeof import('@/services/config')>('@/services/config');
        const { api: isolatedApi } = jest.requireActual<typeof import('@/services/api')>('@/services/api');
        const result = await isolatedApi('/posts');
        expect(result.data).toBeNull();
        // Lab Developer shows "Alamat server belum diatur" for this code
        expect(result.error).toMatchObject({ code: 'api_url_missing', message: 'Alamat server belum diatur untuk build ini.' });
        expect(fetchSpy).not.toHaveBeenCalled();

        // "Server untuk pengujian" (Welcome / Lab Developer): the address is checked, then used
        expect(await config.setApiUrlOverride('192.168.1.5:4000')).toBe(false);
        expect(await config.setApiUrlOverride('http://192.168.1.5:4000/')).toBe(true);
        expect([config.apiUrl(), config.apiUrlSource()]).toEqual(['http://192.168.1.5:4000', 'override']);
        expect(await config.setApiUrlOverride(null)).toBe(true);
        expect([config.apiUrl(), config.apiUrlSource()]).toEqual([null, 'missing']);
      });
    } finally {
      globalThis.fetch = saved.fetch;
      if (saved.env === undefined) delete process.env.EXPO_PUBLIC_APP_ENV;
      else process.env.EXPO_PUBLIC_APP_ENV = saved.env;
      if (saved.url !== undefined) process.env.EXPO_PUBLIC_API_URL = saved.url;
    }
  });

  test('a test server typed in Lab Developer wins in preview, and is ignored in production', () => {
    const input = { configured: 'https://api.creativo.id', override: 'http://192.168.1.5:4000' };
    expect(resolveApiUrl({ env: 'preview', ...input })).toEqual({ url: 'http://192.168.1.5:4000', source: 'override' });
    expect(resolveApiUrl({ env: 'production', ...input })).toEqual({ url: 'https://api.creativo.id', source: 'env' });
    expect(normalizeApiUrl('192.168.1.5:4000')).toBeNull();
    expect(normalizeApiUrl(' http://192.168.1.5:4000/ ')).toBe('http://192.168.1.5:4000');
  });

  test('production build: Lab Developer is off and the test server cannot be changed', async () => {
    const saved = process.env.EXPO_PUBLIC_APP_ENV;
    process.env.EXPO_PUBLIC_APP_ENV = 'production';
    try {
      await jest.isolateModulesAsync(async () => {
        const config = jest.requireActual<typeof import('@/services/config')>('@/services/config');
        expect(config.APP_ENV).toBe('production');
        expect(config.LAB_ENABLED).toBe(false);
        expect(await config.setApiUrlOverride('http://192.168.1.5:4000')).toBe(false);
      });
    } finally {
      if (saved === undefined) delete process.env.EXPO_PUBLIC_APP_ENV;
      else process.env.EXPO_PUBLIC_APP_ENV = saved;
    }
  });

  test('a demo notification opens the Notifikasi list when Lab Developer is not in the build', () => {
    expect(routeForPush({ screen: 'location' }, false)).toBe('/notifications');
    expect(routeForPush({ screen: 'push' }, false)).toBe('/notifications');
    expect(routeForPush({ screen: 'location' })).toBe('/location');
  });

  test('the build refuses production without an HTTPS server, before it starts', () => {
    expect(buildEnv(undefined)).toBe('development');
    expect(releaseConfigProblem('production', undefined, 'server')).toMatch(/butuh EXPO_PUBLIC_API_URL/);
    expect(releaseConfigProblem('production', undefined)).toBeNull(); // offline-first: no server to reach
    expect(releaseConfigProblem('production', 'http://192.168.1.5:4000')).toMatch(/wajib memakai HTTPS/);
    expect(releaseConfigProblem('production', 'https://api.creativo.id')).toBeNull();
    expect(releaseConfigProblem('preview', 'http://192.168.1.5:4000')).toBeNull();
  });

  test('plain HTTP is allowed only outside production; unused permissions are removed', () => {
    const base = readJson<{ expo: Record<string, unknown> }>('app.json').expo;
    const build = (env: string, apiUrl?: string) => {
      const saved = { env: process.env.EXPO_PUBLIC_APP_ENV, url: process.env.EXPO_PUBLIC_API_URL };
      process.env.EXPO_PUBLIC_APP_ENV = env;
      if (apiUrl) process.env.EXPO_PUBLIC_API_URL = apiUrl;
      else delete process.env.EXPO_PUBLIC_API_URL;
      try {
        return appConfig({ config: base } as Parameters<typeof appConfig>[0]);
      } finally {
        process.env.EXPO_PUBLIC_APP_ENV = saved.env;
        process.env.EXPO_PUBLIC_API_URL = saved.url;
        if (saved.env === undefined) delete process.env.EXPO_PUBLIC_APP_ENV;
        if (saved.url === undefined) delete process.env.EXPO_PUBLIC_API_URL;
      }
    };
    const cleartext = (config: ReturnType<typeof appConfig>) =>
      (config.plugins?.find((p) => Array.isArray(p) && p[0] === 'expo-build-properties') as [string, { android: { usesCleartextTraffic: boolean } }])[1].android
        .usesCleartextTraffic;

    expect(() => build('production')).toThrow(/EXPO_PUBLIC_API_URL/);
    const production = build('production', 'https://api.creativo.id');
    const preview = build('preview');
    expect(cleartext(production)).toBe(false);
    expect(cleartext(preview)).toBe(true);

    expect(production.android?.blockedPermissions).toEqual(expect.arrayContaining(blockedPermissions('production')));
    expect(blockedPermissions('production')).toEqual(
      expect.arrayContaining(['android.permission.RECORD_AUDIO', 'android.permission.SYSTEM_ALERT_WINDOW', 'android.permission.ACCESS_FINE_LOCATION']),
    );
    // Lokasi Saya still works in the preview build, and the dev menu in a development build
    expect(blockedPermissions('preview')).not.toContain('android.permission.ACCESS_FINE_LOCATION');
    expect(blockedPermissions('development')).not.toContain('android.permission.SYSTEM_ALERT_WINDOW');
  });

  describe('security review of the app code (src/)', () => {
    // Comments may quote the slides (console.log('App State:', …)), so only the code itself is checked
    const codeOnly = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const files = readdirSync(join(root, 'src'), { recursive: true })
      .filter((file) => /\.(ts|tsx)$/.test(file) && !file.startsWith('__tests__'))
      .map((file) => ({ file, code: codeOnly(readFileSync(join(root, 'src', file), 'utf8')) }));

    test('no secret, private key or hard-coded token in the bundle', () => {
      const secret = /-----BEGIN [A-Z ]*PRIVATE KEY-----|sk_live_[0-9a-z]+|service_role|AKIA[0-9A-Z]{16}|eyJhbGciOi[\w-]{10,}\.[\w-]+/i;
      expect(files.filter(({ code }) => secret.test(code)).map(({ file }) => file)).toEqual([]);
    });

    test('only the public settings are read from the environment (the Supabase key is never bundled)', () => {
      const used = new Set(files.flatMap(({ code }) => [...code.matchAll(/process\.env\.([A-Z_]+)/g)].map((m) => m[1])));
      expect([...used].sort()).toEqual(['EXPO_PUBLIC_API_URL', 'EXPO_PUBLIC_APP_ENV', 'EXPO_PUBLIC_DATA_MODE']);
    });

    test('the app shares only the endpoints and the demo data with the server, never its secret or Node.js code', () => {
      const imported = files.flatMap(({ file, code }) =>
        [...code.matchAll(/from ['"](?:\.\.\/)+server\/([^'"]+)['"]/g)].map((m) => `${file} → ${m[1]}`),
      );
      expect(imported.sort()).toEqual([
        'data/seed.ts → seed/db.json',
        'data/seed.ts → seed/users.json',
        'services/localApi.ts → core',
        'services/localApi.ts → fetch',
      ]);
      // What those files load themselves: nothing from Node.js, and not the server's JWT secret
      for (const file of ['server/core.js', 'server/fetch.js', 'server/lib/push.js']) {
        const code = codeOnly(readFileSync(join(root, file), 'utf8'));
        expect([...code.matchAll(/require\('([^']+)'\)/g)].map((m) => m[1]).filter((name) => name !== './lib/push')).toEqual([]);
        expect(code).not.toMatch(/DEV_SECRET|JWT_SECRET|\bprocess\./);
      }
    });

    test('every file that logs is limited to development (__DEV__)', () => {
      const logging = files.filter(({ code }) => /console\.(log|warn|info|debug|error)\(/.test(code));
      expect(logging.length).toBeGreaterThan(0);
      expect(logging.filter(({ code }) => !code.includes('__DEV__')).map(({ file }) => file)).toEqual([]);
    });
  });
});

/* ------------------------------------------------------------------ */

describe('Task 03 · Production build & release', () => {
  type Profile = { distribution?: string; environment?: string; autoIncrement?: boolean; android?: { buildType?: string }; env?: Record<string, string> };
  const eas = readJson<{ cli: { appVersionSource: string }; build: Record<string, Profile> }>('eas.json');

  test('eas.json: APK for testing (preview), AAB with an automatic build number for production', () => {
    expect(eas.cli.appVersionSource).toBe('remote');
    expect(eas.build.preview).toMatchObject({ distribution: 'internal', android: { buildType: 'apk' }, env: { EXPO_PUBLIC_APP_ENV: 'preview' } });
    expect(eas.build.production).toMatchObject({ autoIncrement: true, android: { buildType: 'app-bundle' }, env: { EXPO_PUBLIC_APP_ENV: 'production' } });
    // GitHub Release: the production app as an APK that can be installed directly
    expect(eas.build['release-apk']).toMatchObject({ distribution: 'internal', android: { buildType: 'apk' } });
    for (const [name, profile] of Object.entries(eas.build)) {
      const env = name === 'release-apk' ? 'production' : name;
      expect(profile.env?.EXPO_PUBLIC_APP_ENV).toBe(env);
      expect(profile.environment).toBe(env);
    }
    // The production server address is an EAS environment variable, not a file in the repository
    expect(eas.build.production.env?.EXPO_PUBLIC_API_URL).toBeUndefined();
  });

  test('application ID and version are set, and the same on Android and iOS', () => {
    const expo = readJson<{ expo: { version: string; android: { package: string }; ios: { bundleIdentifier: string } } }>('app.json').expo;
    expect(expo.android.package).toMatch(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/);
    expect(expo.ios.bundleIdentifier).toBe(expo.android.package);
    expect(expo.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  const releaseCandidate: ReleaseFacts = {
    env: 'preview',
    isDev: false,
    runtime: 'build',
    apiUrl: 'https://api.creativo.id',
    apiSource: 'env',
    applicationId: 'com.devjamhub.creativo',
    expectedApplicationId: 'com.devjamhub.creativo',
    version: '1.0.0',
    buildNumber: '3',
    labVisible: true,
  };

  test('Kesiapan Rilis: a healthy preview build passes every check', () => {
    const checks = releaseChecks(releaseCandidate);
    expect(checks.map((c) => c.id)).toEqual(['env', 'debug', 'api', 'lab', 'identity', 'version']);
    expect(summarizeChecks(checks)).toEqual({ pass: 5, warn: 0, fail: 0, info: 1 });
  });

  test('Kesiapan Rilis: what a release must not ship with is marked "fail"', () => {
    const status = (facts: Partial<ReleaseFacts>, id: string) => releaseChecks({ ...releaseCandidate, ...facts }).find((c) => c.id === id)!.status;
    expect(status({ isDev: true }, 'debug')).toBe('fail');
    expect(status({ env: 'production', apiUrl: 'http://192.168.1.5:4000' }, 'api')).toBe('fail');
    expect(status({ apiUrl: null, apiSource: 'missing' }, 'api')).toBe('fail');
    expect(status({ env: 'production', labVisible: true }, 'lab')).toBe('fail');
    expect(status({ applicationId: 'host.exp.exponent' }, 'identity')).toBe('fail');
    expect(status({ buildNumber: null }, 'version')).toBe('fail');
    expect(status({ apiUrl: 'http://192.168.1.5:4000', apiSource: 'override' }, 'api')).toBe('warn');
  });

  test('Kesiapan Rilis in Expo Go: identity and build number are only explained, not failed', () => {
    const checks = releaseChecks({ ...releaseCandidate, env: 'development', isDev: true, runtime: 'expo-go', applicationId: 'host.exp.exponent', buildNumber: null });
    expect(summarizeChecks(checks).fail).toBe(0);
    expect(checks.find((c) => c.id === 'identity')!.detail).toContain('com.devjamhub.creativo');
  });
});
