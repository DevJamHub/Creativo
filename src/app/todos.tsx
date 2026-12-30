// Daftar Tugas (Week 9 · Todo List Async): the user's own task list on the Creativo API.
// The slide's six required features:
//   01 GET when the screen opens (useEffect)      04 PATCH: tick a task done / not done
//   02 loading indicator (ActivityIndicator)      05 errors: try / catch → message or Alert
//   03 POST: add a task from the form             06 refresh: the reload button, or pull down
// Plus delete, and "Tandai semua selesai" (parallel PATCH requests with Promise.allSettled).

import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, RefreshControl, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTodos } from '@/controllers/useTodos';
import { TODO_TITLE_MAX, todoProgress, type Todo } from '@/models/todo';
import { colors, CONTENT_MAX_WIDTH, radius, SCREEN_PADDING, shadows, spacing, typography } from '@/theme';
import { TodoItem } from '@/views/todos/TodoItem';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { EmptyState } from '@/views/ui/EmptyState';
import { ErrorState } from '@/views/ui/ErrorState';
import { IconButton } from '@/views/ui/IconButton';
import { LoadingState } from '@/views/ui/LoadingState';

const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

/** "Hapus tugas ini?" before the DELETE. On web, the browser's confirm. */
function confirmDelete(todo: Todo, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`Hapus tugas "${todo.title}"?`)) onConfirm();
    return;
  }
  Alert.alert('Hapus tugas?', `"${todo.title}" akan dihapus dari daftar.`, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function TodosScreen() {
  const insets = useSafeAreaInsets();
  const { todos, loading, error, refreshing, adding, completingAll, refresh, add, toggle, remove, completeAll } = useTodos();
  const [title, setTitle] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const progress = todoProgress(todos);
  const pending = progress.total - progress.done;

  async function submit() {
    if (adding) return;
    const problem = await add(title);
    setFormError(problem);
    if (!problem) setTitle('');
  }

  const header = (
    <View style={styles.headerBlock}>
      <AppText variant="body" color={colors.textMuted}>
        Rencana karya dan proyekmu. Data diambil dari Creativo API secara asinkron, jadi layar tetap bisa dipakai selama
        menunggu.
      </AppText>

      {/* 03 · Form: POST /todos */}
      <View>
        <View style={[styles.form, formError && styles.formError]}>
          <TextInput
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (formError) setFormError(null);
            }}
            onSubmitEditing={submit}
            placeholder="Tugas baru…"
            placeholderTextColor={colors.textSubtle}
            maxLength={TODO_TITLE_MAX}
            returnKeyType="done"
            submitBehavior="submit"
            accessibilityLabel="Judul tugas baru"
            style={styles.input}
          />
          <Button label="Tambah" icon="add" size="sm" loading={adding} onPress={submit} accessibilityHint="Menyimpan tugas ke server" />
        </View>
        {formError ? (
          <AppText variant="caption" color={colors.danger} style={styles.formMessage} accessibilityLiveRegion="polite">
            {formError}
          </AppText>
        ) : null}
      </View>

      {progress.total > 0 && (
        <View style={styles.progressRow}>
          <View style={styles.flex}>
            <AppText variant="caption" color={colors.text}>
              {progress.done} dari {progress.total} selesai
            </AppText>
            <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: progress.percent }}>
              <View style={[styles.fill, { width: `${progress.percent}%` }]} />
            </View>
          </View>
          <Button
            label="Tandai semua selesai"
            icon="checkmark-done"
            size="sm"
            variant="secondary"
            loading={completingAll}
            disabled={pending === 0}
            onPress={completeAll}
            accessibilityHint="Mengirim semua perubahan ke server sekaligus"
          />
        </View>
      )}
    </View>
  );

  return (
    <View style={[styles.flex, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
        <AppText variant="h1" color={colors.ink} accessibilityRole="header" style={styles.flex}>
          Daftar Tugas
        </AppText>
        {/* 06 · Refresh */}
        {refreshing ? (
          <ActivityIndicator color={colors.primary} style={styles.reloading} accessibilityLabel="Memuat ulang" />
        ) : (
          <IconButton icon="refresh" accessibilityLabel="Muat ulang daftar tugas" size={40} onPress={refresh} />
        )}
      </View>

      <FlatList
        data={loading || (error && todos.length === 0) ? [] : todos}
        keyExtractor={(todo) => todo.id}
        renderItem={({ item }) => <TodoItem todo={item} onToggle={toggle} onDelete={(todo) => confirmDelete(todo, () => remove(todo))} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          // 02 · loading · 05 · error · or nothing yet
          loading ? (
            <LoadingState label="Memuat tugas…" />
          ) : error ? (
            <ErrorState kind={error.kind === 'unknown' ? null : error.kind} message={error.message} onRetry={refresh} retrying={loading} />
          ) : (
            <EmptyState icon="checkbox-outline" title="Belum ada tugas" message="Tulis tugas pertamamu di kolom di atas, lalu tekan Tambah." />
          )
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
      />
    </View>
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
    paddingVertical: spacing.sm,
  },
  reloading: { width: 40, height: 40 },
  content: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', paddingHorizontal: SCREEN_PADDING, paddingTop: spacing.sm },
  headerBlock: { gap: spacing.md, marginBottom: spacing.md },
  form: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 56,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  formError: { borderColor: colors.danger },
  formMessage: { marginTop: spacing.xxs, marginLeft: spacing.md },
  input: { ...typography.body, flex: 1, minWidth: 0, color: colors.text, paddingVertical: spacing.sm },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  track: { height: 6, marginTop: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.success },
  separator: { height: spacing.xs },
});
