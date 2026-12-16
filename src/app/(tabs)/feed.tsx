// Feed: work professionals share, newest first, Instagram-style. Pull down to refresh.
// "Untukmu" shows everyone, "Diikuti" the people you follow, "Bidangku" people in your profession.
// The chosen tab is remembered in local storage, so the feed reopens where you left it.
//
// Week 13 · Task 02 (optimize rendering): liking one post used to re-render every card. Now
//   - PostCard is wrapped in React.memo (src/views/feed/PostCard.tsx), so a card renders only when
//     its own props change;
//   - renderItem and the card callbacks are created once with useCallback, so their props stay equal;
//   - the FlatList renders a few cards at a time (initialNumToRender, windowSize) instead of all.
// With the switch on the Performa & Memori screen turned off, the old version runs again, so the
// same feed can be measured before and after (<Profiler id="Feed"> counts the renders).

import { router } from 'expo-router';
import { Profiler, useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthContext } from '@/controllers/AuthProvider';
import { usePosts } from '@/controllers/PostsProvider';
import { useSocial } from '@/controllers/SocialProvider';
import { useRenderOptimization } from '@/controllers/usePerfMonitor';
import type { Post } from '@/models/post';
import { getProfession } from '@/models/profession';
import { onRender } from '@/services/perf.service';
import { localKeys, localStore } from '@/services/storage';
import { colors, CONTENT_MAX_WIDTH, SCREEN_PADDING, spacing, TAB_BAR_SPACE } from '@/theme';
import { PostCard, PostCardUnoptimized } from '@/views/feed/PostCard';
import { AppText } from '@/views/ui/AppText';
import { EmptyState } from '@/views/ui/EmptyState';
import { ErrorState } from '@/views/ui/ErrorState';
import { LoadingState } from '@/views/ui/LoadingState';
import { IconButton } from '@/views/ui/IconButton';
import { SegmentedControl } from '@/views/ui/SegmentedControl';
import { Toast, useToast } from '@/views/ui/Toast';

type FeedView = 'forYou' | 'following' | 'field';
const feedViews: FeedView[] = ['forYou', 'following', 'field'];

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const { profile, user } = useAuthContext();
  const { posts, profiles, likedIds, state, error, errorKind, refreshing, refresh, remove, toggleLike } = usePosts();
  const profession = getProfession(profile?.profession);
  const { isFollowing } = useSocial();
  const [view, setView] = useState<FeedView>('forYou');
  const toast = useToast();
  const { show } = toast;
  const optimized = useRenderOptimization();

  useEffect(() => {
    localStore.get<FeedView>(localKeys.feedView, 'forYou').then((saved) => {
      if (feedViews.includes(saved)) setView(saved);
    });
  }, []);

  function changeView(next: FeedView) {
    setView(next);
    localStore.set(localKeys.feedView, next);
  }

  const visible = useMemo(() => {
    if (view === 'following') return posts.filter((p) => isFollowing(p.author_id));
    if (view === 'field') return posts.filter((p) => profiles[p.author_id]?.profession === profile?.profession);
    return posts;
  }, [view, posts, profiles, profile?.profession, isFollowing]);

  const empty = {
    forYou: {
      title: 'Feed masih sepi',
      message: `Jadilah yang pertama berbagi. Unggah ${profession.showcase.noun} kamu dan akan tampil di sini.`,
    },
    following: {
      title: 'Belum ada postingan dari yang kamu ikuti',
      message: 'Ikuti profesional lain di Beranda atau Teman, dan karya mereka akan muncul di sini.',
    },
    field: {
      title: `Belum ada postingan dari sesama ${profession.label}`,
      message: 'Postingan dari orang-orang di bidangmu akan muncul di sini.',
    },
  }[view];

  const header = (
    <View style={styles.headerBlock}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="h1" color={colors.ink} accessibilityRole="header">
            Feed
          </AppText>
          <AppText variant="mono" color={colors.textMuted}>
            karya yang dibagikan komunitas
          </AppText>
        </View>
        <IconButton icon="add" accessibilityLabel="Unggah karyamu" onPress={() => router.push('/upload')} />
      </View>
      <SegmentedControl<FeedView>
        segments={[
          { value: 'forYou', label: 'Untukmu' },
          { value: 'following', label: 'Diikuti' },
          { value: 'field', label: 'Bidangku' },
        ]}
        value={view}
        onChange={changeView}
      />
    </View>
  );

  // Sesudah: created once (useCallback), so every card gets the same functions on each render
  const onToggleLike = useCallback(
    async (postId: string) => {
      const result = await toggleLike(postId);
      if (result.error) show(result.error);
    },
    [toggleLike, show],
  );
  const onDelete = useCallback(
    async (post: Post) => {
      const result = await remove(post);
      show(result.error ?? 'Postingan dihapus');
    },
    [remove, show],
  );
  const onShareUnavailable = useCallback(() => show('Berbagi belum didukung di perangkat ini'), [show]);

  const renderOptimized: ListRenderItem<Post> = useCallback(
    ({ item }) => (
      <PostCard
        post={item}
        author={profiles[item.author_id]}
        isOwn={item.author_id === user?.id}
        liked={likedIds.has(item.id)}
        onToggleLike={onToggleLike}
        onDelete={onDelete}
        onShareUnavailable={onShareUnavailable}
      />
    ),
    [profiles, user?.id, likedIds, onToggleLike, onDelete, onShareUnavailable],
  );

  // Sebelum: new functions on every render and a card without React.memo, so every card renders again
  const renderUnoptimized: ListRenderItem<Post> = ({ item }) => (
    <PostCardUnoptimized
      post={item}
      author={profiles[item.author_id]}
      isOwn={item.author_id === user?.id}
      liked={likedIds.has(item.id)}
      onToggleLike={async (postId) => {
        const result = await toggleLike(postId);
        if (result.error) show(result.error);
      }}
      onDelete={async (p) => {
        const result = await remove(p);
        show(result.error ?? 'Postingan dihapus');
      }}
      onShareUnavailable={() => show('Berbagi belum didukung di perangkat ini')}
    />
  );

  return (
    <View style={[styles.flex, { paddingTop: insets.top }]}>
      <Profiler id="Feed" onRender={onRender}>
        <FlatList
          data={visible}
          keyExtractor={keyOf}
          renderItem={optimized ? renderOptimized : renderUnoptimized}
          // Cards are almost a screen tall: start with 3 and keep a small window around the screen
          initialNumToRender={optimized ? 3 : undefined}
          maxToRenderPerBatch={optimized ? 3 : undefined}
          windowSize={optimized ? 7 : undefined}
          ListHeaderComponent={header}
          ListEmptyComponent={
            state === 'loading' ? (
              <LoadingState label="Memuat feed…" />
            ) : state === 'error' ? (
              <ErrorState kind={errorKind} message={error} onRetry={refresh} retrying={refreshing} />
            ) : (
              <EmptyState
                icon={profession.showcase.icon}
                color={profession.color}
                title={empty.title}
                message={empty.message}
                actionLabel="Unggah"
                actionIcon="cloud-upload-outline"
                onAction={() => router.push('/upload')}
              />
            )
          }
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
          contentContainerStyle={[styles.list, { paddingBottom: TAB_BAR_SPACE + insets.bottom }]}
          showsVerticalScrollIndicator={false}
        />
      </Profiler>
      <Toast message={toast.message} aboveTabBar />
    </View>
  );
}

const keyOf = (p: Post) => p.id;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: SCREEN_PADDING,
    gap: spacing.lg,
  },
  headerBlock: { gap: spacing.md, paddingTop: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
