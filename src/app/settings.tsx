// Pengaturan: what the user can set, and information about the app.
// Preferences are ordinary data, so they are saved in LOCAL storage (AsyncStorage); compare Keamanan,
// where the login token lives in SECURE storage (Week 3 · normal data vs sensitive data).
// Akun (Week 12 · Task 01 Global State): the profile from AuthProvider, the same source Beranda and Profil
// read, so a name changed in Edit Profil shows here at once.
// Goyang & Temukan (Week 7): the switch, and the motion permission it needs. Notifikasi push (Week 11):
// turning notifications on asks for the permission and registers this phone on the server.
// The course's demo screens (API conditions, sensors, location, push test, state, performance) are
// reached from Lab Developer, so this screen only holds settings for users.
// Data aplikasi (offline-first): the data lives on this device, and can be put back to the demo content.
// Week 14: Lab Developer is hidden in a production build, and Tentang aplikasi shows the release identity
// (version, build number, environment) of the app that is installed.

import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { useAuthContext } from '@/controllers/AuthProvider';
import { usePreferences, type MotionAccess, type TextSize } from '@/controllers/PreferencesProvider';
import { usePush } from '@/controllers/PushProvider';
import { getProfession } from '@/models/profession';
import { tokenProblemText } from '@/models/push';
import { appEnvLabels } from '@/models/release';
import { versionLabel } from '@/services/appInfo';
import { APP_ENV, isLocalData, LAB_ENABLED } from '@/services/config';
import { resetLocalData } from '@/services/localApi';
import type { PushPermission } from '@/services/notifications.service';
import { getSensorPermission, openAppSettings, requestSensorPermission, type SensorPermission } from '@/services/sensor.service';
import { colors, radius, spacing } from '@/theme';
import { InfoRow } from '@/views/profile/ProfileTabs';
import { confirmResetData } from '@/views/settings/confirmResetData';
import { AppText } from '@/views/ui/AppText';
import { Avatar } from '@/views/ui/Avatar';
import { Button } from '@/views/ui/Button';
import { IconButton } from '@/views/ui/IconButton';
import { Screen } from '@/views/ui/Screen';
import { SegmentedControl } from '@/views/ui/SegmentedControl';

const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

/** The user's answer in Creativo, then what the operating system says */
function motionLabel(access: MotionAccess, system: SensorPermission | null): string {
  if (access === 'ask') return 'Belum diizinkan';
  if (access === 'denied') return 'Ditolak';
  return system === 'blocked' ? 'Diblokir di pengaturan HP' : 'Diizinkan';
}

function pushLabel(permission: PushPermission | null, registered: boolean): string {
  if (permission === null) return 'Memeriksa…';
  if (permission === 'blocked') return 'Diblokir di pengaturan HP';
  if (permission === 'denied') return 'Ditolak';
  if (permission === 'undetermined') return 'Belum diaktifkan';
  return registered ? 'Aktif · HP ini terdaftar' : 'Diizinkan · HP belum terdaftar';
}

