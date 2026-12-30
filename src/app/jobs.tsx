// Lowongan: job openings from two places, on three tabs.
//   Di Creativo     jobs posted by members (Pasang lowongan, Creativo API); you apply by messaging the poster
//   Remote global   remote openings fetched live from the Himalayas REST API (Week 4), read in the browser
//   Lowongan saya   the jobs you posted, closed ones included
// Request → loading → JSON → cards. A failed request shows a clear message and "Coba lagi";
// a failed refresh keeps the list on screen and says so above it.

import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { FlatList, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthContext } from '@/controllers/AuthProvider';
import { useJobPosts } from '@/controllers/useJobPosts';
import { useJobs } from '@/controllers/useJobs';
import { formatCount, JOB_SOURCE, jobKeyword, type Job } from '@/models/job';
import type { JobPost } from '@/models/jobPost';
import { getProfession, professions, type Profession } from '@/models/profession';
import { colors, CONTENT_MAX_WIDTH, SCREEN_PADDING, spacing } from '@/theme';
import { ErrorBanner } from '@/views/auth/ErrorBanner';
import { focusRing } from '@/views/auth/focus';
import { JobCard } from '@/views/jobs/JobCard';
import { JobPostCard } from '@/views/jobs/JobPostCard';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { Chip } from '@/views/ui/Chip';
import { DataStatus } from '@/views/ui/DataStatus';
import { EmptyState } from '@/views/ui/EmptyState';
import { ErrorState } from '@/views/ui/ErrorState';
import { IconButton } from '@/views/ui/IconButton';
import { LoadingState } from '@/views/ui/LoadingState';
import { SegmentedControl, type Segment } from '@/views/ui/SegmentedControl';

type Source = 'creativo' | 'remote' | 'mine';

const sources: Segment<Source>[] = [
  { value: 'creativo', label: 'Di Creativo' },
  { value: 'remote', label: 'Remote global' },
  { value: 'mine', label: 'Lowongan saya' },
];
const isSource = (value: unknown): value is Source => sources.some((s) => s.value === value);

const ALL = 'all';
// "Profesional Lainnya" has no Himalayas keyword of its own; it is covered by "Semua bidang"
const remoteFields = professions.filter((p) => p.id !== 'other');

const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
const postJob = () => router.push('/post-job');
const openJobPost = (job: JobPost) => router.push({ pathname: '/job/[id]', params: { id: job.id } });
const openJob = (job: Job) => WebBrowser.openBrowserAsync(job.url);
const openSource = () => WebBrowser.openBrowserAsync(JOB_SOURCE.url);

