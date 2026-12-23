// Performa & Memori (Week 13 · Sprint 11). The three deliverables, measured on one screen:
//   Task 01  monitor    live JS frame rate, JS heap, React render counts and running timers/listeners;
//                       save a "sebelum" (baseline) and a "sesudah" snapshot and compare them
//   Task 02  rendering  switch the feed's optimizations off/on (React.memo + useCallback + FlatList
//                       window) and count how many cards render when one post is liked
//   Task 03  memory     a widget that leaks its timer/listener without cleanup, and doesn't with it
// CPU and native RAM come from the phone's tools (Expo dev menu → Performance monitor, Android
// Studio Profiler, Xcode Instruments); this screen says where to read them.
// Opened from Pengaturan → Akun → Performa & Memori, or Profil → ☰ → Performa & Memori.

import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useActiveResources, usePerfMonitor, useRenderOptimization } from '@/controllers/usePerfMonitor';
import type { IconName } from '@/models/icon';
import { averageMs, compareSnapshots, TARGET_FPS, type PerfSnapshot } from '@/models/performance';
import { clearSnapshots, getSnapshots, resetRenderStats, saveSnapshot, setOptimized } from '@/services/perf.service';
import { colors, radius, spacing } from '@/theme';
import { LeakDemo } from '@/views/perf/LeakDemo';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { IconButton } from '@/views/ui/IconButton';
import { Screen } from '@/views/ui/Screen';
import { SegmentedControl } from '@/views/ui/SegmentedControl';

const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));

function Metric({
  icon,
  label,
  value,
  note,
  tone = colors.ink,
}: {
  icon: IconName;
  label: string;
  value: string;
  note?: string;
  tone?: string;
}) {
  return (
    <View style={styles.metric} accessible accessibilityLabel={`${label}: ${value}${note ? `, ${note}` : ''}`}>
      <Ionicons name={icon} size={18} color={colors.sky} />
      <View style={styles.flex}>
        <AppText variant="caption" color={colors.textMuted}>
          {label}
        </AppText>
        {note ? (
          <AppText variant="small" color={colors.textSubtle}>
            {note}
          </AppText>
        ) : null}
      </View>
      <AppText variant="h3" color={tone}>
        {value}
      </AppText>
    </View>
  );
}

function Section({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="overline" color={colors.textMuted}>
        {kicker}
      </AppText>
      <View style={styles.card}>
        <AppText variant="h3" color={colors.ink}>
          {title}
        </AppText>
        {children}
      </View>
    </View>
  );
}

function Code({ children }: { children: string }) {
  return (
    <View style={styles.code}>
      <AppText variant="mono" color={colors.text} selectable>
        {children}
      </AppText>
    </View>
  );
}