export default function SettingsScreen() {
  const { textSize, setTextSize, motionAccess, setMotionAccess, shakeToDiscover, setShakeToDiscover } = usePreferences();
  const { profile, user, signOut } = useAuthContext();
  const push = usePush();
  const localData = isLocalData();
  const [resetting, setResetting] = useState(false);
  const name = profile?.full_name || user?.email?.split('@')[0] || 'Akun';

  // The system's motion permission (iOS asks once; Android always allows motion sensors)
  const [motionSystem, setMotionSystem] = useState<SensorPermission | null>(null);
  useEffect(() => {
    getSensorPermission('accelerometer').then(setMotionSystem);
  }, []);

  /** "Izinkan": remember the answer, then ask the operating system (same as Sensor Perangkat) */
  async function allowMotion() {
    setMotionAccess('allowed');
    setMotionSystem(await requestSensorPermission('accelerometer'));
  }

  /** Back to the demo content, then to the login screen (accounts made on this device are gone too) */
  async function restoreDemoData() {
    setResetting(true);
    await signOut();
    await resetLocalData();
  }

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
          Goyang & Temukan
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
              <InfoRow icon="radio-outline" label="Akses sensor gerak" value={motionLabel(motionAccess, motionSystem)} />
            </View>
            {motionAccess === 'allowed' && motionSystem === 'blocked' ? (
              <Button label="Buka Pengaturan HP" size="sm" variant="secondary" onPress={openAppSettings} />
            ) : motionAccess === 'allowed' ? (
              <Button
                label="Tanya ulang"
                size="sm"
                variant="secondary"
                accessibilityHint="Sensor dimatikan sampai kamu mengizinkannya lagi"
                onPress={() => setMotionAccess('ask')}
              />
            ) : (
              <Button label="Izinkan" size="sm" onPress={allowMotion} accessibilityHint="Mengizinkan Creativo membaca sensor gerak" />
            )}
          </View>
          {shakeToDiscover && motionAccess !== 'allowed' && (
            <AppText variant="caption" color={colors.textMuted}>
              Fitur ini baru bekerja setelah akses sensor gerak diizinkan.
            </AppText>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Notifikasi push
        </AppText>
        <View style={styles.card}>
          <AppText variant="caption" color={colors.textMuted}>
            Terima notifikasi saat karyamu disukai atau dikomentari, ada pengikut baru, atau pesan masuk, meskipun Creativo tidak sedang dibuka.
          </AppText>
          <InfoRow
            icon="notifications-outline"
            label="Status"
            value={localData ? 'Tidak tersedia di versi tanpa server' : pushLabel(push.permission, push.registered)}
          />
          {localData ? (
            <AppText variant="caption" color={colors.textMuted}>
              {tokenProblemText['local-data']}
            </AppText>
          ) : push.permission === 'granted' && push.problem ? (
            <AppText variant="caption" color={colors.textMuted}>
              {tokenProblemText[push.problem]}
            </AppText>
          ) : null}
          {push.error ? (
            <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
              {push.error}
            </AppText>
          ) : null}
          {localData ? null : push.permission === 'blocked' ? (
            <Button label="Buka Pengaturan HP" icon="settings-outline" variant="secondary" onPress={openAppSettings} />
          ) : (
            !push.registered && (
              <Button
                label={push.permission === 'granted' ? 'Daftarkan ulang HP ini' : 'Aktifkan notifikasi'}
                icon="notifications-outline"
                loading={push.busy}
                onPress={push.enable}
                accessibilityHint="Meminta izin notifikasi, lalu mendaftarkan HP ini ke server Creativo"
              />
            )
          )}
        </View>
      </View>

      {localData && (
        <View style={styles.section}>
          <AppText variant="overline" color={colors.textMuted}>
            Data aplikasi
          </AppText>
          <View style={styles.card}>
            <InfoRow icon="phone-portrait-outline" label="Disimpan di" value="Perangkat ini (offline-first)" />
            <AppText variant="caption" color={colors.textMuted}>
              Akun, karya, komentar, pesan, lowongan, dan tugas tersimpan di perangkat ini, jadi Creativo tetap berjalan tanpa internet.
              Pulihkan data demo untuk mengembalikan semuanya ke isi awal.
            </AppText>
            <View style={styles.buttonRow}>
              <Button
                label="Pulihkan data demo"
                icon="refresh-outline"
                size="sm"
                variant="secondary"
                loading={resetting}
                onPress={() => confirmResetData(restoreDemoData)}
              />
            </View>
          </View>
        </View>
      )}

      {LAB_ENABLED && (
        <View style={styles.section}>
          <AppText variant="overline" color={colors.textMuted}>
            Lab Developer
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            Halaman demo materi kuliah (Week 5–14): uji kondisi API, sensor, lokasi, notifikasi uji, state & lifecycle, performa, dan kesiapan
            rilis. Tidak ada di build production.
          </AppText>
          <Button label="Buka Lab Developer" icon="flask-outline" variant="secondary" onPress={() => router.push('/lab')} />
        </View>
      )}

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Tentang aplikasi
        </AppText>
        <View style={styles.card}>
          <InfoRow icon="information-circle-outline" label="Versi" value={`Creativo ${versionLabel}`} />
          <InfoRow icon="layers-outline" label="Environment" value={appEnvLabels[APP_ENV]} />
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
