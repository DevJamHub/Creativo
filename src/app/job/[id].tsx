// One job posted by a Creativo member. Anyone can read it and apply by message: "Kirim pesan" opens
// the chat with the poster, with a first message ready to edit. The poster sees their own controls
// instead: edit, close / reopen (a closed job is hidden from everyone else) and delete.

import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useAuthContext } from '@/controllers/AuthProvider';
import { useJobPost } from '@/controllers/useJobPosts';
import {
  applyMessage,
  canContactPoster,
  employmentLabel,
  jobPostCompany,
  jobPostPlace,
  jobPostSalary,
  workModeIcon,
} from '@/models/jobPost';
import { getProfession } from '@/models/profession';
import { colors, radius, spacing } from '@/theme';
import { timeAgo } from '@/utils/time';
import { ErrorBanner } from '@/views/auth/ErrorBanner';
import { focusRing } from '@/views/auth/focus';
import { confirmDeleteJob } from '@/views/jobs/confirmDeleteJob';
import { openProfile } from '@/views/profile/openProfile';
import { AppText } from '@/views/ui/AppText';
import { Avatar } from '@/views/ui/Avatar';
import { Button } from '@/views/ui/Button';
import { Chip } from '@/views/ui/Chip';
import { EmptyState } from '@/views/ui/EmptyState';
import { ErrorState } from '@/views/ui/ErrorState';
import { IconButton } from '@/views/ui/IconButton';
import { LoadingState } from '@/views/ui/LoadingState';
import { Screen } from '@/views/ui/Screen';
import { SectionTitle } from '@/views/ui/SectionTitle';

const back = () => (router.canGoBack() ? router.back() : router.replace('/jobs'));

export default function JobPostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthContext();
  const { job, status, error, busy, reload, changeStatus, remove } = useJobPost(id);
  const [actionError, setActionError] = useState<string | null>(null);

  const header = (
    <View style={styles.header}>
      <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
      <AppText variant="h3" color={colors.ink} style={styles.flex} accessibilityRole="header">
        Detail lowongan
      </AppText>
    </View>
  );

  if (!job) {
    return (
      <Screen header={header}>
        {status === 'loading' ? (
          <LoadingState />
        ) : error?.kind === 'not_found' ? (
          <EmptyState
            icon="briefcase-outline"
            title="Lowongan tidak tersedia"
            message="Lowongan ini sudah ditutup atau dihapus oleh pemasangnya."
            actionLabel="Lihat lowongan lain"
            actionIcon="search"
            onAction={() => router.replace('/jobs')}
          />
        ) : (
          <ErrorState kind={error?.kind} message={error?.message} onRetry={reload} />
        )}
      </Screen>
    );
  }

  const mine = job.poster_id === user?.id;
  const closed = job.status === 'closed';
  const company = jobPostCompany(job);
  const salary = jobPostSalary(job);
  const field = getProfession(job.profession);
  const poster = job.poster;
  const posterName = poster?.full_name || 'Anggota Creativo';
  const edited = job.updated_at !== job.created_at && !closed;

  function apply() {
    if (!poster) return;
    router.push({ pathname: '/chat/[id]', params: { id: poster.id, draft: applyMessage(job!) } });
  }

  async function toggleOpen() {
    setActionError(null);
    setActionError(await changeStatus(closed ? 'open' : 'closed'));
  }

  function askDelete() {
    confirmDeleteJob(async () => {
      setActionError(null);
      const problem = await remove();
      if (problem) setActionError(problem);
      else back();
    });
  }

  return (
    <Screen header={header}>
      {closed && (
        <ErrorBanner tone="info" message="Lowongan ini sudah ditutup dan tidak terlihat oleh orang lain. Buka lagi kalau masih mencari." />
      )}

      <View style={styles.titleBlock}>
        <AppText variant="h1" color={colors.ink}>
          {job.title}
        </AppText>
        <AppText variant="body" color={colors.textMuted}>
          {company} · dipasang {timeAgo(job.created_at)}
          {edited ? ' · diperbarui' : ''}
        </AppText>
      </View>

      <View style={styles.tags}>
        <Chip label={employmentLabel(job.employment_type)} size="sm" />
        <Chip label={jobPostPlace(job)} icon={workModeIcon(job.work_mode)} size="sm" color={colors.sky} tint={colors.skySoft} />
        <Chip label={field.label} icon={field.icon} size="sm" color={field.color} tint={field.tint} />
      </View>

      <View style={styles.salary}>
        <Ionicons name="cash-outline" size={18} color={salary ? colors.success : colors.textSubtle} />
        <AppText variant={salary ? 'mono' : 'caption'} color={salary ? colors.success : colors.textSubtle} style={styles.flex}>
          {salary ?? 'Gaji tidak dicantumkan. Tanyakan langsung ke pemasangnya.'}
        </AppText>
      </View>

      <View>
        <SectionTitle title="Deskripsi pekerjaan" icon="document-text-outline" />
        <AppText variant="body" color={colors.text} selectable>
          {job.description}
        </AppText>
      </View>

      <View>
        <SectionTitle title="Dipasang oleh" icon="person-outline" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Profil ${posterName}`}
          accessibilityHint="Buka profil pemasang lowongan"
          disabled={!poster}
          onPress={() => poster && openProfile(poster.id)}
          style={(state) => [styles.poster, state.pressed && styles.pressed, focusRing(state)]}>
          <Avatar uri={poster?.avatar_url} name={posterName} size={44} />
          <View style={styles.flex}>
            <AppText variant="bodyStrong" color={colors.ink} numberOfLines={1}>
              {mine ? `${posterName} (kamu)` : posterName}
            </AppText>
            <AppText variant="caption" color={colors.textMuted} numberOfLines={2}>
              {poster?.headline || (poster?.profession ? getProfession(poster.profession).label : 'Anggota Creativo')}
            </AppText>
          </View>
          {poster && <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />}
        </Pressable>
      </View>

      {canContactPoster(job, user?.id) && (
        <View style={styles.actions}>
          <Button
            label={`Kirim pesan ke ${posterName.split(' ')[0]}`}
            icon="chatbubble-ellipses-outline"
            size="lg"
            fullWidth
            onPress={apply}
            accessibilityHint="Membuka pesan langsung dengan pemasang lowongan"
          />
          <AppText variant="caption" color={colors.textSubtle} align="center">
            Pesan pertamamu sudah disiapkan dan bisa diubah sebelum dikirim. Ceritakan pengalamanmu dan sertakan tautan portofolio.
          </AppText>
        </View>
      )}

      {mine && (
        <View style={styles.actions}>
          <Button
            label="Edit lowongan"
            icon="create-outline"
            variant="secondary"
            fullWidth
            onPress={() => router.push({ pathname: '/post-job', params: { id: job.id } })}
          />
          <Button
            label={closed ? 'Buka lagi' : 'Tutup lowongan'}
            icon={closed ? 'lock-open-outline' : 'lock-closed-outline'}
            variant="outline"
            fullWidth
            loading={busy === 'status'}
            disabled={busy !== null}
            onPress={toggleOpen}
            accessibilityHint={closed ? 'Lowongan terlihat lagi oleh semua orang' : 'Lowongan disembunyikan dari orang lain'}
          />
          <Button
            label="Hapus lowongan"
            icon="trash-outline"
            variant="danger"
            fullWidth
            loading={busy === 'delete'}
            disabled={busy !== null}
            onPress={askDelete}
          />
        </View>
      )}

      <ErrorBanner message={actionError} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  titleBlock: { gap: spacing.xxs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xxs },
  salary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  poster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.75 },
  actions: { gap: spacing.sm },
});
