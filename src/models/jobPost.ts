// Job openings posted by Creativo members (Pasang lowongan), as the Creativo API sends them
// (GET / POST / PATCH /jobs). Unlike models/job.ts (remote jobs from Himalayas, read in the browser),
// these are answered inside the app: "Kirim pesan" opens a chat with the person who posted the job.
// Everything here is pure, so the form rules are tested without a screen (src/__tests__/jobPosts.test.ts).

import type { IconName } from '@/models/icon';
import { compact, formatCount } from '@/models/job';
import type { PublicProfile } from '@/models/profile';

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'freelance' | 'internship';
export type WorkMode = 'remote' | 'hybrid' | 'onsite';
export type SalaryPeriod = 'month' | 'project';
export type JobPostStatus = 'open' | 'closed';

export interface JobPost {
  id: string;
  poster_id: string;
  title: string;
  /** Studio or company; null when someone hires for themselves */
  company: string | null;
  /** A profession id from models/profession, e.g. "uiux" */
  profession: string;
  employment_type: EmploymentType;
  work_mode: WorkMode;
  /** City; required unless the job is remote */
  location: string | null;
  /** Rupiah; both null when the salary isn't shared */
  salary_min: number | null;
  salary_max: number | null;
  salary_period: SalaryPeriod | null;
  description: string;
  status: JobPostStatus;
  created_at: string;
  updated_at: string;
  /** Who posted it. Null when that account no longer exists. */
  poster: PublicProfile | null;
}

/** What the app sends to POST /jobs (and, in part, PATCH /jobs/:id) */
export type JobPostInput = Pick<
  JobPost,
  | 'title'
  | 'company'
  | 'profession'
  | 'employment_type'
  | 'work_mode'
  | 'location'
  | 'salary_min'
  | 'salary_max'
  | 'salary_period'
  | 'description'
>;

/** Same limits as the server (server/core.js, "Jobs") */
export const JOB_POST_LIMITS = {
  titleMax: 100,
  companyMax: 80,
  locationMax: 60,
  descriptionMin: 30,
  descriptionMax: 3000,
  salaryMax: 10_000_000_000,
  openPerUser: 10,
} as const;

export const employmentTypes: { id: EmploymentType; label: string }[] = [
  { id: 'full_time', label: 'Penuh waktu' },
  { id: 'part_time', label: 'Paruh waktu' },
  { id: 'contract', label: 'Kontrak' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'internship', label: 'Magang' },
];

export const workModes: { id: WorkMode; label: string; icon: IconName }[] = [
  { id: 'remote', label: 'Remote', icon: 'globe-outline' },
  { id: 'hybrid', label: 'Hybrid', icon: 'swap-horizontal-outline' },
  { id: 'onsite', label: 'Di lokasi', icon: 'business-outline' },
];

export const salaryPeriods: { id: SalaryPeriod; label: string }[] = [
  { id: 'month', label: 'Per bulan' },
  { id: 'project', label: 'Per proyek' },
];

export const employmentLabel = (id: EmploymentType) => employmentTypes.find((t) => t.id === id)?.label ?? 'Lainnya';
export const workModeLabel = (id: WorkMode) => workModes.find((m) => m.id === id)?.label ?? 'Remote';
export const workModeIcon = (id: WorkMode): IconName => workModes.find((m) => m.id === id)?.icon ?? 'globe-outline';

/* ------------------------------------------------------------------ */
/*  Showing a job                                                      */
/* ------------------------------------------------------------------ */

/** The company, or the poster's name when they hire for themselves */
export const jobPostCompany = (job: JobPost): string => job.company || job.poster?.full_name || 'Anggota Creativo';

/** "Remote", "Hybrid · Bandung", "Malang" */
export function jobPostPlace(job: Pick<JobPost, 'work_mode' | 'location'>): string {
  if (job.work_mode === 'onsite') return job.location || 'Di lokasi';
  return job.location ? `${workModeLabel(job.work_mode)} · ${job.location}` : workModeLabel(job.work_mode);
}

/** "Rp 4,5 jt–6 jt / bulan", "Mulai Rp 400 rb / proyek", "Hingga Rp 6 jt / bulan"; null when not shared */
export function jobPostSalary(job: Pick<JobPost, 'salary_min' | 'salary_max' | 'salary_period'>): string | null {
  const { salary_min: min, salary_max: max } = job;
  if (min === null && max === null) return null;
  const per = job.salary_period === 'project' ? 'proyek' : 'bulan';
  if (min !== null && max !== null) return `Rp ${min === max ? compact(min) : `${compact(min)}–${compact(max)}`} / ${per}`;
  return min !== null ? `Mulai Rp ${compact(min)} / ${per}` : `Hingga Rp ${compact(max as number)} / ${per}`;
}

/** A job someone else posted and is still open: they can be messaged about it */
export const canContactPoster = (job: JobPost, userId: string | null | undefined): boolean =>
  job.status === 'open' && !!job.poster && job.poster.id !== userId;