export default function JobsScreen() {
  const insets = useSafeAreaInsets();
  // /jobs?tab=remote opens a tab directly
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const own = useAuthContext().profile?.profession;
  const [source, setSource] = useState<Source>(() => (isSource(tab) ? tab : 'creativo'));
  // Remote jobs start on the user's own field; members' jobs are fewer, so they start on every field
  // (in a browser on every field too: it shows a short list of examples)
  const [remoteField, setRemoteField] = useState(() => (Platform.OS !== 'web' && own && remoteFields.some((p) => p.id === own) ? own : ALL));
  const [memberField, setMemberField] = useState(ALL);

  return (
    <View style={[styles.flex, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
        <AppText variant="h1" color={colors.ink} accessibilityRole="header" style={styles.flex}>
          Lowongan
        </AppText>
        <Button label="Pasang" icon="add" size="sm" onPress={postJob} />
      </View>

      <View style={styles.tabs}>
        <SegmentedControl segments={sources} value={source} onChange={setSource} />
      </View>

      {source === 'remote' ? (
        <RemoteJobs field={remoteField} onField={setRemoteField} />
      ) : (
        // key: each tab keeps its own list and request
        <MemberJobs key={source} mine={source === 'mine'} field={memberField} onField={setMemberField} />
      )}
    </View>
  );
}

/** "Semua bidang" plus one chip per field; tapping the selected field goes back to all */
function FieldChips({ fields, value, onChange }: { fields: Profession[]; value: string; onChange: (id: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.bleed}>
      <Chip label="Semua bidang" size="sm" selected={value === ALL} onPress={() => onChange(ALL)} />
      {fields.map((p) => (
        <Chip
          key={p.id}
          label={p.label}
          icon={p.icon}
          size="sm"
          color={p.color}
          tint={p.tint}
          selected={value === p.id}
          onPress={() => onChange(value === p.id ? ALL : p.id)}
        />
      ))}
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ */
/*  Di Creativo · Lowongan saya                                        */
/* ------------------------------------------------------------------ */

function MemberJobs({ mine, field, onField }: { mine: boolean; field: string; onField: (id: string) => void }) {
  const insets = useSafeAreaInsets();
  const { jobs, status, error, refreshing, reload } = useJobPosts({ profession: mine || field === ALL ? null : field, mine });

  const header = (
    <View style={styles.header}>
      <AppText variant="body" color={colors.textMuted}>
        {mine
          ? 'Lowongan yang kamu pasang. Lowongan yang ditutup tidak terlihat oleh orang lain.'
          : 'Lowongan dari sesama anggota Creativo. Lamar dengan mengirim pesan langsung ke pemasangnya.'}
      </AppText>

      {!mine && <FieldChips fields={professions} value={field} onChange={onField} />}

      <View style={styles.row}>
        <DataStatus status={refreshing ? 'loading' : status} />
        <View style={styles.flex} />
        {status === 'success' && (
          <AppText variant="mono" color={colors.textSubtle} numberOfLines={1} style={styles.count}>
            {jobs.length} lowongan
          </AppText>
        )}
        <IconButton icon="refresh" accessibilityLabel="Muat ulang lowongan" size={36} onPress={reload} />
      </View>

      {/* A refresh failed but the earlier list is still here */}
      {status === 'error' && jobs.length > 0 && <ErrorBanner message={`Gagal memperbarui data. ${error?.message ?? ''}`} />}
    </View>
  );

  const empty =
    status === 'loading' ? (
      <LoadingState />
    ) : status === 'error' ? (
      <ErrorState kind={error?.kind} message={error?.message} onRetry={reload} />
    ) : mine ? (
      <EmptyState
        icon="briefcase-outline"
        title="Kamu belum memasang lowongan"
        message="Butuh desainer, fotografer, atau developer? Pasang lowongan, lalu pelamar menghubungimu lewat pesan."
        actionLabel="Pasang lowongan"
        onAction={postJob}
      />
    ) : (
      <EmptyState
        icon="briefcase-outline"
        title="Belum ada lowongan"
        message={field === ALL ? 'Jadilah yang pertama memasang lowongan di Creativo.' : 'Coba bidang lain, atau pasang lowongan sendiri.'}
        actionLabel="Pasang lowongan"
        onAction={postJob}
      />
    );

  return (
    <FlatList
      data={jobs}
      keyExtractor={(job) => job.id}
      renderItem={({ item }) => <JobPostCard job={item} onPress={openJobPost} />}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.primary} />}
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xxl }]}
      keyboardShouldPersistTaps="handled"
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Remote global (Week 4 · Himalayas Jobs API)                        */
/* ------------------------------------------------------------------ */

function RemoteJobs({ field, onField }: { field: string; onField: (id: string) => void }) {
  const insets = useSafeAreaInsets();
  const [indonesiaOnly, setIndonesiaOnly] = useState(true);
  const { status, jobs, total, sample, error, refreshing, reload } = useJobs({ keyword: jobKeyword(field), indonesiaOnly });

  const fieldLabel = field === ALL ? 'semua bidang' : getProfession(field).label;

  const header = (
    <View style={styles.header}>
      <AppText variant="body" color={colors.textMuted}>
        Lowongan remote untuk <AppText variant="bodyStrong">{fieldLabel}</AppText>
        {sample ? '.' : `, diambil langsung dari API ${JOB_SOURCE.name}.`}
      </AppText>
      {sample && (
        <ErrorBanner
          tone="info"
          message={`Versi web menampilkan contoh lowongan. Lowongan langsung dari ${JOB_SOURCE.name} ada di aplikasi Android, karena API-nya menolak permintaan dari browser.`}
        />
      )}

      <FieldChips fields={remoteFields} value={field} onChange={onField} />

      <View style={[styles.row, sample && styles.hidden]}>
        <Chip
          label="Bisa dari Indonesia"
          icon="location-outline"
          size="sm"
          color={colors.success}
          tint={colors.successSoft}
          selected={indonesiaOnly}
          onPress={() => setIndonesiaOnly((v) => !v)}
        />
      </View>

      <View style={styles.row}>
        <DataStatus status={refreshing ? 'loading' : status} />
        <View style={styles.flex} />
        {status === 'success' && (
          <AppText variant="mono" color={colors.textSubtle} numberOfLines={1} style={styles.count}>
            {jobs.length} dari {formatCount(total)}
          </AppText>
        )}
        <IconButton icon="refresh" accessibilityLabel="Muat ulang lowongan" size={36} onPress={reload} />
      </View>

      {/* A refresh failed but the earlier list is still here */}
      {status === 'error' && jobs.length > 0 && <ErrorBanner message={`Gagal memperbarui data. ${error?.message ?? ''}`} />}
    </View>
  );

  const empty =
    status === 'loading' ? (
      <LoadingState />
    ) : status === 'error' ? (
      <ErrorState kind={error?.kind} message={error?.message} onRetry={reload} />
    ) : (
      <EmptyState
        icon="briefcase-outline"
        title="Belum ada lowongan"
        message={indonesiaOnly ? 'Coba bidang lain, atau matikan filter "Bisa dari Indonesia".' : 'Coba bidang lain.'}
      />
    );

  const footer =
    jobs.length > 0 ? (
      <Pressable accessibilityRole="link" onPress={openSource} style={(state) => [styles.source, focusRing(state)]}>
        <AppText variant="caption" color={colors.textSubtle} align="center">
          {sample ? 'Cari lowongan sungguhan di ' : 'Data lowongan dari '}
          <AppText variant="caption" color={colors.primary}>{JOB_SOURCE.name}</AppText>.{sample ? '' : ' Lamar langsung di halaman lowongannya.'}
        </AppText>
      </Pressable>
    ) : undefined;

  return (
    <FlatList
      data={jobs}
      keyExtractor={(job) => job.id}
      renderItem={({ item }) => <JobCard job={item} onPress={openJob} />}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ListFooterComponent={footer}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.primary} />}
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xxl }]}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: spacing.xs,
  },
  tabs: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', paddingHorizontal: SCREEN_PADDING, paddingBottom: spacing.sm },
  list: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', paddingHorizontal: SCREEN_PADDING, gap: spacing.sm },
  header: { gap: spacing.sm, paddingBottom: spacing.xs },
  // Horizontal rows run edge to edge while their first item lines up with the page padding
  bleed: { marginHorizontal: -SCREEN_PADDING },
  chips: { gap: spacing.xs, paddingHorizontal: SCREEN_PADDING },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hidden: { display: 'none' },
  count: { flexShrink: 1 },
  source: { paddingVertical: spacing.md },
});