export default function PerformanceScreen() {
  const { jsFps, heapMb, renders } = usePerfMonitor();
  const optimized = useRenderOptimization();
  const running = useActiveResources().length;
  const [snapshots, setSnapshots] = useState(getSnapshots);

  const card = renders.PostCard;
  const feed = renders.Feed;
  const fpsTone = jsFps >= 55 ? colors.success : jsFps >= 40 ? colors.amber : colors.danger;

  const take = (which: 'before' | 'after') => {
    const snapshot: PerfSnapshot = {
      label: which === 'before' ? 'Sebelum' : 'Sesudah',
      at: Date.now(),
      optimized,
      jsFps,
      heapMb,
      cardRenders: card?.count ?? 0,
      cardAvgMs: averageMs(card),
      activeResources: running,
    };
    saveSnapshot(which, snapshot);
    setSnapshots(getSnapshots());
  };
  const rows = snapshots.before && snapshots.after ? compareSnapshots(snapshots.before, snapshots.after) : null;

  return (
    <Screen
      header={
        <View style={styles.topBar}>
          <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
          <AppText variant="h1" color={colors.ink} accessibilityRole="header">
            Performa & Memori
          </AppText>
        </View>
      }>
      <AppText variant="body" color={colors.textMuted}>
        Bukti Sprint 11: ukur dulu, temukan penyebab lambat, optimalkan, lalu ukur lagi. Hasil sebelum dan sesudah dibandingkan di bawah.
      </AppText>
      <View style={styles.flow}>
        {['Measure', 'Diagnose', 'Optimize', 'Verify'].map((step, i) => (
          <View key={step} style={styles.step}>
            <AppText variant="small" color={colors.sky}>
              {`0${i + 1}`}
            </AppText>
            <AppText variant="caption" color={colors.ink}>
              {step}
            </AppText>
          </View>
        ))}
      </View>

      {/* Task 01 · Monitor performance */}
      <Section kicker="Task 01 · Monitor performance" title="Pengukuran langsung">
        <Metric icon="speedometer-outline" label="Frame rate JS" note={`target ${TARGET_FPS} FPS`} value={`${jsFps} FPS`} tone={fpsTone} />
        <Metric
          icon="hardware-chip-outline"
          label="JS heap (Hermes)"
          note="memori objek JavaScript"
          value={heapMb === null ? '—' : `${heapMb} MB`}
        />
        <Metric
          icon="albums-outline"
          label="Render kartu feed"
          note={card ? `rata-rata ${averageMs(card).toFixed(2)} ms per render` : 'buka Feed untuk mulai menghitung'}
          value={`${card?.count ?? 0}×`}
        />
        <Metric icon="list-outline" label="Render daftar feed" value={`${feed?.count ?? 0}×`} />
        <Metric icon="timer-outline" label="Timer/listener aktif (dipantau)" value={`${running}`} />

        <View style={styles.buttons}>
          <Button label="Reset penghitung" icon="refresh-outline" size="sm" variant="secondary" onPress={resetRenderStats} />
          <Button label="Simpan SEBELUM" icon="flag-outline" size="sm" variant="secondary" onPress={() => take('before')} />
          <Button label="Simpan SESUDAH" icon="checkmark-done-outline" size="sm" onPress={() => take('after')} />
        </View>

        {rows ? (
          <View style={styles.table}>
            <View style={styles.tr}>
              <AppText variant="small" color={colors.textMuted} style={styles.th}>
                Indikator
              </AppText>
              <AppText variant="small" color={colors.textMuted} style={styles.td}>
                Sebelum
              </AppText>
              <AppText variant="small" color={colors.textMuted} style={styles.td}>
                Sesudah
              </AppText>
            </View>
            {rows.map((r) => (
              <View key={r.label} style={styles.tr}>
                <AppText variant="caption" color={colors.text} style={styles.th}>
                  {r.label}
                </AppText>
                <AppText variant="caption" color={colors.text} style={styles.td}>
                  {r.before}
                </AppText>
                <AppText
                  variant="bodyStrong"
                  color={r.improved === true ? colors.success : r.improved === false ? colors.danger : colors.text}
                  style={styles.td}>
                  {r.after}
                </AppText>
              </View>
            ))}
            <Button
              label="Hapus perbandingan"
              size="sm"
              variant="ghost"
              onPress={() => {
                clearSnapshots();
                setSnapshots(getSnapshots());
              }}
            />
          </View>
        ) : (
          <AppText variant="caption" color={colors.textMuted}>
            {snapshots.before
              ? 'Baseline tersimpan. Nyalakan optimasi (Task 02), ulangi langkah yang sama, lalu Simpan SESUDAH.'
              : 'Belum ada baseline. Matikan optimasi (Task 02), reset, buka Feed dan sukai 3 postingan, kembali, lalu Simpan SEBELUM.'}
          </AppText>
        )}

        <AppText variant="caption" color={colors.textMuted}>
          CPU dan RAM aplikasi tidak bisa dibaca dari JavaScript. Bacanya dari alat di HP/laptop: menu developer Expo (goyangkan HP atau
          tekan m di terminal) → Toggle performance monitor (RAM, JS heap, FPS UI dan JS), Android Studio Profiler (CPU, memori), atau Xcode
          Instruments.
        </AppText>
      </Section>

      {/* Task 02 · Optimize rendering */}
      <Section kicker="Task 02 · Optimize rendering" title="Kurangi render ulang di Feed">
        <SegmentedControl<'off' | 'on'>
          segments={[
            { value: 'off', label: 'Sebelum (tanpa memo)' },
            { value: 'on', label: 'Sesudah (React.memo)' },
          ]}
          value={optimized ? 'on' : 'off'}
          onChange={(v) => setOptimized(v === 'on')}
        />
        <View style={[styles.status, { backgroundColor: optimized ? colors.successSoft : colors.amberSoft }]}>
          <Ionicons name={optimized ? 'flash-outline' : 'hourglass-outline'} size={18} color={optimized ? colors.success : colors.amber} />
          <AppText variant="caption" color={colors.ink} style={styles.flex}>
            {optimized
              ? 'Menyukai 1 postingan hanya merender ulang kartu itu. Kartu lain dilewati karena props-nya tidak berubah.'
              : 'Menyukai 1 postingan merender ulang semua kartu yang sedang dimuat, karena setiap render Feed membuat fungsi baru dan kartu tidak memakai React.memo.'}
          </AppText>
        </View>
        <Code>
          {
            'export const PostCard = memo(PostCardView, cardPropsEqual);\n\nconst onToggleLike = useCallback(async (postId) => {…}, [toggleLike, show]);\nconst renderItem = useCallback(({ item }) => <PostCard … />, […]);'
          }
        </Code>
        <AppText variant="caption" color={colors.textMuted}>
          Teknik dipilih dari hasil pengukuran: kartu feed paling sering render dan paling berat (foto, tombol, caption). useMemo untuk
          filter tab Feed sudah ada; komponen lain tidak diberi memo karena tidak terbukti lambat.
        </AppText>
      </Section>

      {/* Task 03 · Prevent memory leak */}
      <Section kicker="Task 03 · Prevent memory leak" title="Bersihkan timer dan listener">
        <LeakDemo />
        <Code>
          {
            'useEffect(() => {\n  const timer = setInterval(tick, 1000);\n  const stop = subscribeAppState(onChange);\n  return () => {      // cleanup saat unmount\n    clearInterval(timer);\n    stop();          // subscription.remove()\n  };\n}, []);'
          }
        </Code>
        <AppText variant="caption" color={colors.textMuted}>
          Diperbaiki di aplikasi: timer Toast (useToast) dan timer demo JS thread kini dibersihkan saat layar ditutup. Listener sensor,
          lokasi, AppState, polling pesan/notifikasi, dan request (AbortController) sudah punya cleanup sejak minggu sebelumnya.
        </AppText>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flow: { flexDirection: 'row', gap: spacing.xs },
  step: { flex: 1, alignItems: 'center', paddingVertical: spacing.xs, borderRadius: radius.sm, backgroundColor: colors.skySoft },
  section: { gap: spacing.sm },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metric: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  table: { gap: spacing.xxs, padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
  tr: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  th: { flex: 1.4 },
  td: { flex: 1, textAlign: 'right' },
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, padding: spacing.sm, borderRadius: radius.sm },
  code: { padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
});
