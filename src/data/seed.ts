// Demo data for the offline-first mode: what the app contains the first time it is opened.
// The same files as the server's seed (server/seed/, made by `npm run seed`), so the APK, the web preview
// and `npm run server` all show the same accounts and content. On the first start the app copies this into
// AsyncStorage (src/services/local/store.ts); from then on every change is saved on the device.

import db from '../../server/seed/db.json';
import users from '../../server/seed/users.json';

/** Public on purpose: these are the demo accounts from README.md, for examiners and visitors */
export const DEMO_PASSWORD = 'Creativo123';

export interface DemoAccount {
  role: 'user' | 'admin';
  /** What the button on the login screen says */
  label: string;
  name: string;
  email: string;
}

export const demoAccounts: readonly DemoAccount[] = [
  { role: 'user', label: 'Pengguna', name: 'Rina Kartika', email: 'rina@creativo.id' },
  { role: 'admin', label: 'Admin', name: 'Admin Creativo', email: 'admin@creativo.id' },
];

export type SeedUser = (typeof users)[number];
export type SeedDb = typeof db;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;

/**
 * A fresh copy of the demo content with every date moved, so what was "2 jam lalu" when the seed was
 * written is "2 jam lalu" on the day the app is installed.
 */
export function createSeed(now = Date.now()): { users: SeedUser[]; db: SeedDb } {
  const shift = now - Date.parse(db.meta.seeded_at);
  const moved = <T>(value: T): T =>
    JSON.parse(JSON.stringify(value), (_key, v: unknown) =>
      typeof v === 'string' && ISO_DATE.test(v) ? new Date(Date.parse(v) + shift).toISOString() : v,
    ) as T;
  return { users: moved(users), db: moved(db) };
}
