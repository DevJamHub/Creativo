// State for jobs posted by Creativo members (Pasang lowongan): the list on Lowongan ("Di Creativo" and
// "Lowongan saya"), one job on its detail page, and saving the form.
// Both hooks load when their screen comes into focus, so a job that was just posted, edited or closed
// is up to date when you return to the list. Only the newest request ever reaches the screen.

import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import {
  jobPostDraftErrors,
  jobPostInput,
  type JobPost,
  type JobPostDraft,
  type JobPostDraftErrors,
  type JobPostStatus,
} from '@/models/jobPost';
import type { ApiErrorKind } from '@/services/http';
import {
  createJobPost,
  deleteJobPost,
  fetchJobPost,
  fetchJobPosts,
  setJobPostStatus,
  updateJobPost,
  type JobPostQuery,
} from '@/services/jobPosts.service';

export type LoadStatus = 'loading' | 'success' | 'error';

export interface LoadProblem {
  message: string;
  kind?: ApiErrorKind;
}

/**
 * How a request treats what is already on screen:
 *   replace  new filter or nothing shown yet: clear the list and show the loading state
 *   refresh  pull to refresh / "Coba lagi": keep the list, show the spinner, report a failure
 *   silent   returning to the screen: keep the list, no spinner, a failure changes nothing
 */
type LoadMode = 'replace' | 'refresh' | 'silent';

/* ------------------------------------------------------------------ */
/*  The list                                                           */
/* ------------------------------------------------------------------ */

export function useJobPosts({ profession = null, mine = false }: JobPostQuery) {
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<LoadProblem | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef<AbortController | null>(null);
  /** Which query the list on screen belongs to; null until the first answer */
  const shown = useRef<string | null>(null);
  const key = `${mine ? 'mine' : 'all'}:${profession ?? ''}`;

  const load = useCallback(
    (mode: LoadMode) => {
      latest.current?.abort();
      const controller = new AbortController();
      latest.current = controller;
      setRefreshing(mode === 'refresh');
      if (mode === 'replace') {
        setStatus('loading');
        setJobs([]);
        setError(null);
      }

      fetchJobPosts({ profession, mine }, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        setRefreshing(false);
        if (result.error === null) {
          shown.current = key;
          setJobs(result.data);
          setError(null);
          setStatus('success');
        } else if (mode !== 'silent') {
          setError({ message: result.error, kind: result.kind });
          setStatus('error');
        }
      });
      return controller;
    },
    [profession, mine, key],
  );

  // On focus and whenever the filter changes
  useFocusEffect(
    useCallback(() => {
      const controller = load(shown.current === key ? 'silent' : 'replace');
      return () => controller.abort();
    }, [load, key]),
  );

  /** Pull to refresh, the refresh button and "Coba lagi" */
  const reload = useCallback(() => {
    load(shown.current === key ? 'refresh' : 'replace');
  }, [load, key]);

  return { jobs, status, error, refreshing, reload };
}

/* ------------------------------------------------------------------ */
/*  One job                                                            */
/* ------------------------------------------------------------------ */

export function useJobPost(id: string | undefined) {
  const [job, setJob] = useState<JobPost | null>(null);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<LoadProblem | null>(null);
  /** What is being saved right now, so its button can show a spinner */
  const [busy, setBusy] = useState<'status' | 'delete' | null>(null);
  const loaded = useRef(false);

  const load = useCallback(
    (mode: LoadMode) => {
      const controller = new AbortController();
      if (!id) {
        setError({ message: 'Lowongan tidak ditemukan.', kind: 'not_found' });
        setStatus('error');
        return controller;
      }
      if (mode === 'replace') setStatus('loading');
      fetchJobPost(id, controller.signal).then((result) => {
        if (controller.signal.aborted) return;
        if (result.error === null) {
          loaded.current = true;
          setJob(result.data);
          setError(null);
          setStatus('success');
        } else if (mode !== 'silent' || result.kind === 'not_found') {
          // Closed or deleted while you were away: say so instead of showing it as if it were open
          setJob(null);
          setError({ message: result.error, kind: result.kind });
          setStatus('error');
        }
      });
      return controller;
    },
    [id],
  );

  useFocusEffect(
    useCallback(() => {
      const controller = load(loaded.current ? 'silent' : 'replace');
      return () => controller.abort();
    }, [load]),
  );

  const reload = useCallback(() => {
    load('replace');
  }, [load]);

  /** "Tutup lowongan" / "Buka lagi". Returns the error message, or null when it was saved. */
  const changeStatus = useCallback(
    async (next: JobPostStatus): Promise<string | null> => {
      if (!job) return null;
      setBusy('status');
      const result = await setJobPostStatus(job.id, next);
      setBusy(null);
      if (result.error !== null) return result.error;
      setJob(result.data);
      return null;
    },
    [job],
  );

  /** Deletes the job for good. Returns the error message, or null when it is gone. */
  const remove = useCallback(async (): Promise<string | null> => {
    if (!job) return null;
    setBusy('delete');
    const result = await deleteJobPost(job.id);
    setBusy(null);
    return result.error;
  }, [job]);

  return { job, status, error, busy, reload, changeStatus, remove };
}

/* ------------------------------------------------------------------ */
/*  Saving the form                                                    */
/* ------------------------------------------------------------------ */

export type SaveJobPostResult = { job: JobPost } | { errors: JobPostDraftErrors } | { error: string };

/**
 * Checks the form, then posts a new job (no id) or saves the edit (PATCH with every field).
 * Returns the saved job, the fields that need fixing, or the server's message.
 */
export async function saveJobPost(draft: JobPostDraft, id?: string): Promise<SaveJobPostResult> {
  const errors = jobPostDraftErrors(draft);
  if (Object.keys(errors).length > 0) return { errors };
  const input = jobPostInput(draft);
  const result = id ? await updateJobPost(id, input) : await createJobPost(input);
  return result.error === null ? { job: result.data } : { error: result.error };
}
