// The three values of a sensor reading, X · Y · Z, each in its own colored card (red, green, blue,
// the same colors as the chart lines), with the unit and what the axis means.

import { StyleSheet, View } from 'react-native';

import type { SensorInfo, SensorReading } from '@/models/sensor';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';

export const axisColors = {
  x: { line: colors.danger, tint: colors.dangerSoft },
  y: { line: colors.success, tint: colors.successSoft },
  z: { line: colors.sky, tint: colors.skySoft },
} as const;

export const axes = ['x', 'y', 'z'] as const;

export function AxisCards({ info, reading }: { info: SensorInfo; reading: SensorReading | null }) {
  return (
    <View style={styles.row}>
      {axes.map((axis, i) => {
        const value = reading ? reading[axis].toFixed(2) : '–';
        return (
          <View
            key={axis}
            style={[styles.card, { backgroundColor: axisColors[axis].tint }]}
            accessible
            accessibilityLabel={`${axis.toUpperCase()}, ${info.axes[i]}: ${value} ${info.unit}`}>
            <AppText variant="h3" color={axisColors[axis].line}>
              {axis.toUpperCase()}
            </AppText>
            <AppText variant="h2" color={colors.ink} style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
              {value}
            </AppText>
            <AppText variant="small" color={colors.textMuted}>
              {info.unit}
            </AppText>
            <AppText variant="small" color={colors.textSubtle} align="center" numberOfLines={1}>
              {info.axes[i]}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  card: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: spacing.sm, paddingHorizontal: spacing.xs, borderRadius: radius.md },
  // Digits keep the same width, so the numbers don't jump around as they change
  value: { fontVariant: ['tabular-nums'] },
});
