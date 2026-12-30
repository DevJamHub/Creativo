/// <reference types="jest" />
// Week 9 · Multi-threading & komputasi asinkron: the Todo List Async assignment, as tests against the
// real mock API (run inside the test, like Week 5–6):
//   01 GET /todos when the screen opens       04 PATCH: done / not done (and someone else's task → 404)
//   02 the request doesn't block              05 failures are thrown and caught with try / catch
//   03 POST a new task (validated)            06 refresh shows the newest list from the server
// Plus the theory: serial vs parallel requests, Promise.all vs Promise.allSettled, and a blocked JS thread.

import { toProblem } from '@/controllers/useTodos';
import { TODO_LIMIT, TODO_TITLE_MAX, todoProgress, todoTitleError, withCompleted, withSaved, type Todo } from '@/models/todo';
import { ApiRequestError, apiOrThrow } from '@/services/api';
import { blockJsThread, runParallel, runScenario, runSerial, wait, type Task } from '@/services/asyncDemo';
import * as auth from '@/services/auth.service';
import { hasConnection } from '@/services/network';
import { secureKeys, secureStore } from '@/services/storage';
import { completeAll, createTodo, deleteTodo, fetchTodos, setTodoCompleted } from '@/services/todos.service';

import { createTestServer } from '../../server/testing';

const BAGAS = { email: 'bagas@creativo.id', password: 'Creativo123' };
const RINA = { email: 'rina@creativo.id', password: 'Creativo123' };

let server: ReturnType<typeof createTestServer>;

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

beforeEach(async () => {
  server = createTestServer();
  globalThis.fetch = server.fetch as unknown as typeof fetch;
  await secureStore.remove(secureKeys.accessToken);
});

afterEach(() => server.cleanup());

async function loginAs(account: { email: string; password: string }) {
  const result = await auth.login(account.email, account.password);
  if (!result.session) throw new Error(result.error);
  return result.session.token;
}

/** The error a call threw, for checking with expect */
async function thrown(promise: Promise<unknown>): Promise<ApiRequestError> {
  try {
    await promise;
  } catch (err) {
    if (err instanceof ApiRequestError) return err;
    throw err;
  }
  throw new Error('Request seharusnya gagal');
}

describe('01 · Tampilkan data API (GET saat layar dibuka)', () => {
  it('GET /todos dengan Bearer token mengembalikan daftar tugas milik akun itu, terbaru di atas', async () => {
    await loginAs(BAGAS);
    const todos = await fetchTodos();

    expect(todos.map((t) => t.title)).toEqual([
      'Tambah tes untuk fitur presensi',
      'Review pull request tim',
      'Tulis dokumentasi REST API',
      'Pindahkan proyek ke Expo Router',
      'Perbaiki bug login biometrik',
    ]);
    expect(new Set(todos.map((t) => t.user_id)).size).toBe(1);
    const request = server.requests.at(-1)!;
    expect(request).toMatchObject({ method: 'GET', path: '/todos' });
    expect(request.authorization).toMatch(/^Bearer /);
  });

  it('?_limit membatasi jumlah tugas, seperti contoh JSONPlaceholder di slide', async () => {
    await loginAs(BAGAS);
    expect(await apiOrThrow<{ todos: Todo[] }>('/todos?_limit=1')).toEqual({ todos: [expect.objectContaining({ title: 'Tambah tes untuk fitur presensi' })] });
    expect(TODO_LIMIT).toBe(50);
  });

  it('tanpa login: 401, tidak ada data', async () => {
    const error = await thrown(fetchTodos());
    expect(error).toMatchObject({ kind: 'unauthorized', status: 401 });
  });
});

