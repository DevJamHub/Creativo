/// <reference types="jest" />
// Pasang lowongan: jobs posted by Creativo members, as tests against the real mock API (run inside the
// test, like Week 5–9):
//   GET /jobs      token required, open jobs only, newest first, field filter, "Lowongan saya", no emails
//   POST /jobs     the form is checked in the app and again on the server; at most 10 open jobs
//   PATCH/DELETE   only by the poster; an edit is checked as a whole; closing hides a job from others
//   Melamar        the prepared first message really reaches the poster's inbox
// Plus the pure rules in models/jobPost.ts, and old data files getting the seed's demo jobs.

import { saveJobPost } from '@/controllers/useJobPosts';
import {
  applyMessage,
  canContactPoster,
  emptyJobPostDraft,
  jobPostCompany,
  jobPostDraftErrors,
  jobPostDraftFrom,
  jobPostInput,
  jobPostPlace,
  jobPostSalary,
  parseRupiah,
  rupiahInput,
  type JobPost,
  type JobPostDraft,
  type JobPostInput,
} from '@/models/jobPost';
import type { Result } from '@/services/api';
import * as auth from '@/services/auth.service';
import {
  createJobPost,
  deleteJobPost,
  fetchJobPost,
  fetchJobPosts,
  jobPostsPath,
  setJobPostStatus,
  updateJobPost,
} from '@/services/jobPosts.service';
import { fetchConversations, sendMessage } from '@/services/messages.service';
import { secureKeys, secureStore } from '@/services/storage';

import { createStore } from '../../server/lib/store';
import { createTestServer } from '../../server/testing';

// Node's fs and path, loaded through Jest: the app's TypeScript setup has no Node types
const { readFileSync, writeFileSync } = jest.requireActual<{
  readFileSync(path: string, encoding: 'utf8'): string;
  writeFileSync(path: string, data: string): void;
}>('fs');
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');
declare const __dirname: string; // set by Jest for every test file

const RINA = { email: 'rina@creativo.id', password: 'Creativo123' };
const BAGAS = { email: 'bagas@creativo.id', password: 'Creativo123' };

/** A complete, valid job */
const PHOTO_JOB: JobPostInput = {
  title: 'Fotografer Produk UMKM',
  company: null,
  profession: 'photographer',
  employment_type: 'freelance',
  work_mode: 'onsite',
  location: 'Malang',
  salary_min: 500_000,
  salary_max: 1_000_000,
  salary_period: 'project',
  description: 'Memotret 30 produk makanan untuk katalog dan marketplace, termasuk editing ringan.',
};

const PHOTO_DRAFT: JobPostDraft = {
  ...emptyJobPostDraft('photographer'),
  title: '  Fotografer Produk UMKM ',
  employment_type: 'freelance',
  work_mode: 'onsite',
  location: 'Malang',
  salary_min: '500.000',
  salary_max: '1.000.000',
  salary_period: 'project',
  description: PHOTO_JOB.description,
};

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
  return result.session.profile;
}

/** The data of a request that should have worked */
function ok<T>(result: Result<T>): T {
  if (result.error !== null) throw new Error(`Request gagal: ${result.error}`);
  return result.data;
}

const titles = (jobs: JobPost[]) => jobs.map((j) => j.title);

