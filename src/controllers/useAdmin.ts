// State for Panel Admin: the totals, every account, and the jobs, loaded together; plus taking down a post
// or a job. Posts come from PostsProvider, so a post removed here disappears from Beranda and Feed too.

import { useCallback, useEffect, useState } from 'react';

import { usePosts } from '@/controllers/PostsProvider';
import type { AdminOverview, AdminUser } from '@/models/admin';
import type { JobPost } from '@/models/jobPost';
import * as admin from '@/services/admin.service';
import type { ApiErrorKind } from '@/services/http';
import { fetchJobPosts } from '@/services/jobPosts.service';

interface AdminData {
  overview: AdminOverview;
  users: AdminUser[];
  jobs: JobPost[];
}

const fetchAll = () => Promise.all([admin.fetchOverview(), admin.fetchUsers(), fetchJobPosts()]);

export function useAdmin() {
  const { refresh: refreshPosts } = usePosts();
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState<{ message: string; kind?: ApiErrorKind } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  /** The post or job being removed right now */
  const [removing, setRemoving] = useState<string | null>(null);

  const apply = useCallback(([overview, users, jobs]: Awaited<ReturnType<typeof fetchAll>>) => {
    const failed = [overview, users, jobs].find((r) => r.error !== null);
    if (failed?.error) {
      setError({ message: failed.error, kind: failed.kind });
    } else if (overview.data && users.data && jobs.data) {
      setData({ overview: overview.data, users: users.data, jobs: jobs.data });
      setError(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAll().then((results) => {
      if (active) apply(results);
    });
    return () => {
      active = false;
    };
  }, [apply]);

  const reload = useCallback(async () => {
    setRefreshing(true);
    apply(await fetchAll());
    setRefreshing(false);
  }, [apply]);

  /** Returns the error message, or null when it is gone everywhere */
  const remove = useCallback(
    async (kind: 'post' | 'job', id: string): Promise<string | null> => {
      setRemoving(id);
      const result = kind === 'post' ? await admin.removePostAsAdmin(id) : await admin.removeJobAsAdmin(id);
      if (result.error === null) {
        apply(await fetchAll());
        if (kind === 'post') await refreshPosts();
      }
      setRemoving(null);
      return result.error;
    },
    [apply, refreshPosts],
  );

  return { data, error, refreshing, removing, reload, remove };
}
