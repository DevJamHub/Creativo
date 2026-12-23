// Pengaturan: display and sensor preferences, and information about the app.
// Preferences are ordinary data, so they are saved in LOCAL storage (AsyncStorage); compare Keamanan,
// where the login token lives in SECURE storage (Week 3 · normal data vs sensitive data).
// Sensor perangkat (Week 7): shake-to-discover on Beranda, and the answer given on Sensor Perangkat.
// Lokasi (Week 10): the way into Lokasi Saya. Notifikasi push (Week 11): the way into Notifikasi Push.
// Akun (Week 12 · Task 01 Global State): the profile from AuthProvider, the same source Beranda and Profil
// read, so a name changed in Edit Profil shows here at once. Also the way into State & Lifecycle.

import Constants from 'expo-constants';
import { router } from 'expo-router';
import { StyleSheet, Switch, View } from 'react-native';

import { useAuthContext } from '@/controllers/AuthProvider';
import { usePreferences, type MotionAccess, type TextSize } from '@/controllers/PreferencesProvider';
import { getProfession } from '@/models/profession';
import { useRequest } from '@/controllers/useRequest';
import { api, API_URL } from '@/services/api';
import { colors, radius, spacing } from '@/theme';
import { InfoRow } from '@/views/profile/ProfileTabs';
import { AppText } from '@/views/ui/AppText';
import { Avatar } from '@/views/ui/Avatar';
import { Button } from '@/views/ui/Button';
import { DataStatus } from '@/views/ui/DataStatus';
import { IconButton } from '@/views/ui/IconButton';
import { Screen } from '@/views/ui/Screen';
import { SegmentedControl } from '@/views/ui/SegmentedControl';

const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

const accessLabels: Record<MotionAccess, string> = { ask: 'Belum ditanya', allowed: 'Diizinkan', denied: 'Ditolak' };

