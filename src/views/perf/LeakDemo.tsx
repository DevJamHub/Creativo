// Week 13 · Task 03: a memory leak, made visible (Performa & Memori screen).
//
// The "Jam demo" widget does what many screens do: on mount it starts a timer (setInterval) and an
// AppState listener. Each is counted by the resource tracker (perf.service) until it is cleaned up.
//
//   Dengan cleanup   useEffect returns a cleanup → clearInterval + subscription.remove() on unmount.
//                    Open it again and again: there are never more than 2 running resources.
//   Tanpa cleanup    the cleanup is never returned. Each time the widget closes, its timer and
//                    listener stay behind and keep running; opening it again adds 2 more → a leak.
//
// Leftovers are remembered here only so "Bersihkan sisa" can stop them after the demo.

import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useActiveResources } from '@/controllers/usePerfMonitor';
import { subscribeAppState } from '@/services/lifecycle.service';
import { logPerf, resources } from '@/services/perf.service';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { SegmentedControl } from '@/views/ui/SegmentedControl';

export const LEAK_OWNER = 'Jam demo';

/** Cleanups that were never run because the widget "forgot" them (Tanpa cleanup) */
const leftovers: (() => void)[] = [];

function LiveClock({ withCleanup }: { withCleanup: boolean }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    // 1. Create resource: a timer and a listener, each counted until released
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    const releaseTimer = resources.start('timer', LEAK_OWNER);
    const stopListening = subscribeAppState(() => {});
    const releaseListener = resources.start('listener', LEAK_OWNER);

    const cleanup = () => {
      clearInterval(timer); // Timer → clearInterval
      stopListening(); // Event listener → subscription.remove()
      releaseTimer();
      releaseListener();
    };

    // 4. Cleanup when the component unmounts — or not, to show the leak
    if (withCleanup) return cleanup;
    leftovers.push(cleanup);
    return undefined;
  }, [withCleanup]);

  return (
    <View style={styles.clock}>
      <Ionicons name="timer-outline" size={18} color={colors.sky} />
      <AppText variant="bodyStrong" color={colors.ink}>
        Jam demo berjalan: {seconds} detik
      </AppText>
    </View>
  );
}

export function LeakDemo() {
  const [withCleanup, setWithCleanup] = useState(true);
  const [open, setOpen] = useState(false);
  const [generation, setGeneration] = useState(0);
  const active = useActiveResources().filter((r) => r.owner === LEAK_OWNER);
  const timers = active.filter((r) => r.kind === 'timer').length;
  const listeners = active.filter((r) => r.kind === 'listener').length;
  const leaking = active.length > (open ? 2 : 0);

  const reopen = () => {
    setOpen(true);
    setGeneration((g) => g + 1); // a new key unmounts the old widget and mounts a new one
  };

  const clearLeftovers = () => {
    const n = leftovers.length;
    leftovers.splice(0).forEach((cleanup) => cleanup());
    setOpen(false);
    logPerf(`Sisa resource dibersihkan: ${n} widget (${n * 2} timer/listener)`);
  };

  return (
    <View style={styles.wrap}>
      <SegmentedControl<'on' | 'off'>
        segments={[
          { value: 'on', label: 'Dengan cleanup' },
          { value: 'off', label: 'Tanpa cleanup' },
        ]}
        value={withCleanup ? 'on' : 'off'}
        onChange={(v) => {
          setOpen(false);
          setWithCleanup(v === 'on');
        }}
      />

      {open ? <LiveClock key={generation} withCleanup={withCleanup} /> : null}

      <View style={styles.buttons}>
        <Button label={open ? 'Buka ulang widget' : 'Buka widget'} icon="refresh-outline" size="sm" onPress={reopen} />
        <Button label="Tutup widget" icon="close-outline" size="sm" variant="secondary" disabled={!open} onPress={() => setOpen(false)} />
      </View>

      <View
        style={[styles.meter, { backgroundColor: leaking ? colors.dangerSoft : colors.successSoft }]}
        accessible
        accessibilityLabel={`${timers} timer dan ${listeners} listener masih berjalan${leaking ? ', ada yang tertinggal' : ''}`}>
        <AppText variant="h2" color={leaking ? colors.danger : colors.success}>
          {timers} timer · {listeners} listener
        </AppText>
        <AppText variant="caption" color={colors.text}>
          {leaking
            ? `Tertinggal: ${active.length - (open ? 2 : 0)} resource masih berjalan walaupun widget-nya sudah ditutup (memory leak).`
            : open
              ? 'Hanya milik widget yang sedang terbuka. Tutup atau buka ulang: tidak ada yang tertinggal.'
              : 'Tidak ada yang berjalan. Semua dibersihkan saat widget ditutup.'}
        </AppText>
      </View>

      {leaking ? (
        <Button label="Bersihkan sisa (setelah demo)" icon="trash-outline" size="sm" variant="secondary" onPress={clearLeftovers} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  clock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.skySoft,
  },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  meter: { gap: spacing.xxs, padding: spacing.sm, borderRadius: radius.sm },
});
