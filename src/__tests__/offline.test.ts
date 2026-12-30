/// <reference types="jest" />
// Offline-first mode and the submission rules of GitKarya, as tests:
//   01  the app works by itself: no network, no server, complete demo data on the first start
//   02  every change is saved on the device and still there after the app is closed and opened again
//   03  accounts: demo login (member and admin), sign-up, password reset, one login key per device
//   04  Panel Admin: totals, users, taking down posts and jobs; members get 403
//   05  the repository: no links to other websites for photos, no local addresses, .gitignore, README, app.json

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import { demoPhotos } from '@/data/demoPhotos';
import { sampleRemoteJobs } from '@/data/sampleRemoteJobs';
import { createSeed, demoAccounts, DEMO_PASSWORD } from '@/data/seed';
import { adminStats, searchUsers } from '@/models/admin';
import type { Message } from '@/models/message';
import type { Post } from '@/models/post';
import type { Todo } from '@/models/todo';
import { decodeJwt } from '@/utils/jwt';

// Photo files of the device, in memory
jest.mock('@/services/local/files', () => {
  const photos = new Map<string, string>();
  return {
    openLocalFiles: jest.fn(async () => {}),
    clearLocalFiles: jest.fn(async () => photos.clear()),
    localFiles: {
      exists: (name: string) => photos.has(name),
      save: async (name: string, base64: string) => void photos.set(name, base64),
      remove: (name: string) => void photos.delete(name),
      uri: (name: string) => (photos.has(name) ? `file:///uploads/${name}` : null),
    },
  };
});

const { execFileSync } = jest.requireActual<{ execFileSync(file: string, args: string[], options: { cwd: string; encoding: 'utf8' }): string }>('child_process');
const { existsSync, readFileSync } = jest.requireActual<{ existsSync(path: string): boolean; readFileSync(path: string, encoding: 'utf8'): string }>('fs');
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');
declare const __dirname: string; // set by Jest for every test file
const root = join(__dirname, '..', '..');

type Services = {
  api: typeof import('@/services/api');
  auth: typeof import('@/services/auth.service');
  admin: typeof import('@/services/admin.service');
  config: typeof import('@/services/config');
  jobPosts: typeof import('@/services/jobPosts.service');
  local: typeof import('@/services/localApi');
  photos: typeof import('@/services/photos');
  posts: typeof import('@/services/posts.service');
};

/** Opens the app: fresh modules (nothing left in memory), the device's storage stays as it is */
function openApp(): Services {
  let services!: Services;
  jest.isolateModules(() => {
    // The storages are the phone's, so they are shared between one start of the app and the next
    jest.doMock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: AsyncStorage }));
    jest.doMock('expo-secure-store', () => SecureStore);
    services = {
      api: jest.requireActual('@/services/api'),
      auth: jest.requireActual('@/services/auth.service'),
      admin: jest.requireActual('@/services/admin.service'),
      config: jest.requireActual('@/services/config'),
      jobPosts: jest.requireActual('@/services/jobPosts.service'),
      local: jest.requireActual('@/services/localApi'),
      photos: jest.requireActual('@/services/photos'),
      posts: jest.requireActual('@/services/posts.service'),
    };
  });
  return services;
}

const network = jest.fn(async () => {
  throw new TypeError('Network request failed');
});

let app: Services;
const [RINA, ADMIN] = demoAccounts;

async function login(email: string, password = DEMO_PASSWORD, services = app) {
  const result = await services.auth.login(email, password);
  if (!result.session) throw new Error(result.error);
  return result.session;
}

beforeEach(async () => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  process.env.EXPO_PUBLIC_DATA_MODE = 'local';
  delete process.env.EXPO_PUBLIC_API_URL;
  globalThis.fetch = network as unknown as typeof fetch;
  network.mockClear();
  await AsyncStorage.clear();
  (SecureStore as unknown as { __vault: Map<string, string> }).__vault.clear();
  app = openApp();
});

/* ------------------------------------------------------------------ */

