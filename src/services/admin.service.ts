// Panel Admin on the Creativo API. Every endpoint needs an access token of an admin account (403 otherwise).
//   GET /admin/overview · GET /admin/users · DELETE /admin/posts/:id · DELETE /admin/jobs/:id

import type { AdminOverview, AdminUser } from '@/models/admin';
import { api, toResult, type Result } from '@/services/api';
import { arrayAt, validated } from '@/services/http';

export async function fetchOverview(): Promise<Result<AdminOverview>> {
  const result = await api<AdminOverview>('/admin/overview');
  return toResult(validated(result, (data) => (data?.totals && Array.isArray(data.fields) ? data : null)));
}

export async function fetchUsers(): Promise<Result<AdminUser[]>> {
  return toResult(validated(await api<{ users: AdminUser[] }>('/admin/users'), arrayAt<AdminUser>('users')));
}

/** Takes a post down, with its likes, comments and photos */
export async function removePostAsAdmin(id: string): Promise<Result> {
  return toResult(await api(`/admin/posts/${encodeURIComponent(id)}`, { method: 'DELETE' }), () => undefined);
}

export async function removeJobAsAdmin(id: string): Promise<Result> {
  return toResult(await api(`/admin/jobs/${encodeURIComponent(id)}`, { method: 'DELETE' }), () => undefined);
}
