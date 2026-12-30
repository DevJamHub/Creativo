// Panel Admin: what the API sends to an account with the role "admin" (server/core.js, "Admin").
// Anyone else gets 403 for these endpoints, so hiding the screen is a convenience, not the protection.

import type { IconName } from '@/models/icon';
import { formatCount } from '@/models/job';
import type { PublicProfile, UserRole } from '@/models/profile';

/** GET /admin/overview. Counts leave the admin accounts out. */
export interface AdminOverview {
  totals: {
    members: number;
    open_to_work: number;
    posts: number;
    posts_this_week: number;
    comments: number;
    likes: number;
    open_jobs: number;
    messages: number;
  };
  /** Members per profession id, biggest first */
  fields: { profession: string; count: number }[];
}

/** GET /admin/users: every account, newest first */
export interface AdminUser extends PublicProfile {
  email: string;
  role: UserRole;
  created_at: string;
  post_count: number;
  job_count: number;
  follower_count: number;
}

export interface AdminStat {
  label: string;
  value: string;
  note: string;
  icon: IconName;
}

export function adminStats({ totals }: AdminOverview): AdminStat[] {
  return [
    { label: 'Anggota', value: formatCount(totals.members), note: `${totals.open_to_work} siap direkrut`, icon: 'people-outline' },
    { label: 'Karya & post', value: formatCount(totals.posts), note: `${totals.posts_this_week} minggu ini`, icon: 'images-outline' },
    { label: 'Interaksi', value: formatCount(totals.likes + totals.comments), note: `${totals.likes} suka · ${totals.comments} komentar`, icon: 'heart-outline' },
    { label: 'Lowongan aktif', value: formatCount(totals.open_jobs), note: 'dipasang anggota', icon: 'briefcase-outline' },
  ];
}

/** Accounts whose name, username or email contains the text */
export function searchUsers(users: AdminUser[], query: string): AdminUser[] {
  const q = query.trim().toLowerCase();
  if (!q) return users;
  return users.filter((u) => [u.full_name, u.username, u.email].some((text) => text?.toLowerCase().includes(q)));
}