describe('01 · Tanpa server dan tanpa internet', () => {
  it('login dan feed berjalan tanpa satu pun request jaringan', async () => {
    expect(app.config.isLocalData()).toBe(true);
    await login(RINA.email);
    const posts = await app.posts.fetchPosts();
    expect(posts.data?.length).toBeGreaterThanOrEqual(10);
    expect(network).not.toHaveBeenCalled();
  });

  it('data awal terisi: minimal 5 baris di setiap modul untuk akun demo', async () => {
    const { profile } = await login(RINA.email);
    const get = async <T,>(path: string) => app.api.apiOrThrow<T>(path);
    const count = {
      karya: (await get<{ posts: Post[] }>('/posts')).posts.length,
      karyaRina: (await get<{ posts: Post[] }>('/posts')).posts.filter((p) => p.author_id === profile.id).length,
      profesional: (await get<{ profiles: unknown[] }>('/profiles')).profiles.length,
      notifikasi: (await get<{ notifications: unknown[] }>('/notifications')).notifications.length,
      percakapan: (await get<{ conversations: unknown[] }>('/conversations')).conversations.length,
      lowongan: (await get<{ jobs: unknown[] }>('/jobs')).jobs.length,
      tugas: (await get<{ todos: unknown[] }>('/todos')).todos.length,
      pengikut: (await get<{ followers: unknown[] }>(`/users/${profile.id}/connections`)).followers.length,
    };
    for (const [module, rows] of Object.entries(count)) expect({ module, enough: rows >= 5 }).toEqual({ module, enough: true });
  });

  it('tanggal digeser ke hari aplikasi dipasang, jadi datanya terlihat baru', () => {
    const now = Date.parse('2027-03-01T08:00:00Z');
    const { db, users } = createSeed(now);
    const newest = Math.max(...db.messages.map((m) => Date.parse(m.created_at)));
    expect(now - newest).toBeLessThan(24 * 3_600_000);
    for (const row of [...db.posts, ...db.comments, ...db.jobs, ...users]) expect(Date.parse(row.created_at)).toBeLessThanOrEqual(now);
  });

  it('versi web: contoh lowongan remote ada untuk setiap bidang, dan ditandai sebagai contoh', () => {
    const all = sampleRemoteJobs('');
    expect(all.sample).toBe(true);
    expect(all.jobs.length).toBeGreaterThanOrEqual(10);
    expect(all.jobs.every((job) => job.company.endsWith('(contoh)'))).toBe(true);
    expect(sampleRemoteJobs('product designer').jobs.length).toBeGreaterThan(0);
  });
});

/* ------------------------------------------------------------------ */