/** The first message of an application, ready to edit in the chat composer */
export function applyMessage(job: JobPost): string {
  const name = job.poster?.full_name?.split(' ')[0];
  return `Halo${name ? ` ${name}` : ''}, saya tertarik dengan lowongan "${job.title}" yang kamu pasang di Creativo. Boleh saya kirim portofolio saya?`;
}

/* ------------------------------------------------------------------ */
/*  The Pasang lowongan form                                           */
/* ------------------------------------------------------------------ */

/** What the form holds while it is being filled in: text exactly as typed */
export interface JobPostDraft {
  title: string;
  company: string;
  profession: string | null;
  employment_type: EmploymentType | null;
  work_mode: WorkMode | null;
  location: string;
  /** "4.500.000" */
  salary_min: string;
  salary_max: string;
  salary_period: SalaryPeriod;
  description: string;
}

export type JobPostDraftErrors = Partial<Record<keyof JobPostDraft, string>>;

/** A new, empty form. The field starts at the poster's own profession. */
export const emptyJobPostDraft = (profession: string | null = null): JobPostDraft => ({
  title: '',
  company: '',
  profession,
  employment_type: null,
  work_mode: null,
  location: '',
  salary_min: '',
  salary_max: '',
  salary_period: 'month',
  description: '',
});

/** The form filled with a job that is being edited */
export const jobPostDraftFrom = (job: JobPost): JobPostDraft => ({
  title: job.title,
  company: job.company ?? '',
  profession: job.profession,
  employment_type: job.employment_type,
  work_mode: job.work_mode,
  location: job.location ?? '',
  salary_min: job.salary_min === null ? '' : formatCount(job.salary_min),
  salary_max: job.salary_max === null ? '' : formatCount(job.salary_max),
  salary_period: job.salary_period ?? 'month',
  description: job.description,
});

/** "4.500.000" or "Rp 4500000" → 4500000, "" → null, anything else → NaN */
export function parseRupiah(text: string): number | null {
  const digits = text.replace(/^\s*rp\.?/i, '').replace(/[\s.]/g, '');
  if (!digits) return null;
  return /^\d+$/.test(digits) ? Number(digits) : Number.NaN;
}

/** What the salary field shows while typing: digits only, grouped in thousands ("4500000" → "4.500.000") */
export function rupiahInput(text: string): string {
  const digits = text.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 11);
  return digits ? formatCount(Number(digits)) : '';
}

/** Checked in the app before the request is sent; the server checks the same rules again */
export function jobPostDraftErrors(draft: JobPostDraft): JobPostDraftErrors {
  const L = JOB_POST_LIMITS;
  const errors: JobPostDraftErrors = {};
  const title = draft.title.trim();
  const description = draft.description.trim();
  const min = parseRupiah(draft.salary_min);
  const max = parseRupiah(draft.salary_max);
  const validAmount = (n: number | null) => n === null || (Number.isInteger(n) && n > 0 && n <= L.salaryMax);

  if (!title) errors.title = 'Tulis judul posisinya.';
  else if (title.length > L.titleMax) errors.title = `Maksimal ${L.titleMax} karakter.`;
  if (draft.company.trim().length > L.companyMax) errors.company = `Maksimal ${L.companyMax} karakter.`;
  if (!draft.profession) errors.profession = 'Pilih bidangnya.';
  if (!draft.employment_type) errors.employment_type = 'Pilih jenis pekerjaannya.';
  if (!draft.work_mode) errors.work_mode = 'Pilih cara kerjanya.';
  if (draft.work_mode && draft.work_mode !== 'remote' && !draft.location.trim()) errors.location = 'Tulis kota tempat bekerja.';
  else if (draft.location.trim().length > L.locationMax) errors.location = `Maksimal ${L.locationMax} karakter.`;
  if (!validAmount(min)) errors.salary_min = 'Isi dengan angka rupiah.';
  if (!validAmount(max)) errors.salary_max = 'Isi dengan angka rupiah.';
  else if (min !== null && max !== null && min > max) errors.salary_max = 'Tidak boleh lebih kecil dari gaji minimum.';
  if (description.length < L.descriptionMin) {
    errors.description = `Minimal ${L.descriptionMin} karakter, supaya pelamar tahu pekerjaannya.`;
  } else if (description.length > L.descriptionMax) errors.description = `Maksimal ${L.descriptionMax} karakter.`;
  return errors;
}

/** The request body for a draft that passed jobPostDraftErrors() */
export function jobPostInput(draft: JobPostDraft): JobPostInput {
  const min = parseRupiah(draft.salary_min);
  const max = parseRupiah(draft.salary_max);
  const hasSalary = min !== null || max !== null;
  return {
    title: draft.title.trim(),
    company: draft.company.trim() || null,
    profession: draft.profession ?? 'other',
    employment_type: draft.employment_type ?? 'freelance',
    work_mode: draft.work_mode ?? 'remote',
    location: draft.location.trim() || null,
    salary_min: min,
    salary_max: max,
    salary_period: hasSalary ? draft.salary_period : null,
    description: draft.description.trim(),
  };
}
