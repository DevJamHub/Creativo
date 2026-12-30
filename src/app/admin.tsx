// Panel Admin: moderation for accounts with the role "admin" (GET /admin/…, server/core.js).
//   Ringkasan   how many members, karya, interactions and open jobs, and members per field
//   Pengguna    every account with its role, karya, jobs and followers; search by name or email
//   Karya       every post, newest first: open it, or take it down
//   Lowongan    every open job: open it, or take it down
// An admin lands here after logging in, and can go on to the app itself with "Buka aplikasi".

import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthContext } from '@/controllers/AuthProvider';
import { usePosts } from '@/controllers/PostsProvider';
import { useAdmin } from '@/controllers/useAdmin';
import { searchUsers, type AdminUser } from '@/models/admin';
import type { JobPost } from '@/models/jobPost';
import type { Post } from '@/models/post';
import { getProfession } from '@/models/profession';
import { colors, CONTENT_MAX_WIDTH, radius, SCREEN_PADDING, spacing } from '@/theme';
import { timeAgo } from '@/utils/time';
import { AdminOverviewCards } from '@/views/admin/AdminOverviewCards';
import { confirmTakeDown } from '@/views/admin/confirmTakeDown';
import { ModerationRow } from '@/views/admin/ModerationRow';
import { confirmSignOut } from '@/views/auth/confirmSignOut';
import { openProfile } from '@/views/profile/openProfile';
import { AppText } from '@/views/ui/AppText';
import { Avatar } from '@/views/ui/Avatar';
import { Button } from '@/views/ui/Button';
import { EmptyState } from '@/views/ui/EmptyState';
import { ErrorState } from '@/views/ui/ErrorState';
import { IconButton } from '@/views/ui/IconButton';
import { LoadingState } from '@/views/ui/LoadingState';
import { SearchBar } from '@/views/ui/SearchBar';
import { SegmentedControl } from '@/views/ui/SegmentedControl';
import { Toast, useToast } from '@/views/ui/Toast';

type Tab = 'overview' | 'users' | 'posts' | 'jobs';

type Row =
  | { kind: 'user'; id: string; user: AdminUser }
  | { kind: 'post'; id: string; post: Post }
  | { kind: 'job'; id: string; job: JobPost };

