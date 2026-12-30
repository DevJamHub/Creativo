// Pasang lowongan (modal): post a job so other members can apply by message. /post-job?id=<job> edits
// one of your own jobs with the same form. The form is checked in the app first (models/jobPost.ts),
// then sent with POST /jobs or PATCH /jobs/:id; the server checks the same rules again.

import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAuthContext } from '@/controllers/AuthProvider';
import { saveJobPost, useJobPost } from '@/controllers/useJobPosts';
import {
  emptyJobPostDraft,
  employmentTypes,
  JOB_POST_LIMITS,
  jobPostDraftFrom,
  rupiahInput,
  salaryPeriods,
  workModes,
  type JobPostDraft,
  type JobPostDraftErrors,
} from '@/models/jobPost';
import { professions } from '@/models/profession';
import { colors, spacing } from '@/theme';
import { AuthInput } from '@/views/auth/AuthInput';
import { ErrorBanner } from '@/views/auth/ErrorBanner';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { Chip } from '@/views/ui/Chip';
import { EmptyState } from '@/views/ui/EmptyState';
import { ErrorState } from '@/views/ui/ErrorState';
import { IconButton } from '@/views/ui/IconButton';
import { LoadingState } from '@/views/ui/LoadingState';
import { Screen } from '@/views/ui/Screen';

const close = () => (router.canGoBack() ? router.back() : router.replace('/jobs'));

export default function PostJobScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const own = useAuthContext().profile?.profession ?? null;
  return id ? <EditJob id={id} /> : <JobForm initial={emptyJobPostDraft(own)} />;
}

function FormHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View style={styles.header}>
      <IconButton icon="close" accessibilityLabel="Batal" size={40} onPress={close} />
      <AppText variant="h3" color={colors.ink} style={styles.title} accessibilityRole="header">
        {title}
      </AppText>
      {action ?? <View style={styles.headerSpace} />}
    </View>
  );
}

/** Editing: load the job first; only its poster gets the form */
function EditJob({ id }: { id: string }) {
  const { user } = useAuthContext();
  const { job, status, error, reload } = useJobPost(id);

  if (job && job.poster_id === user?.id) return <JobForm key={job.id} initial={jobPostDraftFrom(job)} jobId={job.id} />;

  return (
    <Screen header={<FormHeader title="Edit lowongan" />}>
      {status === 'loading' ? (
        <LoadingState />
      ) : job || error?.kind === 'not_found' || error?.kind === 'forbidden' ? (
        <EmptyState
          icon="briefcase-outline"
          title="Lowongan tidak bisa diubah"
          message="Kamu hanya bisa mengubah lowongan yang kamu pasang sendiri, dan lowongan ini mungkin sudah dihapus."
        />
      ) : (
        <ErrorState kind={error?.kind} message={error?.message} onRetry={reload} />
      )}
    </Screen>
  );
}

function Group({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <View style={styles.labelRow}>
        <AppText variant="caption" color={colors.textMuted} style={styles.label}>
          {label}
        </AppText>
        {hint && (
          <AppText variant="mono" color={colors.textSubtle} style={styles.hint}>
            {hint}
          </AppText>
        )}
      </View>
      {children}
      {error && (
        <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
          {error}
        </AppText>
      )}
    </View>
  );
}