describe('02 · Perubahan tersimpan di perangkat', () => {
  it('tambah, ubah, hapus: tetap ada setelah aplikasi ditutup dan dibuka lagi', async () => {
    await login(RINA.email);
    const { api } = app.api;
    const { data: created } = await api<{ todo: Todo }>('/todos', { method: 'POST', body: { title: 'Uji offline' } });
    await api(`/todos/${created!.todo.id}`, { method: 'PATCH', body: { completed: true } });
    const before = (await api<{ todos: Todo[] }>('/todos')).data!.todos;
    await api(`/todos/${before.at(-1)!.id}`, { method: 'DELETE' });

    app = openApp(); // still logged in: the token is in SecureStore
    const after = (await app.api.apiOrThrow<{ todos: Todo[] }>('/todos')).todos;
    expect(after).toHaveLength(before.length - 1);
    expect(after.find((t) => t.id === created!.todo.id)).toMatchObject({ title: 'Uji offline', completed: true });
  });

  it('unggah karya: fotonya jadi file di perangkat, dan ikut terhapus bersama karyanya', async () => {
    await login(RINA.email);
    const { api } = app.api;
    const { data: upload } = await api<{ path: string }>('/uploads', { method: 'POST', body: { base64: btoa('foto'), mime_type: 'image/png' } });
    const { data } = await api<{ post: Post }>('/posts', { method: 'POST', body: { image_paths: [upload!.path], caption: 'Karya baru', kind: 'karya' } });
    expect(app.photos.photoSource(upload!.path)).toEqual({ uri: `file://${upload!.path}` });
    expect((await app.posts.fetchPosts()).data![0]).toMatchObject({ id: data!.post.id, caption: 'Karya baru' });

    await app.posts.deletePost(data!.post.id);
    expect(app.local.localPhotoUri(upload!.path)).toBeNull();
  });

  it('pesan dan suka tersimpan, dan muncul di akun penerimanya di perangkat yang sama', async () => {
    const rina = await login(RINA.email);
    const bagas = (await app.posts.fetchPublicProfiles()).data!.find((p) => p.username === 'bagaspratama')!;
    await app.api.apiOrThrow(`/messages/${bagas.id}`, { method: 'POST', body: { body: 'Halo dari mode offline' } });
    await login('bagas@creativo.id');
    const { messages } = await app.api.apiOrThrow<{ messages: Message[] }>(`/messages/${rina.profile.id}`);
    expect(messages.at(-1)).toMatchObject({ body: 'Halo dari mode offline', read_at: null });
  });

  it('Pulihkan data demo: akun buatan hilang, isi awal kembali', async () => {
    await app.auth.register('Penguji Baru', 'penguji@contoh.com', 'Penguji123');
    await login('penguji@contoh.com', 'Penguji123');
    await app.local.resetLocalData();
    expect((await app.auth.login('penguji@contoh.com', 'Penguji123')).error).toBe('Email/username atau kata sandi salah.');
    await login(RINA.email);
  });

  it('penyimpanan rusak: aplikasi mulai lagi dari data demo, bukan layar kosong', async () => {
    await AsyncStorage.setItem('creativo.local.users', '{rusak');
    await AsyncStorage.setItem('creativo.local.db', '[]');
    await login(RINA.email);
    expect((await app.posts.fetchPosts()).data!.length).toBeGreaterThan(0);
  });
});

/* ------------------------------------------------------------------ */