describe('GET /jobs: lowongan dari anggota Creativo', () => {
  it('tanpa login: 401, tidak ada data', async () => {
    expect(await fetchJobPosts()).toMatchObject({ data: null, kind: 'unauthorized' });
  });

  it('hanya lowongan yang dibuka, terbaru di atas, dengan profil pemasang tanpa email', async () => {
    await loginAs(BAGAS);
    const jobs = ok(await fetchJobPosts());

    expect(jobs).toHaveLength(7); // the seed has 8, one of them closed
    expect(jobs.every((j) => j.status === 'open')).toBe(true);
    expect(titles(jobs)).not.toContain('Ilustrator untuk Onboarding Aplikasi');
    expect(jobs.map((j) => j.created_at)).toEqual(jobs.map((j) => j.created_at).sort().reverse());
    expect(jobs[0]).toMatchObject({ title: 'Desainer Grafis Junior', company: 'Studio Anggraini', poster: { full_name: 'Maya Anggraini' } });
    expect(jobs[0].poster).not.toHaveProperty('email');

    const request = server.requests.at(-1)!;
    expect(request).toMatchObject({ method: 'GET', path: '/jobs' });
    expect(request.authorization).toMatch(/^Bearer /);
  });

  it('filter bidang (?profession=) dan "Lowongan saya" (?mine=1, termasuk yang ditutup)', async () => {
    await loginAs(RINA);
    expect(titles(ok(await fetchJobPosts({ profession: 'uiux' })))).toEqual(['UX Researcher Freelance', 'UI/UX Designer untuk Aplikasi Kasir']);
    expect(ok(await fetchJobPosts({ profession: 'architect' }))).toHaveLength(1);

    const mine = ok(await fetchJobPosts({ mine: true }));
    expect(mine.map((j) => [j.title, j.status])).toEqual([
      ['UX Researcher Freelance', 'open'],
      ['Ilustrator untuk Onboarding Aplikasi', 'closed'],
    ]);
  });

  it('alamat request', () => {
    expect(jobPostsPath()).toBe('/jobs');
    expect(jobPostsPath({ profession: 'uiux' })).toBe('/jobs?profession=uiux');
    expect(jobPostsPath({ profession: null, mine: true })).toBe('/jobs?mine=1');
  });
});

describe('POST /jobs: pasang lowongan', () => {
  it('form yang lengkap tersimpan (201) dan langsung muncul paling atas untuk semua orang', async () => {
    const bagas = await loginAs(BAGAS);
    const result = await saveJobPost(PHOTO_DRAFT);
    if (!('job' in result)) throw new Error('Lowongan seharusnya tersimpan');

    expect(result.job).toMatchObject({ ...PHOTO_JOB, poster_id: bagas.id, status: 'open', poster: { id: bagas.id } });
    expect(server.requests.at(-1)).toMatchObject({ method: 'POST', path: '/jobs' });

    await loginAs(RINA);
    expect(ok(await fetchJobPosts())[0]).toMatchObject({ id: result.job.id, title: 'Fotografer Produk UMKM' });
    expect(ok(await fetchJobPost(result.job.id)).description).toBe(PHOTO_JOB.description);
  });

  it('isian yang kurang dicek di aplikasi dulu, tanpa request ke server', async () => {
    await loginAs(BAGAS);
    const before = server.requests.length;
    const result = await saveJobPost(emptyJobPostDraft());

    expect('errors' in result && Object.keys(result.errors).sort()).toEqual(['description', 'employment_type', 'profession', 'title', 'work_mode']);
    expect(server.requests.length).toBe(before);
  });

  it('server menolak isian yang tidak valid (400) walaupun pemeriksaan di aplikasi dilewati', async () => {
    await loginAs(BAGAS);
    const cases: [Partial<JobPostInput>, string][] = [
      [{ title: '   ' }, 'Judul posisi wajib diisi.'],
      [{ employment_type: 'volunteer' as never }, 'Pilih jenis pekerjaan.'],
      [{ work_mode: 'onsite', location: null }, 'Tulis kota tempat bekerja.'],
      [{ salary_min: 2_000_000, salary_max: 1_000_000 }, 'Gaji minimum tidak boleh lebih besar dari gaji maksimum.'],
      [{ salary_min: 1.5 }, 'Gaji harus berupa angka rupiah, tanpa titik atau koma.'],
      [{ salary_period: null }, 'Pilih gaji per bulan atau per proyek.'],
      [{ description: 'Terlalu singkat.' }, 'Deskripsi minimal 30 karakter, supaya pelamar tahu pekerjaannya.'],
    ];
    for (const [change, message] of cases) {
      expect(await createJobPost({ ...PHOTO_JOB, ...change })).toEqual({ data: null, error: message, kind: 'validation' });
    }
    // Nothing was saved
    expect(ok(await fetchJobPosts({ mine: true }))).toHaveLength(1);
  });

  it('tanpa gaji, "per bulan/proyek" tidak disimpan; remote tidak butuh kota', async () => {
    await loginAs(BAGAS);
    const job = ok(
      await createJobPost({ ...PHOTO_JOB, work_mode: 'remote', location: null, salary_min: null, salary_max: null, salary_period: 'month' }),
    );
    expect(job).toMatchObject({ work_mode: 'remote', location: null, salary_period: null });
  });

  it('maksimal 10 lowongan aktif per akun (409)', async () => {
    await loginAs(BAGAS); // already has 1 open job in the seed
    for (let i = 0; i < 9; i++) ok(await createJobPost({ ...PHOTO_JOB, title: `Lowongan ${i + 2}` }));
    expect(await createJobPost(PHOTO_JOB)).toMatchObject({ data: null, kind: 'conflict' });
  });
});