describe('02 · Request asinkron tidak memblokir (loading)', () => {
  it('kode setelah await-request tetap jalan dulu; data datang belakangan', async () => {
    await loginAs(BAGAS);
    const order: string[] = [];
    const request = fetchTodos().then(() => order.push('data diterima → loading selesai'));
    order.push('UI tetap jalan (spinner tampil)');
    await request;
    expect(order).toEqual(['UI tetap jalan (spinner tampil)', 'data diterima → loading selesai']);
  });

  it('timer yang sudah dijadwalkan tidak bisa jalan selama JS thread diblokir kode sinkron', async () => {
    let fired = false;
    setTimeout(() => (fired = true), 0);
    blockJsThread(30);
    expect(fired).toBe(false); // the event loop had no chance to run it
    await wait(5);
    expect(fired).toBe(true);
  });
});

describe('03 · Menambahkan todo (POST)', () => {
  it('POST /todos menyimpan tugas baru, lalu muncul paling atas saat daftar diambil lagi', async () => {
    await loginAs(BAGAS);
    const created = await createTodo('  Unggah karya baru  ');
    expect(created).toMatchObject({ title: 'Unggah karya baru', completed: false });

    const todos = await fetchTodos();
    expect(todos[0].id).toBe(created.id);
    expect(todos).toHaveLength(6);
  });

  it('judul kosong atau terlalu panjang ditolak, di aplikasi dan di server', async () => {
    expect(todoTitleError('   ')).toBe('Tulis tugasnya dulu.');
    expect(todoTitleError('a'.repeat(TODO_TITLE_MAX + 1))).toBe(`Maksimal ${TODO_TITLE_MAX} karakter.`);
    expect(todoTitleError('Belajar async/await')).toBeNull();

    await loginAs(BAGAS);
    expect(await thrown(createTodo('   '))).toMatchObject({ kind: 'validation', status: 400, message: 'Judul tugas wajib diisi.' });
    expect(await thrown(createTodo('a'.repeat(TODO_TITLE_MAX + 1)))).toMatchObject({ kind: 'validation', status: 400 });
  });
});

describe('04 · Ubah status tugas (PATCH) dan hapus', () => {
  it('PATCH completed: true tersimpan di server', async () => {
    await loginAs(BAGAS);
    const [first] = await fetchTodos();
    const saved = await setTodoCompleted(first.id, true);
    expect(saved).toMatchObject({ id: first.id, completed: true });
    expect((await fetchTodos()).find((t) => t.id === first.id)?.completed).toBe(true);
  });

  it('tugas milik akun lain tidak bisa diubah atau dihapus (404)', async () => {
    await loginAs(RINA);
    const [rinasTask] = await fetchTodos();
    await loginAs(BAGAS);
    expect(await thrown(setTodoCompleted(rinasTask.id, true))).toMatchObject({ kind: 'not_found', status: 404 });
    expect(await thrown(deleteTodo(rinasTask.id))).toMatchObject({ kind: 'not_found', status: 404 });
  });

  it('isi PATCH yang tidak valid ditolak (400)', async () => {
    await loginAs(BAGAS);
    const [first] = await fetchTodos();
    const error = await thrown(apiOrThrow(`/todos/${first.id}`, { method: 'PATCH', body: { completed: 'ya' } }));
    expect(error).toMatchObject({ kind: 'validation', message: '"completed" harus true atau false.' });
  });

  it('DELETE menghapus tugas; menghapus lagi → 404', async () => {
    await loginAs(BAGAS);
    const [first] = await fetchTodos();
    await deleteTodo(first.id);
    expect((await fetchTodos()).some((t) => t.id === first.id)).toBe(false);
    expect(await thrown(deleteTodo(first.id))).toMatchObject({ status: 404 });
  });

  it('Tandai semua selesai: PATCH paralel dengan Promise.allSettled, satu gagal tidak membatalkan yang lain', async () => {
    await loginAs(BAGAS);
    const ids = (await fetchTodos()).filter((t) => !t.completed).map((t) => t.id);
    const { saved, failed } = await completeAll([...ids, 'tidak-ada']);
    expect(saved.map((t) => t.completed)).toEqual([true, true, true]);
    expect(failed).toBe(1);
    expect((await fetchTodos()).every((t) => t.completed)).toBe(true);
  });

  it('daftar di layar diperbarui tanpa mengubah array lama', () => {
    const list = [
      { id: 'a', completed: false },
      { id: 'b', completed: false },
    ] as Todo[];
    expect(withCompleted(list, 'a', true).map((t) => t.completed)).toEqual([true, false]);
    expect(list[0].completed).toBe(false);
    expect(withSaved(list, [{ ...list[1], completed: true }]).map((t) => t.completed)).toEqual([false, true]);
    expect(todoProgress(withCompleted(list, 'a', true))).toEqual({ done: 1, total: 2, percent: 50 });
  });
});

