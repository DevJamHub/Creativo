// Offline-first mode: the Creativo API running inside the app, so the APK and the web preview are complete
// without a server or an internet connection. It is the server's own code (server/core.js: every endpoint,
// check and error message), on top of storage that lives on the device:
//
//   api()  ──▶  localFetch()  ──▶  server/core.js  ──▶  AsyncStorage   accounts and content (local/store.ts)
//                                                  ──▶  photo files    uploads (local/files.ts)
//
// Because it answers like a real server (status codes, JWT, { message, code }), nothing above api.ts knows
// the difference. Which of the two is used is decided in services/config.ts.

import { createApi } from '../../server/core';
import { createFetch } from '../../server/fetch';

import type { FetchLike } from '@/services/http';
import { clearLocalFiles, localFiles, openLocalFiles } from '@/services/local/files';
import { createSecurity } from '@/services/local/security';
import { clearLocalStore, openLocalStore } from '@/services/local/store';

/** There is no other computer that could end the session, so a login lasts a month instead of an hour */
const TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;

async function start() {
  const [store, security] = await Promise.all([openLocalStore(), createSecurity(), openLocalFiles()]);
  const api = createApi({
    store,
    security,
    files: { ...localFiles, open: (name: string) => ({ status: 200, body: { uri: localFiles.uri(name) } }) },
    // One device: nobody else's phone to send a push notification to
    sendPush: async (messages: unknown[]) => messages.map(() => ({ status: 'error', message: 'offline' })),
    tokenTtlSeconds: TOKEN_TTL_SECONDS,
    revealResetCode: true,
  });
  return { fetch: createFetch(api) as FetchLike, store };
}

let running: ReturnType<typeof start> | null = null;

/** fetch() for the API inside the app. The answer arrives after its changes are saved. */
export const localFetch: FetchLike = async (url, init) => {
  running ??= start();
  const { fetch, store } = await running.catch((err: unknown) => {
    running = null; // try again with the next request
    throw err;
  });
  const response = await fetch(url, init);
  await store.saved();
  return response;
};

const UPLOAD = /^\/uploads\/([\w.-]+)$/;

/** Address of a photo uploaded on this device ("/uploads/<file>"), or null */
export function localPhotoUri(path: string): string | null {
  const name = path.match(UPLOAD)?.[1];
  return name ? localFiles.uri(name) : null;
}

/** Pengaturan · "Pulihkan data demo": back to how the app was the first time it was opened */
export async function resetLocalData(): Promise<void> {
  await running?.then(({ store }) => store.saved()).catch(() => {});
  running = null;
  await Promise.all([clearLocalStore(), clearLocalFiles()]);
}