describe('PATCH / DELETE: hanya pemasangnya', () => {
  async function rinasOpenJob() {
    await loginAs(RINA);
    return ok(await fetchJobPosts({ mine: true })).find((j) => j.status === 'open')!;
  }

  it('pemasang bisa mengubah sebagian; hasilnya dicek sebagai satu lowongan utuh', async () => {
    const job = await rinasOpenJob();
    const edited = ok(await updateJobPost(job.id, { title: 'UX Researcher (8 wawancara)' }));
    expect(edited).toMatchObject({ title: 'UX Researcher (8 wawancara)', location: 'Malang', work_mode: 'hybrid' });
    expect(edited.updated_at >= job.updated_at).toBe(true);

    // A hybrid job can't lose its city
    expect(await updateJobPost(job.id, { location: null })).toMatchObject({ error: 'Tulis kota tempat bekerja.', kind: 'validation' });
  });

  it('akun lain tidak bisa mengubah atau menghapus (403)', async () => {
    const job = await rinasOpenJob();
    await loginAs(BAGAS);
    expect(await updateJobPost(job.id, { title: 'Diambil alih' })).toMatchObject({ data: null, kind: 'forbidden' });
    expect(await setJobPostStatus(job.id, 'closed')).toMatchObject({ data: null, kind: 'forbidden' });
    expect(await deleteJobPost(job.id)).toMatchObject({ data: null, kind: 'forbidden' });
    expect(ok(await fetchJobPost(job.id)).title).toBe('UX Researcher Freelance');
  });

  it('Tutup lowongan: hilang dari daftar dan detail orang lain (404), pemasang tetap melihatnya; Buka lagi', async () => {
    const job = await rinasOpenJob();
    expect(ok(await setJobPostStatus(job.id, 'closed')).status).toBe('closed');
    expect(ok(await fetchJobPost(job.id)).status).toBe('closed');

    await loginAs(BAGAS);
    expect(titles(ok(await fetchJobPosts()))).not.toContain('UX Researcher Freelance');
    expect(await fetchJobPost(job.id)).toMatchObject({ data: null, kind: 'not_found' });

    await loginAs(RINA);
    expect(await updateJobPost(job.id, { status: 'archived' as never })).toMatchObject({ kind: 'validation' });
    ok(await setJobPostStatus(job.id, 'open'));
    await loginAs(BAGAS);
    expect(titles(ok(await fetchJobPosts()))).toContain('UX Researcher Freelance');
  });

  it('DELETE menghapus untuk selamanya; menghapus lagi → 404', async () => {
    const job = await rinasOpenJob();
    expect(await deleteJobPost(job.id)).toEqual({ data: undefined, error: null });
    expect(await deleteJobPost(job.id)).toMatchObject({ kind: 'not_found' });
    expect(ok(await fetchJobPosts({ mine: true })).map((j) => j.status)).toEqual(['closed']);
  });
});

describe('Melamar lewat pesan', () => {
  it('pesan pertama yang disiapkan sampai ke kotak pesan pemasang', async () => {
    const rina = await loginAs(RINA);
    const job = ok(await fetchJobPosts()).find((j) => j.title === 'UI/UX Designer untuk Aplikasi Kasir')!;

    expect(canContactPoster(job, rina.id)).toBe(true);
    expect(applyMessage(job)).toBe(
      'Halo Bagas, saya tertarik dengan lowongan "UI/UX Designer untuk Aplikasi Kasir" yang kamu pasang di Creativo. Boleh saya kirim portofolio saya?',
    );
    ok(await sendMessage(job.poster_id, applyMessage(job)));

    await loginAs(BAGAS);
    const inbox = ok(await fetchConversations());
    expect(inbox.find((c) => c.other_id === rina.id)).toMatchObject({ last_body: applyMessage(job), unread: 1 });
  });

  it('lowongan sendiri, yang ditutup, atau tanpa pemasang tidak bisa dilamar', async () => {
    const rina = await loginAs(RINA);
    const [open, closed] = ok(await fetchJobPosts({ mine: true }));
    expect(canContactPoster(open, rina.id)).toBe(false);
    expect(canContactPoster(closed, 'orang-lain')).toBe(false);
    expect(canContactPoster({ ...open, poster: null }, 'orang-lain')).toBe(false);
  });
});