export default function SettingsScreen() {
  const { textSize, setTextSize, motionAccess, setMotionAccess, shakeToDiscover, setShakeToDiscover } = usePreferences();
  const { profile, user } = useAuthContext();
  const name = profile?.full_name || user?.email?.split('@')[0] || 'Akun';
  // GET / on the API: is the server reachable from this phone?
  const server = useRequest((signal) => api<{ status: string }>('/', { auth: false, signal, timeoutMs: 5_000 }), {
    isEmpty: () => false,
  });

  return (
    <Screen
      header={
        <View style={styles.topBar}>
          <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
          <AppText variant="h1" color={colors.ink} accessibilityRole="header">
            Pengaturan
          </AppText>
        </View>
      }>
      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Akun
        </AppText>
        <View style={styles.card}>
          <View style={styles.accountRow} accessible accessibilityLabel={`Akun: ${name}, ${profile?.headline || getProfession(profile?.profession).label}`}>
            <Avatar uri={profile?.avatar_url} name={name} size={48} />
            <View style={styles.flex}>
              <AppText variant="bodyStrong" color={colors.ink}>
                {name}
              </AppText>
              <AppText variant="caption" color={colors.textMuted} numberOfLines={2}>
                {profile?.headline || getProfession(profile?.profession).label}
                {profile?.username ? ` · @${profile.username}` : ''}
              </AppText>
            </View>
          </View>
          <View style={styles.buttonRow}>
            <Button label="Ubah profil" icon="create-outline" size="sm" variant="secondary" onPress={() => router.push('/edit-profile')} />
            <Button label="State & Lifecycle" icon="git-network-outline" size="sm" variant="secondary" onPress={() => router.push('/app-state')} />
            <Button label="Performa & Memori" icon="speedometer-outline" size="sm" variant="secondary" onPress={() => router.push('/performance')} />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Tampilan
        </AppText>
        <View style={styles.card}>
          <AppText variant="bodyStrong" color={colors.ink}>
            Ukuran teks
          </AppText>
          <SegmentedControl<TextSize>
            segments={[
              { value: 'normal', label: 'Normal' },
              { value: 'large', label: 'Besar' },
            ]}
            value={textSize}
            onChange={setTextSize}
          />
          <AppText variant="caption" color={colors.textMuted}>
            Contoh teks: karya terbaik lahir dari proses yang konsisten.
          </AppText>
        </View>
        <AppText variant="caption" color={colors.textMuted}>
          Pengaturan ini bukan data sensitif, jadi disimpan di Local Storage (AsyncStorage) dan tetap ada saat aplikasi dibuka lagi.
        </AppText>
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Sensor perangkat
        </AppText>
        <View style={styles.card}>
          <View style={styles.statusRow}>
            <View style={styles.flex}>
              <AppText variant="bodyStrong" color={colors.ink}>
                Goyang untuk temukan profesional
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                Goyangkan HP di Beranda untuk membuka profil profesional acak.
              </AppText>
            </View>
            <Switch
              value={shakeToDiscover}
              onValueChange={setShakeToDiscover}
              accessibilityLabel="Goyang untuk temukan profesional"
              trackColor={{ true: colors.primary, false: colors.borderStrong }}
              thumbColor={colors.white}
            />
          </View>
          <View style={styles.statusRow}>
            <View style={styles.flex}>
              <InfoRow icon="radio-outline" label="Akses sensor" value={accessLabels[motionAccess]} />
            </View>
            {motionAccess !== 'ask' && (
              <Button
                label="Tanya ulang"
                size="sm"
                variant="secondary"
                accessibilityHint="Halaman Sensor Perangkat akan menanyakan izin lagi"
                onPress={() => setMotionAccess('ask')}
              />
            )}
          </View>
          {shakeToDiscover && motionAccess !== 'allowed' && (
            <AppText variant="caption" color={colors.textMuted}>
              Fitur ini baru bekerja setelah kamu memilih “Izinkan” di halaman Sensor Perangkat.
            </AppText>
          )}
        </View>
        <Button label="Buka Sensor Perangkat" icon="pulse-outline" variant="secondary" onPress={() => router.push('/sensors')} />
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Lokasi
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          Lihat posisimu di peta, alamat saat ini, dan notifikasi saat masuk atau keluar area Kampus UMM. Lokasi hanya dibaca saat halaman
          Lokasi Saya terbuka.
        </AppText>
        <Button label="Buka Lokasi Saya" icon="location-outline" variant="secondary" onPress={() => router.push('/location')} />
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Notifikasi push
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          Terima notifikasi saat karyamu disukai atau dikomentari, ada pengikut baru, atau pesan masuk, meskipun Creativo tidak sedang dibuka.
        </AppText>
        <Button label="Buka Notifikasi Push" icon="notifications-outline" variant="secondary" onPress={() => router.push('/push')} />
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Server API
        </AppText>
        <View style={styles.card}>
          <InfoRow icon="server-outline" label="Alamat" value={API_URL} />
          <View style={styles.statusRow}>
            <DataStatus
              status={server.status === 'loading' ? 'loading' : server.status === 'error' ? 'error' : 'success'}
              label={
                server.status === 'loading'
                  ? 'Memeriksa server…'
                  : server.status === 'error'
                    ? server.error?.kind === 'offline'
                      ? 'Tidak ada koneksi internet'
                      : 'Server tidak dapat dihubungi'
                    : 'Server terhubung'
              }
            />
            <Button label="Periksa" icon="refresh" size="sm" variant="secondary" onPress={server.retry} />
          </View>
        </View>
        <Button label="Uji kondisi API (error, offline, async)" icon="flask-outline" variant="secondary" onPress={() => router.push('/api-lab')} />
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Tentang aplikasi
        </AppText>
        <View style={styles.card}>
          <InfoRow icon="information-circle-outline" label="Aplikasi" value={`Creativo ${Constants.expoConfig?.version ?? ''}`} />
          <InfoRow icon="school-outline" label="Mata kuliah" value="Pemrograman Mobile" />
          <InfoRow icon="phone-portrait-outline" label="Teknologi" value="React Native · Expo · Expo Router" />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  section: { gap: spacing.sm },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