function JobForm({ initial, jobId }: { initial: JobPostDraft; jobId?: string }) {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<JobPostDraftErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const editing = !!jobId;
  const remote = draft.work_mode === 'remote';

  function set<K extends keyof JobPostDraft>(key: K, value: JobPostDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    // Changing where the job is also settles the city's message
    setErrors((e) => ({ ...e, [key]: undefined, ...(key === 'work_mode' ? { location: undefined } : {}) }));
  }

  async function submit() {
    if (saving) return;
    setSaving(true);
    setError(null);
    const result = await saveJobPost(draft, jobId);
    setSaving(false);
    if ('errors' in result) {
      setErrors(result.errors);
      setError('Ada isian yang perlu dilengkapi. Periksa bagian yang ditandai merah.');
    } else if ('error' in result) {
      setError(result.error);
    } else if (editing) {
      close();
    } else {
      // The new job's page, where it can be checked, shared by message, or closed later
      router.replace({ pathname: '/job/[id]', params: { id: result.job.id } });
    }
  }

  return (
    <Screen
      header={
        <FormHeader
          title={editing ? 'Edit lowongan' : 'Pasang lowongan'}
          action={<Button label={editing ? 'Simpan' : 'Pasang'} size="sm" loading={saving} onPress={submit} />}
        />
      }>
      <AppText variant="body" color={colors.textMuted}>
        Lowonganmu tampil di <AppText variant="bodyStrong">Lowongan → Di Creativo</AppText>. Pelamar menghubungimu lewat pesan langsung,
        jadi kamu bisa melihat profil dan karya mereka sebelum membalas.
      </AppText>

      <AuthInput
        label="Judul posisi"
        placeholder="Contoh: Desainer Grafis Junior"
        value={draft.title}
        onChangeText={(t) => set('title', t)}
        maxLength={JOB_POST_LIMITS.titleMax}
        autoCapitalize="sentences"
        error={errors.title}
      />

      <AuthInput
        label="Perusahaan atau studio (opsional)"
        placeholder="Kosongkan kalau merekrut atas nama sendiri"
        value={draft.company}
        onChangeText={(t) => set('company', t)}
        maxLength={JOB_POST_LIMITS.companyMax}
        autoCapitalize="words"
        error={errors.company}
      />

      <Group label="Bidang" error={errors.profession}>
        <View style={styles.chips}>
          {professions.map((p) => (
            <Chip
              key={p.id}
              label={p.label}
              icon={p.icon}
              size="sm"
              color={p.color}
              tint={p.tint}
              selected={draft.profession === p.id}
              onPress={() => set('profession', p.id)}
            />
          ))}
        </View>
      </Group>

      <Group label="Jenis pekerjaan" error={errors.employment_type}>
        <View style={styles.chips}>
          {employmentTypes.map((t) => (
            <Chip key={t.id} label={t.label} size="sm" selected={draft.employment_type === t.id} onPress={() => set('employment_type', t.id)} />
          ))}
        </View>
      </Group>

      <Group label="Cara kerja" error={errors.work_mode}>
        <View style={styles.chips}>
          {workModes.map((m) => (
            <Chip
              key={m.id}
              label={m.label}
              icon={m.icon}
              size="sm"
              color={colors.sky}
              tint={colors.skySoft}
              selected={draft.work_mode === m.id}
              onPress={() => set('work_mode', m.id)}
            />
          ))}
        </View>
      </Group>

      <AuthInput
        label={remote ? 'Kota atau zona waktu (opsional)' : 'Kota'}
        placeholder={remote ? 'Contoh: zona WIB' : 'Contoh: Malang'}
        icon="location-outline"
        value={draft.location}
        onChangeText={(t) => set('location', t)}
        maxLength={JOB_POST_LIMITS.locationMax}
        autoCapitalize="words"
        error={errors.location}
      />

      <Group label="Gaji (opsional)" hint="Rupiah">
        <View style={styles.salaryRow}>
          <View style={styles.flex}>
            <AuthInput
              label="Minimum"
              placeholder="4.500.000"
              keyboardType="number-pad"
              value={draft.salary_min}
              onChangeText={(t) => set('salary_min', rupiahInput(t))}
              error={errors.salary_min}
            />
          </View>
          <View style={styles.flex}>
            <AuthInput
              label="Maksimum"
              placeholder="6.000.000"
              keyboardType="number-pad"
              value={draft.salary_max}
              onChangeText={(t) => set('salary_max', rupiahInput(t))}
              error={errors.salary_max}
            />
          </View>
        </View>
        <View style={styles.chips}>
          {salaryPeriods.map((p) => (
            <Chip key={p.id} label={p.label} size="sm" selected={draft.salary_period === p.id} onPress={() => set('salary_period', p.id)} />
          ))}
        </View>
        <AppText variant="caption" color={colors.textSubtle}>
          Boleh dikosongkan, atau isi salah satu saja kalau kisarannya belum pasti.
        </AppText>
      </Group>

      <View>
        <AuthInput
          label="Deskripsi pekerjaan"
          placeholder="Apa yang dikerjakan, kemampuan yang dicari, durasi, dan apa yang perlu dikirim pelamar (misalnya portofolio)."
          value={draft.description}
          onChangeText={(t) => set('description', t)}
          maxLength={JOB_POST_LIMITS.descriptionMax}
          multiline
          autoCapitalize="sentences"
          style={styles.description}
          error={errors.description}
        />
        <AppText variant="mono" color={colors.textSubtle} align="right" style={styles.counter}>
          {draft.description.trim().length}/{JOB_POST_LIMITS.descriptionMax}
        </AppText>
      </View>

      <ErrorBanner message={error} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1, textAlign: 'center' },
  // Keeps the title centred when there is no button on the right
  headerSpace: { width: 40 },
  group: { gap: spacing.xs },
  labelRow: { flexDirection: 'row', alignItems: 'center' },
  label: { flex: 1, fontWeight: '600' },
  hint: { fontSize: 11, lineHeight: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  salaryRow: { flexDirection: 'row', gap: spacing.sm },
  description: { minHeight: 160, textAlignVertical: 'top' },
  counter: { marginTop: spacing.xxs },
});
