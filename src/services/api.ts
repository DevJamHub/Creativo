// Client for the Creativo API: inside the app by default (offline-first, localApi.ts), or the mock REST
// server in server/ started with `npm run server`. Screens can't tell the difference.
// Every call goes through api(), which works like the interceptor from Week 5:
//   1. read the access token from SecureStore
//   2. add the header "Authorization: Bearer <token>" (protected endpoints)
//   3. send the request with fetch, check response.ok and read the JSON
//   4. on 401 (no token, expired, or logged out) tell the app the session is over → back to login
// Public endpoints (register, login) are called with { auth: false } and carry no token.

import { apiConfigReady, apiUrl, isLocalData } from '@/services/config';
import { apiError, requestJson, type ApiError, type ApiErrorKind, type ApiResult, type RequestJsonOptions } from '@/services/http';
import { localFetch } from '@/services/localApi';
import { secureKeys, secureStore } from '@/services/storage';
import { logApi } from '@/services/tokenLog';

// Where the API runs is decided in services/config.ts (Week 14): EXPO_PUBLIC_API_URL from .env or the
// EAS build profile, the laptop that serves the app in development, or a test server from Lab Developer.

/** Full URL of an uploaded photo ("/uploads/<file>") on a server. Screens use photoSource() (services/photos.ts). */
export function assetUrl(path: string): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(path)) return path; // https:, file:, blob:, data:
  return `${apiUrl() ?? ''}${path.startsWith('/') ? '' : '/'}${path}`;
}

/* ------------------------------------------------------------------ */
/*  Session expiry                                                     */
/* ------------------------------------------------------------------ */

type SessionExpiredHandler = (message: string) => void;
let sessionExpired: SessionExpiredHandler | null = null;

/** The auth controller listens here: a 401 on a protected request ends the session. Returns an unsubscribe. */
export function onSessionExpired(handler: SessionExpiredHandler): () => void {
  sessionExpired = handler;
  return () => {
    if (sessionExpired === handler) sessionExpired = null;
  };
}

/* ------------------------------------------------------------------ */
/*  Requests                                                           */
/* ------------------------------------------------------------------ */

export interface ApiOptions {
  method?: RequestJsonOptions['method'];
  body?: unknown;
  /** Attach the access token (default). False for public endpoints such as login. */
  auth?: boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
  /** A request repeated every few seconds (checking for new messages): kept out of the logs unless it fails */
  poll?: boolean;
}

export async function api<T>(path: string, { method = 'GET', body, auth = true, signal, timeoutMs, poll = false }: ApiOptions = {}): Promise<ApiResult<T>> {
  // A release build without a server address fails clearly instead of calling the phone itself
  await apiConfigReady();
  const base = apiUrl();
  if (!base) return { data: null, error: apiError('network', null, 'Alamat server belum diatur untuk build ini.', 'api_url_missing') };

  const headers: Record<string, string> = { Accept: 'application/json' };

  // Interceptor: the token comes from SecureStore and rides along in the Authorization header
  const token = auth ? await secureStore.get(secureKeys.accessToken) : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (poll) headers['X-Creativo-Poll'] = '1';

  const started = Date.now();
  let status: number | null = null;
  const result = await requestJson<T>(`${base}${path}`, {
    method,
    headers,
    body,
    signal,
    timeoutMs,
    detailedErrors: true,
    // Offline-first: the same request, answered on the device
    localFetch: isLocalData() ? localFetch : undefined,
    onStatus: (s) => (status = s),
  });

  if (!poll || result.error) logApi(method, path, status ?? 'gagal', token, Date.now() - started);

  if (result.error?.kind === 'network' && __DEV__) {
    console.warn(`[api] Server Creativo di ${base} tidak bisa dihubungi. Jalankan "npm run server" dan pastikan HP satu Wi-Fi dengan laptop.`);
  }
  // A protected request was refused: the token is missing, expired or was logged out
  if (auth && result.error?.kind === 'unauthorized') sessionExpired?.(result.error.message);
  return result;
}

/**
 * Runs `task` now and then again every `intervalMs` (the next run waits for the previous one).
 * Stands in for live updates: the app asks the API "anything new?" every few seconds. Returns a stop function.
 */
export function startPolling(task: () => Promise<void>, intervalMs: number): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const tick = async () => {
    await task().catch(() => {});
    if (!stopped) timer = setTimeout(tick, intervalMs);
  };
  tick();
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
  };
}

/** Shorthand for services: the data, or a user-facing error message (and what kind of failure it was). */
export type Result<T = void> = { data: T; error: null } | { data: null; error: string; kind?: ApiErrorKind };

export function toResult<T, R = T>(result: ApiResult<T>, map?: (data: T) => R): Result<R> {
  if (result.error) return { data: null, error: result.error.message, kind: result.error.kind };
  return { data: map ? map(result.data) : (result.data as unknown as R), error: null };
}

/* ------------------------------------------------------------------ */
/*  Week 9 · the same request, for code written with try / catch       */
/* ------------------------------------------------------------------ */

/** A failed request, thrown by apiOrThrow(). Carries the same kind / status / message as ApiError. */
export class ApiRequestError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly code?: string;

  constructor(error: ApiError) {
    super(error.message);
    this.name = 'ApiRequestError';
    this.kind = error.kind;
    this.status = error.status;
    this.code = error.code;
  }
}

/**
 * api(), but a failure is thrown instead of returned, so callers can write the slide's
 *   try { const data = await apiOrThrow(...) } catch (error) { ... }
 * and combine requests with Promise.all / Promise.allSettled.
 */
export async function apiOrThrow<T>(path: string, options?: ApiOptions): Promise<T> {
  const result = await api<T>(path, options);
  if (result.error) throw new ApiRequestError(result.error);
  return result.data;
}