describe('03 · Akun', () => {
  it('kedua akun demo di README bisa login; tokennya berisi peran yang benar', async () => {
    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    for (const account of demoAccounts) {
      expect(readme).toContain(account.email);
      const { token, profile } = await login(account.email);
      expect([profile.role, decodeJwt(token)?.payload.role]).toEqual([account.role, account.role]);
    }
    expect(readme).toContain(DEMO_PASSWORD);
  });

  it('kata sandi tersimpan sebagai hash, dan kata sandi salah ditolak', async () => {
    await app.auth.register('Penguji Baru', 'penguji@contoh.com', 'Penguji123');
    const saved = (await AsyncStorage.getItem('creativo.local.users'))!;
    expect(saved).not.toContain('Penguji123');
    expect(saved).toMatch(/"password_hash":"pbkdf2\$1000\$/);
    expect((await app.auth.login('penguji@contoh.com', 'Salah12345')).error).toBe('Email/username atau kata sandi salah.');
  });

  it('lupa kata sandi: kodenya ditampilkan di aplikasi, karena tidak ada terminal server', async () => {
    const { demoCode } = await app.auth.requestPasswordReset(RINA.email);
    expect(demoCode).toMatch(/^\d{6}$/);
    expect(await app.auth.resetPassword(RINA.email, demoCode!, 'SandiBaru123')).toEqual({ error: null });
    await login(RINA.email, 'SandiBaru123');
    expect((await app.auth.requestPasswordReset('tidakada@contoh.com')).demoCode).toBeUndefined();
  });

  it('token ditandatangani dengan kunci milik perangkat ini; token perangkat lain ditolak (401)', async () => {
    const { token } = await login(RINA.email);
    (SecureStore as unknown as { __vault: Map<string, string> }).__vault.clear(); // another phone
    const other = openApp();
    await login(RINA.email, DEMO_PASSWORD, other);
    await SecureStore.setItemAsync('access_token', token);
    expect(await other.posts.fetchPosts()).toMatchObject({ data: null, kind: 'unauthorized' });
  });
});

/* ------------------------------------------------------------------ */

describe('04 · Panel Admin', () => {
  it('ringkasan dan daftar pengguna; admin tidak ikut dihitung dan tidak muncul di daftar profesional', async () => {
    await login(ADMIN.email);
    const overview = (await app.admin.fetchOverview()).data!;
    const users = (await app.admin.fetchUsers()).data!;
    expect(overview.totals.members).toBe(users.length - 1);
    expect(overview.fields.reduce((sum, f) => sum + f.count, 0)).toBe(overview.totals.members);
    expect(adminStats(overview).map((s) => s.label)).toEqual(['Anggota', 'Karya & post', 'Interaksi', 'Lowongan aktif']);
    expect(searchUsers(users, 'RINA').map((u) => u.email)).toEqual([RINA.email]);
    expect(JSON.stringify(users)).not.toContain('password_hash');
    expect((await app.posts.fetchPublicProfiles()).data!.some((p) => p.username === 'admin')).toBe(false);
  });

  it('admin menghapus karya dan lowongan milik orang lain', async () => {
    await login(ADMIN.email);
    const post = (await app.posts.fetchPosts()).data![0];
    const job = (await app.jobPosts.fetchJobPosts()).data![0];
    expect((await app.admin.removePostAsAdmin(post.id)).error).toBeNull();
    expect((await app.admin.removeJobAsAdmin(job.id)).error).toBeNull();
    expect((await app.posts.fetchPosts()).data!.some((p) => p.id === post.id)).toBe(false);
    expect((await app.jobPosts.fetchJobPosts()).data!.some((j) => j.id === job.id)).toBe(false);
  });

  it('anggota biasa ditolak (403), dan tidak bisa menjadikan dirinya admin', async () => {
    await login(RINA.email);
    const { api } = app.api;
    const post = (await app.posts.fetchPosts()).data![0];
    expect(await app.admin.fetchOverview()).toMatchObject({ data: null, kind: 'forbidden' });
    expect(await app.admin.fetchUsers()).toMatchObject({ data: null, kind: 'forbidden' });
    expect(await app.admin.removePostAsAdmin(post.id)).toMatchObject({ data: null, kind: 'forbidden' });
    await api('/auth/me', { method: 'PATCH', body: { role: 'admin' } });
    expect((await app.auth.fetchMe()).profile?.role).toBe('user');
  });
});

/* ------------------------------------------------------------------ */

describe('05 · Syarat repository GitKarya', () => {
  it('semua foto demo ada di dalam repo; tidak ada foto dari website lain', () => {
    const { db, users } = createSeed();
    const used = [...users.map((u) => u.avatar_url), ...db.posts.flatMap((p) => p.image_paths)];
    for (const path of used) {
      expect({ path, bundled: demoPhotos[path] !== undefined, file: existsSync(join(root, 'assets', path)) }).toEqual({ path, bundled: true, file: true });
    }
    expect(JSON.stringify({ db, users })).not.toMatch(/https?:/);
  });

  it('tidak ada alamat lokal (localhost / IP Wi-Fi) di kode aplikasi', () => {
    // git grep answers with exit code 1 when nothing is found
    const search = () => execFileSync('git', ['grep', '-nE', 'localhost|127\\.0\\.0\\.1|10\\.0\\.2\\.2|192\\.168\\.', '--', 'src', ':!src/__tests__', 'app.json', 'app.config.ts', 'eas.json'], { cwd: root, encoding: 'utf8' });
    expect(search).toThrow();
  });

  it('.gitignore mengecualikan semua yang diminta', () => {
    const ignored = readFileSync(join(root, '.gitignore'), 'utf8').split('\n');
    for (const line of ['node_modules/', 'vendor/', '.env', '.next/', 'dist/', 'build/', '.expo/', '__pycache__/', '.venv/', '*.apk', '*.aab']) expect(ignored).toContain(line);
  });

  it('metadata app.json lengkap untuk katalog, dan gambarnya ada', () => {
    const { expo } = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8')) as { expo: Record<string, string> & { splash: { image: string; backgroundColor: string } } };
    expect(expo).toMatchObject({ name: 'Creativo', version: expect.stringMatching(/^\d+\.\d+\.\d+$/), description: expect.any(String) });
    for (const image of [expo.icon, expo.splash.image]) expect(existsSync(join(root, image))).toBe(true);
  });
});
