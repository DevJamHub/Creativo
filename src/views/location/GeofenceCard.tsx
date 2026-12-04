// Week 10 · Task 03B Geofencing + Battery Optimization, as on the slide:
//   Defined Area → User Enters Area → Geofence Event → Show Notification
// GeofenceCard sets the area and the tracking; GeofenceBanner is the in-app notification for an event.

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { GeofenceLogEntry } from '@/controllers/useLocation';
import { formatDistance, trackingModes, UMM_CAMPUS, type GeofenceArea, type GeofenceEvent, type TrackingMode } from '@/models/location';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { SegmentedControl } from '@/views/ui/SegmentedControl';

const RADII = ['50', '100', '500'] as const;
type RadiusOption = (typeof RADII)[number];

const time = (ms: number) => new Date(ms).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

interface GeofenceCardProps {
  area: GeofenceArea;
  distance: number | null;
  inside: boolean | null;
  canUseMyLocation: boolean;
  watching: boolean;
  tracking: boolean;
  mode: TrackingMode;
  log: GeofenceLogEntry[];
  onStart: () => void;
  onStop: () => void;
  onModeChange: (mode: TrackingMode) => void;
  onRadiusChange: (radiusM: number) => void;
  onUseMyLocation: () => void;
  onReset: () => void;
}

export function GeofenceCard(props: GeofenceCardProps) {
  const { area, distance, inside, watching, tracking, mode, log } = props;
  const isCampus = area.name === UMM_CAMPUS.name;
  const radiusValue = (RADII as readonly string[]).includes(String(area.radiusM)) ? (String(area.radiusM) as RadiusOption) : '500';

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={[styles.icon, { backgroundColor: inside ? colors.successSoft : colors.violetSoft }]}>
          <Ionicons name={isCampus ? 'school-outline' : 'pin-outline'} size={22} color={inside ? colors.success : colors.violet} />
        </View>
        <View style={styles.flex}>
          <AppText variant="h3" color={colors.ink}>
            Area {area.name}
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            Radius {formatDistance(area.radiusM)}
            {distance !== null ? ` · jarak ke pusat ${formatDistance(distance)}` : ''}
          </AppText>
        </View>
        {inside !== null && (
          <View style={[styles.pill, { backgroundColor: inside ? colors.successSoft : colors.surfaceAlt }]}>
            <AppText variant="small" color={inside ? colors.success : colors.textMuted}>
              {inside ? 'Di dalam area' : 'Di luar area'}
            </AppText>
          </View>
        )}
      </View>

      <SegmentedControl<RadiusOption>
        segments={RADII.map((r) => ({ value: r, label: `${r} m` }))}
        value={radiusValue}
        onChange={(r) => props.onRadiusChange(Number(r))}
      />

      {isCampus ? (
        <Button
          label="Jadikan lokasiku pusat area"
          icon="pin-outline"
          variant="secondary"
          size="sm"
          disabled={!props.canUseMyLocation}
          onPress={props.onUseMyLocation}
          accessibilityHint="Pusat area pindah ke posisimu sekarang, supaya masuk dan keluar area bisa dicoba di mana saja"
        />
      ) : (
        <Button label="Kembali ke Kampus UMM" icon="school-outline" variant="secondary" size="sm" onPress={props.onReset} />
      )}

      <View style={styles.divider} />

      <AppText variant="overline" color={colors.textMuted}>
        Pelacakan (hemat baterai)
      </AppText>
      <SegmentedControl<TrackingMode>
        segments={[
          { value: 'hemat', label: trackingModes.hemat.label },
          { value: 'akurat', label: trackingModes.akurat.label },
        ]}
        value={mode}
        onChange={props.onModeChange}
      />
      <AppText variant="caption" color={colors.textMuted}>
        {trackingModes[mode].detail} Pelacakan hanya berjalan selama halaman ini terbuka (foreground) dan otomatis berhenti saat kamu
        pindah halaman.
      </AppText>
      <Button
        label={tracking ? 'Berhenti memantau' : 'Pantau area'}
        icon={tracking ? 'stop-circle-outline' : 'radio-outline'}
        variant={tracking ? 'danger' : 'primary'}
        onPress={tracking ? props.onStop : props.onStart}
        accessibilityHint={tracking ? 'Subscription lokasi dilepas' : 'Mulai mendeteksi saat kamu masuk atau keluar area'}
      />
      {tracking && (
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: watching ? colors.success : colors.textSubtle }]} />
          <AppText variant="caption" color={colors.text}>
            {watching ? 'Memantau posisi… geser lokasimu untuk melihat event masuk/keluar.' : 'Pemantauan dijeda (halaman tidak terlihat).'}
          </AppText>
        </View>
      )}

      {log.length > 0 && (
        <View style={styles.log}>
          <AppText variant="overline" color={colors.textMuted}>
            Riwayat event
          </AppText>
          {log.map((entry) => (
            <View key={`${entry.at}-${entry.event}`} style={styles.statusRow}>
              <Ionicons name={entry.event === 'enter' ? 'enter-outline' : 'exit-outline'} size={16} color={entry.event === 'enter' ? colors.success : colors.danger} />
              <AppText variant="caption" color={colors.text} style={styles.flex}>
                {entry.event === 'enter' ? 'Enter' : 'Exit'} · {entry.area}
              </AppText>
              <AppText variant="small" color={colors.textMuted}>
                {time(entry.at)}
              </AppText>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

interface GeofenceBannerProps {
  event: GeofenceEvent;
  title: string;
  detail: string;
  onClose: () => void;
}

/** The in-app notification for an Enter / Exit event (push notifications come in Week 11) */
export function GeofenceBanner({ event, title, detail, onClose }: GeofenceBannerProps) {
  const enter = event === 'enter';
  return (
    <View style={[styles.banner, { backgroundColor: enter ? colors.successSoft : colors.dangerSoft, borderColor: enter ? colors.success : colors.danger }]} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Ionicons name="notifications" size={22} color={enter ? colors.success : colors.danger} />
      <View style={styles.flex}>
        <AppText variant="bodyStrong" color={colors.ink}>
          {title}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {detail}
        </AppText>
      </View>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Tutup notifikasi" hitSlop={12}>
        <Ionicons name="close" size={20} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  pill: { height: 26, justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radius.pill },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xxs },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: 8, height: 8, borderRadius: 4 },
  log: { gap: spacing.xxs, padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1 },
});
