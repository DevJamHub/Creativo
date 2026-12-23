// Week 14 · Unexpected state: what the user sees when a screen crashes while rendering, instead of a
// blank or red screen. Drawn by the ErrorBoundary in src/app/_layout.tsx, which sits OUTSIDE every
// provider, so it uses plain <Text> (AppText reads the text size from PreferencesProvider, and that
// provider may be the part that broke).
//   Detect   the boundary catches the render error
//   Inform   a clear message; the technical detail appears only in a development bundle
//   Recover  "Coba lagi" renders the app again, from a valid state

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { errorDetails } from '@/models/release';
import { colors, radius, spacing, typography } from '@/theme';

export function CrashScreen({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const insets = useSafeAreaInsets();
  const details = errorDetails(error, __DEV__);
  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.xxxl, paddingBottom: insets.bottom + spacing.xl }]}>
      <View style={styles.content} accessibilityRole="alert" accessibilityLiveRegion="assertive">
        <View style={styles.icon}>
          <Ionicons name="alert-circle-outline" size={30} color={colors.white} />
        </View>
        <Text style={[typography.h2, styles.center, { color: colors.ink }]}>Terjadi kendala</Text>
        <Text style={[typography.body, styles.center, { color: colors.textMuted }]}>
          Halaman ini tidak bisa ditampilkan. Data kamu tetap aman. Silakan coba lagi.
        </Text>
        {details ? (
          <View style={styles.details}>
            <Text style={[typography.overline, { color: colors.textMuted }]}>Detail untuk developer (tidak tampil di build rilis)</Text>
            <Text style={[typography.mono, { color: colors.text }]} selectable>
              {details}
            </Text>
          </View>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Menampilkan aplikasi lagi dari awal"
          onPress={onRetry}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <Ionicons name="refresh" size={18} color={colors.onPrimary} />
          <Text style={[typography.bodyStrong, { color: colors.onPrimary }]}>Coba lagi</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xl },
  content: { width: '100%', maxWidth: 420, alignSelf: 'center', alignItems: 'center', gap: spacing.sm },
  center: { textAlign: 'center' },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  details: {
    alignSelf: 'stretch',
    gap: spacing.xxs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  pressed: { opacity: 0.8 },
});