const openApp = () => router.navigate('/home');

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const { profile, signOut } = useAuthContext();
  const { posts, profiles } = usePosts();
  const { data, error, refreshing, removing, reload, remove } = useAdmin();
  const [tab, setTab] = useState<Tab>('overview');
  const [query, setQuery] = useState('');
  const toast = useToast();

  const rows = useMemo((): Row[] => {
    if (!data) return [];
    if (tab === 'users') return searchUsers(data.users, query).map((user) => ({ kind: 'user', id: user.id, user }));
    if (tab === 'posts') return posts.map((post) => ({ kind: 'post', id: post.id, post }));
    if (tab === 'jobs') return data.jobs.map((job) => ({ kind: 'job', id: job.id, job }));
    return [];
  }, [data, tab, query, posts]);

  async function takeDown(kind: 'post' | 'job', id: string) {
    const problem = await remove(kind, id);
    toast.show(problem ?? (kind === 'post' ? 'Karya dihapus.' : 'Lowongan dihapus.'));
  }

  function renderRow({ item }: { item: Row }) {
    if (item.kind === 'user') return <UserRow user={item.user} />;
    if (item.kind === 'post') {
      const { post } = item;
      const owner = profiles[post.author_id]?.full_name ?? 'Pengguna Creativo';
      return (
        <ModerationRow
          title={post.caption || 'Tanpa caption'}
          subtitle={`${owner} · ${post.like_count} suka · ${timeAgo(post.created_at)}`}
          photo={post.image_paths[0]}
          removing={removing === post.id}
          removeLabel={`Hapus karya ${owner}`}
          onOpen={() => router.push({ pathname: '/post/[id]', params: { id: post.id } })}
          onRemove={() => confirmTakeDown('karya', owner, () => takeDown('post', post.id))}
        />
      );
    }
    const { job } = item;
    const owner = job.poster?.full_name ?? 'Pengguna Creativo';
    const field = getProfession(job.profession);
    return (
      <ModerationRow
        title={job.title}
        subtitle={`${job.company ?? owner} · ${timeAgo(job.created_at)}`}
        leading={
          <View style={[styles.jobIcon, { backgroundColor: field.tint }]}>
            <Ionicons name={field.icon} size={22} color={field.color} />
          </View>
        }
        removing={removing === job.id}
        removeLabel={`Hapus lowongan ${job.title}`}
        onOpen={() => router.push({ pathname: '/job/[id]', params: { id: job.id } })}
        onRemove={() => confirmTakeDown('lowongan', owner, () => takeDown('job', job.id))}
      />
    );
  }

  const header = (
    <View style={styles.header}>
      <SegmentedControl<Tab>
        segments={[
          { value: 'overview', label: 'Ringkasan' },
          { value: 'users', label: 'Pengguna' },
          { value: 'posts', label: 'Karya' },
          { value: 'jobs', label: 'Lowongan' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'overview' && data ? <AdminOverviewCards overview={data.overview} /> : null}
      {tab === 'users' && <SearchBar value={query} onChangeText={setQuery} placeholder="Cari nama, username, atau email…" />}
      {tab !== 'overview' && data ? (
        <AppText variant="mono" color={colors.textSubtle}>
          {rows.length} {tab === 'users' ? 'akun' : tab === 'posts' ? 'karya & post' : 'lowongan aktif'}
        </AppText>
      ) : null}
    </View>
  );

  const empty = !data ? (
    error ? (
      <ErrorState kind={error.kind} message={error.message} onRetry={reload} retrying={refreshing} />
    ) : (
      <LoadingState label="Memuat panel admin…" />
    )
  ) : tab === 'overview' ? undefined : (
    <EmptyState
      icon="search-outline"
      title={tab === 'users' ? 'Akun tidak ditemukan' : 'Belum ada data'}
      message={tab === 'users' ? 'Coba nama atau email lain.' : 'Yang diunggah anggota akan tampil di sini.'}
    />
  );

  return (
    <View style={[styles.flex, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Avatar uri={profile?.avatar_url} name={profile?.full_name ?? 'Admin'} size={44} />
        <View style={styles.flex}>
          <AppText variant="h2" color={colors.ink} accessibilityRole="header">
            Panel Admin
          </AppText>
          <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
            {profile?.email}
          </AppText>
        </View>
        <Button label="Buka aplikasi" size="sm" variant="secondary" onPress={openApp} />
        <IconButton icon="log-out-outline" accessibilityLabel="Keluar" size={40} onPress={() => confirmSignOut(signOut)} />
      </View>

      <FlatList
        data={rows}
        keyExtractor={(row) => row.id}
        renderItem={renderRow}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.primary} />}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xxl }]}
        keyboardShouldPersistTaps="handled"
      />
      <Toast message={toast.message} />
    </View>
  );
}

function UserRow({ user }: { user: AdminUser }) {
  const name = user.full_name || user.username;
  const isAdmin = user.role === 'admin';
  return (
    <View style={styles.user}>
      <Avatar uri={user.avatar_url} name={name} size={44} />
      <View style={styles.flex}>
        <View style={styles.nameRow}>
          <AppText variant="bodyStrong" color={colors.ink} numberOfLines={1} style={styles.shrink}>
            {name}
          </AppText>
          <View style={[styles.role, isAdmin && styles.roleAdmin]}>
            <AppText variant="small" color={isAdmin ? colors.primary : colors.textMuted}>
              {isAdmin ? 'Admin' : 'Anggota'}
            </AppText>
          </View>
        </View>
        <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
          {user.email}
        </AppText>
        <AppText variant="small" color={colors.textSubtle} numberOfLines={1}>
          {isAdmin ? 'Moderator Creativo' : `${user.post_count} karya · ${user.job_count} lowongan · ${user.follower_count} pengikut`}
        </AppText>
      </View>
      {!isAdmin && <IconButton icon="open-outline" accessibilityLabel={`Buka profil ${name}`} size={40} onPress={() => openProfile(user.id)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: spacing.sm,
  },
  list: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', paddingHorizontal: SCREEN_PADDING, gap: spacing.sm },
  header: { gap: spacing.md, paddingTop: spacing.xs, paddingBottom: spacing.xs },
  jobIcon: { width: 56, height: 56, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  user: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  role: { paddingHorizontal: spacing.xs, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
  roleAdmin: { backgroundColor: colors.primarySoft },
});
