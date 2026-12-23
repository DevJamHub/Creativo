// State & Lifecycle (Week 12 · Sprint 10). Shows, on one screen, the three things the sprint asks for:
//   Task 01  global state   the profile lives in ONE place (AuthProvider, Context API); Beranda, Profil
//                           and Pengaturan all read it, so an edit shows everywhere at once
//   Task 02  persistence    preferences are saved in AsyncStorage and read back when the app starts
//                           (hydration), so they survive closing the app
//   Task 03  app lifecycle  one AppState listener (AppLifecycleProvider) records every change; polling
//                           pauses in the background and refreshes on return
// Opened from Pengaturan → Lab Developer → State & Lifecycle.

import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppLifecycle } from '@/controllers/AppLifecycleProvider';
import { useAuthContext } from '@/controllers/AuthProvider';
import { usePreferences, type TextSize } from '@/controllers/PreferencesProvider';
import type { IconName } from '@/models/icon';
import { describeChange, formatDuration, statusLabel } from '@/models/lifecycle';
import { localKeys, localStore } from '@/services/storage';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';
import { Avatar } from '@/views/ui/Avatar';
import { Button } from '@/views/ui/Button';
import { IconButton } from '@/views/ui/IconButton';
import { Screen } from '@/views/ui/Screen';
import { SegmentedControl } from '@/views/ui/SegmentedControl';

const back = () => (router.canGoBack() ? router.back() : router.replace('/lab'));
const clock = (ms: number) => new Date(ms).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const feedLabels: Record<string, string> = { forYou: 'Untukmu', following: 'Diikuti', field: 'Bidangku' };

