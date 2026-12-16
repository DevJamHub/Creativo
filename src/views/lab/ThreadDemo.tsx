// Uji Kondisi API · Week 9: React Native's threads, made visible.
//   UI thread  the ring spins with Reanimated, which animates on the UI thread
//   JS thread  the counter is a setInterval in JavaScript, ten ticks a second
// "Blokir JS 3 detik" runs a synchronous loop, so the JS thread can do nothing else: the counter stops,
// but the ring keeps spinning because it runs on another thread. "Tunggu 3 detik (async)" awaits a
// timer instead, so nothing stops: that is why requests are always awaited, never waited for in a loop.

import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { blockJsThread, wait } from '@/services/asyncDemo';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';

const DEMO_MS = 3_000;
/** What the counter should gain in DEMO_MS at 10 ticks a second */
const EXPECTED_TICKS = DEMO_MS / 100;

type Phase = 'idle' | 'blocking' | 'waiting';

export function ThreadDemo() {
  // UI thread: the ring's rotation lives in a shared value animated by Reanimated
  const rotation = useSharedValue(0);
  useEffect(() => {
    rotation.set(withRepeat(withTiming(360, { duration: 1_200, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(rotation);
  }, [rotation]);
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get()}deg` }] }));

  // JS thread: a counter that only moves while JavaScript is free
  const [ticks, setTicks] = useState(0);
  const ticksRef = useRef(0);
  useEffect(() => {
    const id = setInterval(() => {
      ticksRef.current += 1;
      setTicks(ticksRef.current);
    }, 100);
    return () => clearInterval(id);
  }, []);

  const [phase, setPhase] = useState<Phase>('idle');
  const [result, setResult] = useState<string | null>(null);

  // Week 13 · Task 03: the demo's timeouts are remembered, so leaving the screen mid-demo cancels
  // them instead of leaving them to run (and update state) after the screen is gone.
  const pending = useRef(new Set<ReturnType<typeof setTimeout>>());
  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      pending.current.delete(id);
      fn();
    }, ms);
    pending.current.add(id);
  };
  useEffect(() => {
    const timers = pending.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  function blockJs() {
    setPhase('blocking');
    setResult(null);
    // Let "JS diblokir…" reach the screen first, then block
    later(() => {
      const before = ticksRef.current;
      blockJsThread(DEMO_MS);
      // The interval couldn't run during the loop; let it catch up once, then compare
      later(() => {
        const gained = ticksRef.current - before;
        setResult(
          `JS thread diblokir ${DEMO_MS / 1000} detik: penghitung hanya naik ${gained}× (seharusnya ±${EXPECTED_TICKS}×), tetapi lingkaran tetap berputar karena dijalankan UI thread.`,
        );
        setPhase('idle');
      }, 50);
    }, 50);
  }

  async function waitAsync() {
    setPhase('waiting');
    setResult(null);
    const before = ticksRef.current;
    await wait(DEMO_MS);
    const gained = ticksRef.current - before;
    setResult(`Menunggu ${DEMO_MS / 1000} detik dengan await: penghitung tetap naik ${gained}× dan layar tetap responsif.`);
    setPhase('idle');
  }

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.side}>
          <Animated.View style={[styles.ring, ringStyle]} accessible={false} />
          <AppText variant="small" color={colors.textMuted} align="center">
            UI thread{'\n'}(Reanimated)
          </AppText>
        </View>
        <View style={styles.side}>
          <AppText variant="h1" color={colors.ink} style={styles.counter} accessibilityLabel={`Penghitung JavaScript: ${ticks}`}>
            {(ticks / 10).toFixed(1)}
          </AppText>
          <AppText variant="small" color={colors.textMuted} align="center">
            JS thread{'\n'}(setInterval)
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          label={phase === 'blocking' ? 'JS diblokir…' : 'Blokir JS 3 detik'}
          icon="hand-left-outline"
          size="sm"
          variant="danger"
          disabled={phase !== 'idle'}
          onPress={blockJs}
          accessibilityHint="Menjalankan perulangan sinkron yang menahan JavaScript selama 3 detik"
          style={styles.flex}
        />
        <Button
          label={phase === 'waiting' ? 'Menunggu…' : 'Tunggu 3 detik (async)'}
          icon="time-outline"
          size="sm"
          variant="secondary"
          disabled={phase !== 'idle'}
          onPress={waitAsync}
          accessibilityHint="Menunggu 3 detik dengan await tanpa menahan JavaScript"
          style={styles.flex}
        />
      </View>

      <AppText variant="caption" color={colors.textMuted} accessibilityLiveRegion="polite">
        {result ??
          'Lingkaran digerakkan UI thread, angka digerakkan JS thread. Coba blokir JS: angka berhenti, lingkaran tidak.'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  side: { alignItems: 'center', gap: spacing.xs, minWidth: 110 },
  ring: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 5,
    borderColor: colors.primarySoft,
    borderTopColor: colors.primary,
  },
  counter: { fontVariant: ['tabular-nums'], height: 48, lineHeight: 48 },
  actions: { flexDirection: 'row', gap: spacing.xs },
});
