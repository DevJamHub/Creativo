// What Lokasi Saya shows while the location can't be read (Week 10 · Location Permission):
//   ask           "Izinkan akses lokasi?" with the reason, before the system dialog   → Izinkan / Nanti saja
//   denied        location features stay off, and how to turn them on                → Izinkan sekarang
//   blocked       only the phone's Settings can allow it now                         → Buka Pengaturan
//   services-off  permission is fine but location (GPS) is switched off on the phone → Periksa lagi
// Slide tip: "Jelaskan tujuan penggunaan lokasi secara jelas kepada pengguna."

import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import type { LocationStatus } from '@/controllers/useLocation';
import type { IconName } from '@/models/icon';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';

export type WaitingLocationStatus = Extract<LocationStatus, 'ask' | 'denied' | 'blocked' | 'services-off'>;

const looks: Record<WaitingLocationStatus, { icon: IconName; color: string; tint: string; title: string; message: string }> = {
  ask: {
    icon: 'location-outline',
    color: colors.primary,
    tint: colors.primarySoft,
    title: 'Izinkan akses lokasi?',
    message:
      'Creativo memakai lokasimu untuk menampilkan posisimu di peta, mencari alamatmu, dan memberi tahu saat kamu masuk atau keluar area Kampus UMM. Lokasi hanya dibaca saat halaman ini terbuka dan tidak dikirim ke server.',
  },
  denied: {
    icon: 'close-circle-outline',
    color: colors.danger,
    tint: colors.dangerSoft,
    title: 'Akses lokasi ditolak',
    message: 'Fitur berbasis lokasi tidak aktif: koordinat, peta, alamat, dan geofencing tidak dijalankan. Kamu bisa mengizinkannya kapan saja.',
  },
  blocked: {
    icon: 'lock-closed-outline',
    color: colors.danger,
    tint: colors.dangerSoft,
    title: 'Izin lokasi diblokir di pengaturan HP',
    message: 'Buka Pengaturan, pilih Lokasi untuk Creativo (Expo Go saat pengujian), izinkan “Saat aplikasi digunakan”, lalu kembali ke sini.',
  },
  'services-off': {
    icon: 'navigate-circle-outline',
    color: colors.amber,
    tint: colors.amberSoft,
    title: 'Lokasi (GPS) HP sedang mati',
    message: 'Izin sudah diberikan, tetapi layanan lokasi di HP dimatikan. Nyalakan Lokasi dari pengaturan cepat HP, lalu tekan Periksa lagi.',
  },
};

interface LocationPermissionCardProps {
  status: WaitingLocationStatus;
  onAllow: () => void;
  onDeny: () => void;
  onOpenSettings: () => void;
  onRetry: () => void;
}

export function LocationPermissionCard({ status, onAllow, onDeny, onOpenSettings, onRetry }: LocationPermissionCardProps) {
  const look = looks[status];
  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <View style={[styles.icon, { backgroundColor: look.tint }]}>
        <Ionicons name={look.icon} size={28} color={look.color} />
      </View>
      <AppText variant="h3" color={colors.ink} align="center" accessibilityRole="header">
        {look.title}
      </AppText>
      <AppText variant="body" color={colors.textMuted} align="center">
        {look.message}
      </AppText>

      {status === 'ask' && (
        <View style={styles.actions}>
          <Button label="Izinkan" icon="checkmark" onPress={onAllow} fullWidth accessibilityHint="Membuka dialog izin lokasi dari sistem" />
          <Button label="Nanti saja" variant="secondary" onPress={onDeny} fullWidth accessibilityHint="Lokasi tidak dibaca" />
        </View>
      )}
      {status === 'denied' && <Button label="Izinkan sekarang" icon="checkmark" onPress={onAllow} />}
      {status === 'blocked' && <Button label="Buka Pengaturan" icon="settings-outline" onPress={onOpenSettings} />}
      {status === 'services-off' && <Button label="Periksa lagi" icon="refresh" onPress={onRetry} />}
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
