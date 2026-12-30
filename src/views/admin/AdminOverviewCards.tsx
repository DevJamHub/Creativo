// Panel Admin · Ringkasan: four totals, and how many members each field has as horizontal bars.

import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { adminStats, type AdminOverview } from '@/models/admin';
import { getProfession } from '@/models/profession';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';

export function AdminOverviewCards({ overview }: { overview: AdminOverview }) {
  const most = Math.max(1, ...overview.fields.map((f) => f.count));
  return (
    <View style={styles.wrap}>
      <View style={styles.stats}>
        {adminStats(overview).map((stat) => (
          <View key={stat.label} style={styles.stat} accessible accessibilityLabel={`${stat.label}: ${stat.value}, ${stat.note}`}>
            <View style={styles.statHead}>
              <Ionicons name={stat.icon} size={16} color={colors.textMuted} />
              <AppText variant="caption" color={colors.textMuted} numberOfLines={1} style={styles.flex}>
                {stat.label}
              </AppText>
            </View>
            <AppText variant="h1" color={colors.ink}>
              {stat.value}
            </AppText>
            <AppText variant="small" color={colors.textSubtle} numberOfLines={1}>
              {stat.note}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <AppText variant="bodyStrong" color={colors.ink}>
          Anggota per bidang
        </AppText>
        {overview.fields.map(({ profession, count }) => {
          const field = getProfession(profession);
          return (
            <View key={profession} style={styles.bar} accessible accessibilityLabel={`${field.label}: ${count} anggota`}>
              <AppText variant="caption" color={colors.text} numberOfLines={1} style={styles.barLabel}>
                {field.label}
              </AppText>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${(count / most) * 100}%`, backgroundColor: field.color }]} />
              </View>
              <AppText variant="mono" color={colors.ink} style={styles.count}>
                {count}
              </AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { gap: spacing.md },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stat: {
    flexGrow: 1,
    flexBasis: '45%',
    gap: 2,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  barLabel: { width: 128 },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  count: { width: 24, textAlign: 'right' },
});
