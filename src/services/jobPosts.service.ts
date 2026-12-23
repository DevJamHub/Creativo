// Jobs posted by Creativo members (Pasang lowongan), on the Creativo API. Every endpoint is protected:
// api() adds the access token. Lists are checked before a screen uses them (Week 14, validated()).
//   GET /jobs?profession=&mine=1 · GET /jobs/:id · POST /jobs · PATCH /jobs/:id · DELETE /jobs/:id

import type { JobPost, JobPostInput, JobPostStatus } from '@/models/jobPost';
import { api, toResult, type Result } from '@/services/api';
import { arrayAt, buildUrl, validated } from '@/services/http';

export interface JobPostQuery {
  /** Only this profession; null or missing for every field */
  profession?: string | null;
  /** Only your own jobs, closed ones included ("Lowongan saya") */
  mine?: boolean;
}

export const jobPostsPath = ({ profession, mine }: JobPostQuery = {}): string =>
  buildUrl('/jobs', { profession: profession ?? undefined, mine: mine ? 1 : undefined });

/** For validated(): the job at data.job, or null when there is none */
const jobAt = (data: { job?: unknown } | null): JobPost | null =>
  data?.job && typeof data.job === 'object' ? (data.job as JobPost) : null;

const jobPath = (id: string) => `/jobs/${encodeURIComponent(id)}`;

export async function fetchJobPosts(query: JobPostQuery = {}, signal?: AbortSignal): Promise<Result<JobPost[]>> {
  return toResult(validated(await api<{ jobs: JobPost[] }>(jobPostsPath(query), { signal }), arrayAt<JobPost>('jobs')));
}

export async function fetchJobPost(id: string, signal?: AbortSignal): Promise<Result<JobPost>> {
  return toResult(validated(await api<{ job: JobPost }>(jobPath(id), { signal }), jobAt));
}

export async function createJobPost(input: JobPostInput): Promise<Result<JobPost>> {
  return toResult(validated(await api<{ job: JobPost }>('/jobs', { method: 'POST', body: input }), jobAt));
}

/** Only the fields that are sent change */
export async function updateJobPost(id: string, changes: Partial<JobPostInput> & { status?: JobPostStatus }): Promise<Result<JobPost>> {
  return toResult(validated(await api<{ job: JobPost }>(jobPath(id), { method: 'PATCH', body: changes }), jobAt));
}

/** "Tutup lowongan" (closed: hidden from everyone else) and "Buka lagi" */
export function setJobPostStatus(id: string, status: JobPostStatus): Promise<Result<JobPost>> {
  return updateJobPost(id, { status });
}

export async function deleteJobPost(id: string): Promise<Result> {
  return toResult(await api(jobPath(id), { method: 'DELETE' }), () => undefined);
}
