// Week 10 · Task 01 Implement GPS Location: "Lokasi Saat Ini" with latitude, longitude and accuracy
// (slide checklist: Latitude diperoleh · Longitude diperoleh · Accuracy dapat dibaca), plus the address
// from reverse geocoding (Task 03A).

import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import type { IconName } from '@/models/icon';
import { accuracyLevel, formatAccuracy, formatCoordinate, type AccuracyLevel, type LocationReading } from '@/models/location';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';

const levelLooks: Record<AccuracyLevel, { color: string; tint: string; label: string }> = {
  tinggi: { color: colors.success, tint: colors.successSoft, label: 'Akurasi tinggi' },
  sedang: { color: colors.amber, tint: colors.amberSoft, label: 'Akurasi sedang' },
  rendah: { color: colors.danger, tint: colors.dangerSoft, label: 'Akurasi rendah' },
  'tidak diketahui': { color: colors.textMuted, tint: colors.surfaceAlt, label: 'Akurasi ?' },
};

interface CoordinateCardProps {
  reading: LocationReading | null;
  address: string | null;
  addressLoading: boolean;
}

function Row({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Ionicons name={icon} size={16} color={colors.sky} />
      <AppText variant="caption" color={colors.textMuted} style={styles.flex}>
        {label}
      </AppText>
      <AppText variant="mono" color={colors.ink} selectable>
        {value}
      </AppText>
    </View>
  );
}

export function CoordinateCard({ reading, address, addressLoading }: CoordinateCardProps) {
  const level = levelLooks[accuracyLevel(reading?.accuracy ?? null)];
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <AppText variant="h3" color={colors.ink} style={styles.flex}>
          Lokasi Saat Ini
        </AppText>
        {reading && (
          <View style={[styles.pill, { backgroundColor: level.tint }]}>
            <AppText variant="small" color={level.color}>
              {level.label}
            </AppText>
          </View>
        )}
      </View>

      <Row icon="navigate-outline" label="Latitude" value={reading ? formatCoordinate(reading.latitude) : '–'} />
      <Row icon="navigate-outline" label="Longitude" value={reading ? formatCoordinate(reading.longitude) : '–'} />
      <Row icon="cellular-outline" label="Accuracy" value={reading ? formatAccuracy(reading.accuracy) : '–'} />

      <View style={styles.address}>
        <Ionicons name="location" size={18} color={colors.violet} />
        <View style={styles.flex}>
          <AppText variant="overline" color={colors.textMuted}>
            Alamat saat ini
          </AppText>
          {addressLoading ? (
            <ActivityIndicator size="small" color={colors.textMuted} style={styles.loader} />
          ) : (
            <AppText variant="caption" color={colors.text}>
              {address ?? (reading ? 'Alamat belum ditemukan (offline atau di web). Koordinat tetap bisa dipakai.' : 'Ambil lokasi dulu.')}
            </AppText>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pill: { height: 26, justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radius.pill },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  address: { flexDirection: 'row', gap: spacing.xs, padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.violetSoft },
  loader: { alignSelf: 'flex-start', marginTop: 2 },
});