describe('05 · Error handling (try / catch)', () => {
  it('server tidak bisa dihubungi → error dilempar, ditangkap, dan jadi pesan yang jelas', async () => {
    await loginAs(BAGAS);
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
    let message: string | null = null;
    try {
      await fetchTodos();
    } catch (error) {
      message = toProblem(error).message;
    }
    expect(message).toBe('Tidak dapat terhubung ke server. Periksa koneksi internet kamu.');
  });

  it('HP offline → request tidak dikirim, error "offline"', async () => {
    await loginAs(BAGAS);
    jest.mocked(hasConnection).mockResolvedValueOnce(false);
    const sent = server.requests.length;
    expect(await thrown(fetchTodos())).toMatchObject({ kind: 'offline' });
    expect(server.requests.length).toBe(sent);
  });

  it('error yang bukan dari API tetap punya pesan', () => {
    expect(toProblem(new Error('x'))).toEqual({ kind: 'unknown', message: 'Terjadi kesalahan. Silakan coba lagi.' });
  });
});

describe('06 · Refresh data', () => {
  it('perubahan dari perangkat lain muncul setelah daftar diambil ulang', async () => {
    const token = await loginAs(BAGAS);
    const before = await fetchTodos();
    await server.app.handle({ method: 'POST', path: '/todos', headers: { authorization: `Bearer ${token}` }, body: { title: 'Dari laptop' } });

    const after = await fetchTodos();
    expect(after).toHaveLength(before.length + 1);
    expect(after[0].title).toBe('Dari laptop');
  });
});

describe('Beberapa proses asinkron: serial vs paralel', () => {
  const step = (name: string, log: string[], ms = 20, fail = false): Task<string> => async () => {
    log.push(`${name} mulai`);
    await wait(ms);
    log.push(`${name} selesai`);
    if (fail) throw new Error(`${name} gagal`);
    return name;
  };

  it('berurutan: B baru mulai setelah A selesai', async () => {
    const log: string[] = [];
    expect(await runSerial([step('A', log), step('B', log)])).toEqual(['A', 'B']);
    expect(log).toEqual(['A mulai', 'A selesai', 'B mulai', 'B selesai']);
  });

  it('paralel (Promise.all): A dan B mulai bersamaan', async () => {
    const log: string[] = [];
    expect(await runParallel([step('A', log), step('B', log)])).toEqual(['A', 'B']);
    expect(log.slice(0, 2)).toEqual(['A mulai', 'B mulai']);
  });

  it('Promise.all ditolak begitu satu gagal (A belum selesai); allSettled menunggu semua', async () => {
    const all = await runScenario('all', [step('A', [], 60), step('gagal', [], 5, true)]);
    expect(all).toMatchObject({ settled: 'rejected', outcomes: ['belum selesai', 'gagal'] });

    const settled = await runScenario('settled', [step('A', [], 60), step('gagal', [], 5, true)]);
    expect(settled).toMatchObject({ settled: 'fulfilled', outcomes: ['berhasil', 'gagal'] });
  });

  it('ke server sungguhan: dua request 100 ms → berurutan ±200 ms, paralel ±100 ms', async () => {
    const slow: Task = () => apiOrThrow('/demo/slow?ms=100', { auth: false });
    const serial = await runScenario('serial', [slow, slow]);
    const parallel = await runScenario('parallel', [slow, slow]);
    expect(serial.ms).toBeGreaterThanOrEqual(195);
    expect(parallel.ms).toBeLessThan(serial.ms - 50);
    expect(parallel.outcomes).toEqual(['berhasil', 'berhasil']);
  });
});