describe('models/jobPost.ts: aturan form dan label', () => {
  it('nominal rupiah: diketik dengan titik, dikirim sebagai angka', () => {
    expect(parseRupiah('4.500.000')).toBe(4_500_000);
    expect(parseRupiah('Rp 4500000')).toBe(4_500_000);
    expect(parseRupiah('  ')).toBeNull();
    expect(parseRupiah('4,5 jt')).toBeNaN();
    expect(rupiahInput('4500000')).toBe('4.500.000');
    expect(rupiahInput('Rp 04a5')).toBe('45');
    expect(rupiahInput('')).toBe('');
  });

  it('gaji, tempat, dan nama perusahaan seperti yang tampil di kartu', () => {
    const job = { ...PHOTO_JOB, id: 'x', poster_id: 'p', status: 'open', created_at: '', updated_at: '', poster: null } as JobPost;
    expect(jobPostSalary(job)).toBe('Rp 500 rb–1 jt / proyek');
    expect(jobPostSalary({ salary_min: 4_500_000, salary_max: null, salary_period: 'month' })).toBe('Mulai Rp 4,5 jt / bulan');
    expect(jobPostSalary({ salary_min: null, salary_max: 6_000_000, salary_period: 'month' })).toBe('Hingga Rp 6 jt / bulan');
    expect(jobPostSalary({ salary_min: null, salary_max: null, salary_period: null })).toBeNull();
    expect(jobPostPlace(job)).toBe('Malang');
    expect(jobPostPlace({ work_mode: 'hybrid', location: 'Bandung' })).toBe('Hybrid · Bandung');
    expect(jobPostPlace({ work_mode: 'remote', location: null })).toBe('Remote');
    expect(jobPostCompany(job)).toBe('Anggota Creativo');
    expect(jobPostCompany({ ...job, company: 'Studio Anggraini' })).toBe('Studio Anggraini');
  });

  it('pesan per isian, sama dengan aturan server', () => {
    expect(jobPostDraftErrors(PHOTO_DRAFT)).toEqual({});
    expect(jobPostDraftErrors({ ...PHOTO_DRAFT, location: ' ' })).toEqual({ location: 'Tulis kota tempat bekerja.' });
    expect(jobPostDraftErrors({ ...PHOTO_DRAFT, work_mode: 'remote', location: '' })).toEqual({});
    expect(jobPostDraftErrors({ ...PHOTO_DRAFT, salary_min: '2.000.000' })).toEqual({ salary_max: 'Tidak boleh lebih kecil dari gaji minimum.' });
    expect(jobPostDraftErrors({ ...PHOTO_DRAFT, title: 'x'.repeat(101) })).toEqual({ title: 'Maksimal 100 karakter.' });
  });

  it('form edit diisi dari lowongan, lalu dikirim kembali tanpa berubah', () => {
    const job = { ...PHOTO_JOB, id: 'x', poster_id: 'p', status: 'open', created_at: '', updated_at: '', poster: null } as JobPost;
    expect(jobPostDraftFrom(job)).toMatchObject({ salary_min: '500.000', salary_max: '1.000.000', company: '', location: 'Malang' });
    expect(jobPostInput(jobPostDraftFrom(job))).toEqual(PHOTO_JOB);
    expect(jobPostInput(PHOTO_DRAFT)).toEqual(PHOTO_JOB);
  });
});

describe('Data server yang sudah ada', () => {
  const seedDir = join(__dirname, '..', '..', 'server', 'seed');

  it('db.json lama tanpa koleksi jobs langsung mendapat lowongan contoh dari seed, tanpa reset', () => {
    const file = join(server.dataDir, 'db.json');
    const { jobs, ...older } = JSON.parse(readFileSync(file, 'utf8')) as { jobs: unknown[] };
    expect(jobs).toHaveLength(8);
    writeFileSync(file, JSON.stringify(older));

    expect(createStore({ dataDir: server.dataDir, seedDir }).db.jobs).toHaveLength(8);
  });

  it('kalau semua lowongan sudah dihapus (jobs: []), tidak diisi ulang', () => {
    const file = join(server.dataDir, 'db.json');
    writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), jobs: [] }));
    expect(createStore({ dataDir: server.dataDir, seedDir }).db.jobs).toEqual([]);
  });
});