function Row({ icon, label, value, note }: { icon: IconName; label: string; value: string; note?: string }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}${note ? `, ${note}` : ''}`}>
      <Ionicons name={icon} size={18} color={colors.sky} />
      <View style={styles.flex}>
        <AppText variant="caption" color={colors.textMuted}>
          {label}
        </AppText>
        {note ? (
          <AppText variant="small" color={colors.textSubtle}>
            {note}
          </AppText>
        ) : null}
      </View>
      <AppText variant="bodyStrong" color={colors.ink}>
        {value}
      </AppText>
    </View>
  );
}

function Section({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="overline" color={colors.textMuted}>
        {kicker}
      </AppText>
      <View style={styles.card}>
        <AppText variant="h3" color={colors.ink}>
          {title}
        </AppText>
        {children}
      </View>
    </View>
  );
}

export default function AppStateScreen() {
  const { profile, user, isAuthenticated } = useAuthContext();
  const { hydration, savedNow, textSize, setTextSize, shakeToDiscover, motionAccess } = usePreferences();
  const lifecycle = useAppLifecycle();
  const name = profile?.full_name || user?.email?.split('@')[0] || 'Akun';

  // The last feed tab is saved by the Feed screen itself; read it again whenever this screen is shown
  const [feedView, setFeedView] = useState<string | null>(null);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      localStore.get<string | null>(localKeys.feedView, null).then((saved) => {
        if (active) setFeedView(saved);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  /** Where the value on screen came from: changed just now, restored at launch, or the default */
  const origin = (saved: boolean | undefined, changedNow = false) =>
    changedNow
      ? 'baru disimpan ke penyimpanan, dipulihkan saat aplikasi dibuka lagi'
      : saved
        ? 'dipulihkan dari penyimpanan saat aplikasi dibuka'
        : 'nilai bawaan (belum pernah disimpan)';
  const lastReturn = lifecycle.history.find((e) => e.awayMs !== null);

  return (
    <Screen
      header={
        <View style={styles.topBar}>
          <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
          <AppText variant="h1" color={colors.ink} accessibilityRole="header">
            State & Lifecycle
          </AppText>
        </View>
      }>
      <AppText variant="body" color={colors.textMuted}>
        Bukti Sprint 10: data tetap konsisten saat berpindah halaman, tetap ada setelah aplikasi ditutup, dan aplikasi merespons saat
        pindah ke background lalu kembali.
      </AppText>

      {/* Task 01 · Global state */}
      <Section kicker="Task 01 · Global state" title="Satu sumber data profil">
        <View style={styles.row}>
          <Avatar uri={profile?.avatar_url} name={name} size={44} />
          <View style={styles.flex}>
            <AppText variant="bodyStrong" color={colors.ink}>
              {name}
            </AppText>
            <AppText variant="caption" color={colors.textMuted}>
              Sumber: AuthProvider (Context API) · GET/PATCH /auth/me
            </AppText>
          </View>
        </View>
        <View style={styles.readers}>
          {[
            ['home-outline', 'Beranda', `“Halo, ${name.split(' ')[0]}”`],
            ['person-outline', 'Profil', name],
            ['settings-outline', 'Pengaturan → Akun', name],
          ].map(([icon, where, shows]) => (
            <View key={where} style={styles.reader}>
              <Ionicons name={icon as IconName} size={16} color={colors.violet} />
              <AppText variant="caption" color={colors.text} style={styles.flex}>
                {where}
              </AppText>
              <AppText variant="caption" color={colors.ink} numberOfLines={1}>
                {shows}
              </AppText>
            </View>
          ))}
        </View>
        <AppText variant="caption" color={colors.textMuted}>
          Ubah nama depan di Edit Profil (Beranda hanya menampilkan nama depan), lalu buka Beranda dan Pengaturan: semuanya menampilkan nama yang sama tanpa dimuat ulang.
        </AppText>
        <Button label="Ubah nama di Edit Profil" icon="create-outline" variant="secondary" size="sm" onPress={() => router.push('/edit-profile')} />
      </Section>

      {/* Task 02 · Persistence */}
      <Section kicker="Task 02 · Persistence" title="Data yang bertahan setelah aplikasi ditutup">
        <AppText variant="caption" color={colors.textMuted}>
          {hydration
            ? `Hydration: dibaca dari AsyncStorage saat aplikasi dibuka pukul ${clock(hydration.at)} (${hydration.ms} ms), lalu dimasukkan kembali ke state.`
            : 'Membaca penyimpanan…'}
        </AppText>
        <Row icon="text-outline" label="Ukuran teks" value={textSize === 'large' ? 'Besar' : 'Normal'} note={origin(hydration?.saved.textSize, savedNow.textSize)} />
        <Row icon="phone-portrait-outline" label="Goyang & Temukan" value={shakeToDiscover ? 'Aktif' : 'Mati'} note={origin(hydration?.saved.shakeToDiscover, savedNow.shakeToDiscover)} />
        <Row
          icon="pulse-outline"
          label="Akses sensor"
          value={motionAccess === 'allowed' ? 'Diizinkan' : motionAccess === 'denied' ? 'Ditolak' : 'Belum ditanya'}
          note={origin(hydration?.saved.motionAccess, savedNow.motionAccess)}
        />
        <Row icon="albums-outline" label="Tab feed terakhir" value={feedView ? (feedLabels[feedView] ?? feedView) : 'Untukmu'} note={origin(feedView !== null)} />
        <Row icon="key-outline" label="Sesi login (SecureStore)" value={isAuthenticated ? 'Tersimpan' : 'Tidak ada'} note="token JWT terenkripsi, login tidak perlu diulang" />

        <AppText variant="bodyStrong" color={colors.ink}>
          Coba sekarang
        </AppText>
        <SegmentedControl<TextSize>
          segments={[
            { value: 'normal', label: 'Teks normal' },
            { value: 'large', label: 'Teks besar' },
          ]}
          value={textSize}
          onChange={setTextSize}
        />
        <AppText variant="caption" color={colors.textMuted}>
          Pilih Teks besar, tutup Creativo dari app switcher, lalu buka lagi: teks tetap besar dan baris di atas menjadi “dipulihkan dari
          penyimpanan”. Data sementara seperti isi kolom pencarian sengaja tidak disimpan.
        </AppText>
      </Section>

      {/* Task 03 · App lifecycle */}
      <Section kicker="Task 03 · App lifecycle" title="Respons terhadap AppState">
        <View style={[styles.status, { backgroundColor: lifecycle.foreground ? colors.successSoft : colors.amberSoft }]}>
          <View style={[styles.dot, { backgroundColor: lifecycle.foreground ? colors.success : colors.amber }]} />
          <AppText variant="bodyStrong" color={colors.ink}>
            {statusLabel[lifecycle.status]}
          </AppText>
        </View>
        <Row icon="rocket-outline" label="Aplikasi dibuka (launch)" value={clock(lifecycle.launchedAt)} />
        <Row icon="refresh-outline" label="Kembali ke foreground" value={`${lifecycle.resumes} kali`} />
        <Row
          icon="time-outline"
          label="Terakhir di background"
          value={lastReturn?.awayMs != null ? formatDuration(lastReturn.awayMs) : '–'}
        />
        <Row
          icon="sync-outline"
          label="Polling pesan & notifikasi"
          value={lifecycle.foreground ? 'Berjalan' : 'Dijeda'}
          note="dijeda di background, dimuat ulang saat kembali"
        />

        <AppText variant="overline" color={colors.textMuted}>
          Riwayat perubahan
        </AppText>
        {lifecycle.history.length === 0 ? (
          <AppText variant="caption" color={colors.textMuted}>
            Belum ada perubahan. Keluar ke layar Home sebentar, lalu buka Creativo lagi.
          </AppText>
        ) : (
          lifecycle.history.map((entry) => (
            <View key={`${entry.at}-${entry.to}`} style={styles.reader}>
              <Ionicons name={entry.to === 'active' ? 'enter-outline' : 'exit-outline'} size={16} color={entry.to === 'active' ? colors.success : colors.amber} />
              <AppText variant="caption" color={colors.text} style={styles.flex}>
                {describeChange(entry)}
              </AppText>
              <AppText variant="small" color={colors.textMuted}>
                {clock(entry.at)}
              </AppText>
            </View>
          ))
        )}

        <View style={styles.code}>
          <AppText variant="mono" color={colors.text} selectable>
            {"const subscription = AppState.addEventListener(\n  'change', (next) => { … }\n);\n// cleanup\nsubscription.remove();"}
          </AppText>
        </View>
        <AppText variant="caption" color={colors.textMuted}>
          Hanya ada satu listener untuk seluruh aplikasi (AppLifecycleProvider), dan listener itu dilepas lagi saat tidak dipakai, jadi tidak
          ada listener ganda.
        </AppText>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  section: { gap: spacing.sm },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  readers: { gap: spacing.xxs, padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.violetSoft },
  reader: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, padding: spacing.sm, borderRadius: radius.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  code: { padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
});
