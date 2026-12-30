// The offline-first "database": the accounts and all content, as two JSON values in AsyncStorage
// (the browser's localStorage on web). The same shape as the server's users.json and db.json.
//   first start   the demo data from src/data/seed.ts is copied in
//   afterwards    every change is written back, so what you add, edit or delete is still there next time
// When storage is unavailable (a browser that blocks it), the data simply lives until the page is closed.

import { createSeed, DEMO_PASSWORD, type SeedDb, type SeedUser } from '@/data/seed';
import { hashPassword } from '@/services/local/security';
import { localKeys, localStore } from '@/services/storage';

export interface LocalStore {
  users: SeedUser[];
  db: SeedDb;
  usersLocation: string;
  saveUsers(): void;
  saveDb(): void;
  /** Next number in an ever-growing sequence (orders messages for polling) */
  nextSeq(): number;
  /** Resolves once every change so far is saved */
  saved(): Promise<void>;
}

/** The demo accounts share one public password, so one hash made on this device serves them all */
function firstStart() {
  const seed = createSeed();
  const passwordHash = hashPassword(DEMO_PASSWORD);
  return { users: seed.users.map((user) => ({ ...user, password_hash: passwordHash })), db: seed.db };
}

export async function openLocalStore(): Promise<LocalStore> {
  const [savedUsers, savedDb] = await Promise.all([
    localStore.get<SeedUser[] | null>(localKeys.apiUsers, null),
    localStore.get<Partial<SeedDb> | null>(localKeys.apiDb, null),
  ]);
  const complete = Array.isArray(savedUsers) && savedUsers.length > 0 && Array.isArray(savedDb?.posts);
  const fresh = complete ? null : firstStart();
  const users = fresh?.users ?? (savedUsers as SeedUser[]);
  // A list that a newer version of the app added is filled in from the demo data
  const db = fresh?.db ?? ({ ...createSeed().db, ...savedDb } as SeedDb);

  // One write at a time, always of the latest data; changes made meanwhile are covered by the next write
  let writing: Promise<void> = Promise.resolve();
  const dirty = new Set<'users' | 'db'>();
  function save(part: 'users' | 'db') {
    dirty.add(part);
    writing = writing.then(async () => {
      if (!dirty.delete(part)) return;
      await localStore.set(part === 'users' ? localKeys.apiUsers : localKeys.apiDb, part === 'users' ? users : db);
    });
  }

  if (fresh) {
    save('users');
    save('db');
  }

  return {
    users,
    db,
    usersLocation: 'AsyncStorage',
    saveUsers: () => save('users'),
    saveDb: () => save('db'),
    nextSeq() {
      db.meta.seq += 1;
      return db.meta.seq;
    },
    saved: () => writing,
  };
}

export async function clearLocalStore(): Promise<void> {
  await Promise.all([localStore.remove(localKeys.apiUsers), localStore.remove(localKeys.apiDb)]);
}
