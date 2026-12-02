// "Grafik Perubahan Nilai": the last 6 seconds of X, Y and Z as three lines, newest on the right.
// Drawn with react-native-svg. The vertical scale follows the data, so small movements stay visible.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Line, Polyline } from 'react-native-svg';

import { axes, axisColors } from './AxisCards';

import { HISTORY_LENGTH, type SensorReading } from '@/models/sensor';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';

const HEIGHT = 150;
const PAD = 8;

/** Lowest and highest value on the scale: the data's range rounded outward, at least 2 units tall */
function scaleOf(history: SensorReading[]) {
  let min = Infinity;
  let max = -Infinity;
  for (const r of history) {
    for (const axis of axes) {
      min = Math.min(min, r[axis]);
      max = Math.max(max, r[axis]);
    }
  }
  if (!Number.isFinite(min)) return { min: -1, max: 1 };
  if (max - min < 2) {
    const mid = (max + min) / 2;
    min = mid - 1;
    max = mid + 1;
  }
  return { min: Math.floor(min), max: Math.ceil(max) };
}

export function SensorChart({ history, unit }: { history: SensorReading[]; unit: string }) {
  const [width, setWidth] = useState(0);
  const { min, max } = scaleOf(history);
  const plotHeight = HEIGHT - PAD * 2;
  const xAt = (i: number) => (i / (HISTORY_LENGTH - 1)) * width;
  const yAt = (value: number) => PAD + ((max - value) / (max - min)) * plotHeight;
  const zeroVisible = min < 0 && max > 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.scaleRow}>
        <AppText variant="small" color={colors.textMuted}>
          {max} {unit}
        </AppText>
        <AppText variant="small" color={colors.textSubtle}>
          6 detik terakhir
        </AppText>
      </View>
      <View
        style={styles.plot}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Grafik perubahan nilai X, Y, dan Z selama 6 detik terakhir, skala ${min} sampai ${max} ${unit}`}>
        {width > 0 && (
          <Svg width={width} height={HEIGHT}>
            <Line x1={0} x2={width} y1={PAD} y2={PAD} stroke={colors.border} strokeWidth={1} />
            <Line x1={0} x2={width} y1={HEIGHT - PAD} y2={HEIGHT - PAD} stroke={colors.border} strokeWidth={1} />
            {zeroVisible && (
              <Line x1={0} x2={width} y1={yAt(0)} y2={yAt(0)} stroke={colors.borderStrong} strokeWidth={1} strokeDasharray="4 4" />
            )}
            {history.length > 1 &&
              axes.map((axis) => (
                <Polyline
                  key={axis}
                  points={history.map((r, i) => `${xAt(i).toFixed(1)},${yAt(r[axis]).toFixed(1)}`).join(' ')}
                  fill="none"
                  stroke={axisColors[axis].line}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
          </Svg>
        )}
      </View>
      <View style={styles.scaleRow}>
        <AppText variant="small" color={colors.textMuted}>
          {min} {unit}
        </AppText>
        <View style={styles.legend}>
          {axes.map((axis) => (
            <View key={axis} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: axisColors[axis].line }]} />
              <AppText variant="small" color={colors.text}>
                {axis.toUpperCase()}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xxs },
  plot: { height: HEIGHT, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  scaleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  legend: { flexDirection: 'row', gap: spacing.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
