// What Sensor Perangkat shows while the sensor isn't reading (Week 7 · Sensor Permissions):
//   ask          "Izinkan akses sensor?" with the reason, before anything is read  → Izinkan / Tolak
//   denied       the sensor stays off, and says how to turn it on                  → Izinkan sekarang
//   blocked      only the phone's Settings can allow it now                         → Buka Pengaturan
//   unavailable  this phone has no such sensor (device capability)
// Best practice from the slide: explain why, ask only when needed, handle "no", offer the Settings.

import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import type { SensorStatus } from '@/controllers/useSensor';
import type { IconName } from '@/models/icon';
import type { SensorInfo } from '@/models/sensor';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';

type WaitingStatus = Extract<SensorStatus, 'ask' | 'denied' | 'blocked' | 'unavailable'>;

const looks: Record<WaitingStatus, { icon: IconName; color: string; tint: string; title: string }> = {
  ask: { icon: 'radio-outline', color: colors.primary, tint: colors.primarySoft, title: 'Izinkan akses sensor?' },
  denied: { icon: 'close-circle-outline', color: colors.danger, tint: colors.dangerSoft, title: 'Akses sensor ditolak' },
  blocked: { icon: 'lock-closed-outline', color: colors.danger, tint: colors.dangerSoft, title: 'Izin diblokir di pengaturan HP' },
  unavailable: { icon: 'hardware-chip-outline', color: colors.textMuted, tint: colors.surfaceAlt, title: 'Sensor tidak tersedia' },
};

interface PermissionCardProps {
  status: WaitingStatus;
  info: SensorInfo;
  onAllow: () => void;
  onDeny: () => void;
  onOpenSettings: () => void;
}

export function PermissionCard({ status, info, onAllow, onDeny, onOpenSettings }: PermissionCardProps) {
  const look = looks[status];
  const message = {
    ask:
      'Creativo ingin membaca sensor gerak HP-mu (accelerometer, gyroscope, magnetometer) untuk menampilkan datanya di sini dan untuk fitur Goyang & Temukan di Beranda. Data sensor hanya dipakai di HP ini dan tidak dikirim ke server.',
    denied: `${info.label} tidak dinyalakan, jadi tidak ada data yang dibaca. Kamu bisa mengizinkannya kapan saja.`,
    blocked: `Sistem HP menolak akses ${info.label}. Buka Pengaturan, izinkan Gerakan & Kebugaran (Motion & Fitness) untuk Creativo, lalu kembali ke sini.`,
    unavailable: `HP ini tidak punya ${info.label}, atau sensornya tidak bisa dipakai di platform ini (misalnya magnetometer di browser). Coba sensor lain.`,
  }[status];

  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <View style={[styles.icon, { backgroundColor: look.tint }]}>
        <Ionicons name={look.icon} size={28} color={look.color} />
      </View>
      <AppText variant="h3" color={colors.ink} align="center" accessibilityRole="header">
        {look.title}
      </AppText>
      <AppText variant="body" color={colors.textMuted} align="center">
        {message}
      </AppText>

      {status === 'ask' && (
        <View style={styles.actions}>
          <Button label="Izinkan" icon="checkmark" onPress={onAllow} fullWidth accessibilityHint="Menyalakan sensor dan mulai membaca data" />
          <Button label="Tolak" variant="secondary" onPress={onDeny} fullWidth accessibilityHint="Sensor tetap mati" />
        </View>
      )}
      {status === 'denied' && <Button label="Izinkan sekarang" icon="checkmark" onPress={onAllow} />}
      {status === 'blocked' && <Button label="Buka Pengaturan" icon="settings-outline" onPress={onOpenSettings} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  icon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  actions: { alignSelf: 'stretch', gap: spacing.xs, marginTop: spacing.xs },
});
