// Uji Kondisi API · Week 9: two requests to the mock API, run the four ways from the slide, timed.
//   A      GET /demo/slow?ms=300   answers after 300 ms
//   gagal  GET /demo/status/500    answers at once with an error

import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { apiOrThrow } from '@/services/api';
import { runScenario, scenarios, type ScenarioId, type ScenarioRun, type Task, type TaskOutcome } from '@/services/asyncDemo';
import { colors, radius, spacing } from '@/theme';
import { focusRing } from '@/views/auth/focus';
import { AppText } from '@/views/ui/AppText';

const slow: Task = () => apiOrThrow('/demo/slow?ms=300', { auth: false });
const failing: Task = () => apiOrThrow('/demo/status/500', { auth: false });

const outcomeLooks: Record<TaskOutcome, { icon: 'checkmark-circle' | 'close-circle' | 'time'; color: string }> = {
  berhasil: { icon: 'checkmark-circle', color: colors.success },
  gagal: { icon: 'close-circle', color: colors.danger },
  'belum selesai': { icon: 'time', color: colors.amber },
};

const explain: Record<ScenarioId, string> = {
  serial: 'B baru dikirim setelah A selesai, jadi waktunya dijumlahkan (±600 ms). Dipakai kalau B butuh hasil A.',
  parallel: 'A dan B dikirim bersamaan, jadi selesai bersama (±300 ms). Dipakai kalau keduanya tidak saling bergantung.',
  all: 'Begitu satu gagal, Promise.all langsung ditolak tanpa menunggu yang lain (all or nothing).',
  settled: 'Promise.allSettled menunggu semuanya dan melaporkan hasil masing-masing, tanpa ikut gagal.',
};

export function ParallelDemo() {
  const [running, setRunning] = useState<ScenarioId | null>(null);
  const [run, setRun] = useState<ScenarioRun | null>(null);

  async function start(id: ScenarioId) {
    if (running) return;
    setRunning(id);
    setRun(null);
    const result = await runScenario(id, [slow, scenarios[id].withFailure ? failing : slow]);
    setRun(result);
    setRunning(null);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.grid}>
        {(Object.keys(scenarios) as ScenarioId[]).map((id) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: run?.id === id, busy: running === id }}
            accessibilityLabel={`Jalankan ${scenarios[id].label}`}
            onPress={() => start(id)}
            disabled={!!running}
            style={(state) => [styles.button, run?.id === id && styles.buttonActive, state.pressed && styles.pressed, focusRing(state)]}>
            <AppText variant="caption" color={run?.id === id ? colors.primary : colors.ink} style={styles.buttonLabel} numberOfLines={1}>
              {scenarios[id].label}
            </AppText>
          </Pressable>
        ))}
      </View>

      <View style={styles.card} accessibilityLiveRegion="polite">
        {running ? (
          <View style={styles.row}>
            <ActivityIndicator color={colors.primary} />
            <AppText variant="mono" color={colors.textMuted}>
              {scenarios[running].code}
            </AppText>
          </View>
        ) : run ? (
          <>
            <AppText variant="mono" color={colors.ink}>
              {scenarios[run.id].code}
            </AppText>
            <View style={styles.row}>
              <AppText variant="h2" color={run.settled === 'fulfilled' ? colors.success : colors.danger}>
                {run.ms} ms
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {run.settled === 'fulfilled' ? 'selesai' : 'ditolak (reject)'}
              </AppText>
            </View>
            <View style={styles.row}>
              {run.outcomes.map((outcome, i) => (
                <View key={i} style={styles.outcome}>
                  <Ionicons name={outcomeLooks[outcome].icon} size={16} color={outcomeLooks[outcome].color} />
                  <AppText variant="small" color={colors.text}>
                    {i === 0 ? 'A' : scenarios[run.id].withFailure ? 'gagal()' : 'B'}: {outcome}
                  </AppText>
                </View>
              ))}
            </View>
            <AppText variant="caption" color={colors.textMuted}>
              {explain[run.id]}
            </AppText>
          </>
        ) : (
          <AppText variant="caption" color={colors.textMuted}>
            Tiap tombol mengirim dua request: A = GET /demo/slow?ms=300 (menunggu 300 ms) dan B. Bandingkan waktu totalnya.
          </AppText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  button: {
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexGrow: 1,
    flexBasis: '45%',
  },
  buttonActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  buttonLabel: { fontWeight: '700' },
  pressed: { opacity: 0.75 },
  card: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  outcome: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
