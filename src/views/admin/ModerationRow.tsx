// Panel Admin: one post or job to moderate. Tapping it opens the page members see; the bin takes it down.

import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { photoSource } from '@/services/photos';
import { colors, radius, spacing } from '@/theme';
import { focusRing } from '@/views/auth/focus';
import { AppText } from '@/views/ui/AppText';
import { IconButton } from '@/views/ui/IconButton';

interface ModerationRowProps {
  title: string;
  subtitle: string;
  /** Photo path, or something else to show in its place */
  photo?: string;
  leading?: ReactNode;
  removing?: boolean;
  removeLabel: string;
  onOpen: () => void;
  onRemove: () => void;
}

export function ModerationRow({ title, subtitle, photo, leading, removing, removeLabel, onOpen, onRemove }: ModerationRowProps) {
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" onPress={onOpen} style={(s) => [styles.main, s.pressed && styles.pressed, focusRing(s)]}>
        {photo ? <Image source={photoSource(photo)} style={styles.thumb} contentFit="cover" accessible={false} /> : leading}
        <View style={styles.flex}>
          <AppText variant="bodyStrong" color={colors.ink} numberOfLines={2}>
            {title}
          </AppText>
          <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
            {subtitle}
          </AppText>
        </View>
      </Pressable>
      {removing ? (
        <ActivityIndicator color={colors.danger} style={styles.busy} accessibilityLabel="Menghapus" />
      ) : (
        <IconButton icon="trash-outline" color={colors.danger} accessibilityLabel={removeLabel} size={40} onPress={onRemove} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pressed: { opacity: 0.7 },
  thumb: { width: 56, height: 56, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
  busy: { width: 40, height: 40 },
});
