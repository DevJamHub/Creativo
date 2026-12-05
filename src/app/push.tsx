// Notifikasi Push (Week 11 · Push Notification, Sprint 09). Creativo becomes a "connected app":
// the server can reach the user even while the app is in the background or closed.
//   Task 01  register device: permission → Expo Push Token → token saved on the server (POST /devices)
//   Task 02  send push: the server sends { title, body, data } through the Expo Push Service
//   Task 03  handle response: the tap is read in PushProvider, which opens the screen named in data
// The state lives in controllers/PushProvider.tsx, so taps are handled on every screen.

import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { usePush } from '@/controllers/PushProvider';
import type { IconName } from '@/models/icon';
import { destinationLabel, lifecycleLabel, maskPushToken, testTargets, tokenProblemText, type TestTarget } from '@/models/push';
import { openAppSettings } from '@/services/sensor.service';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { IconButton } from '@/views/ui/IconButton';
import { Screen } from '@/views/ui/Screen';
import { SegmentedControl } from '@/views/ui/SegmentedControl';

const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));
const time = (ms: number) => new Date(ms).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

type StepState = 'done' | 'waiting' | 'failed';

function Step({ n, title, detail, state }: { n: number; title: string; detail: string; state: StepState }) {
  const look: Record<StepState, { icon: IconName; color: string }> = {
    done: { icon: 'checkmark-circle', color: colors.success },
    waiting: { icon: 'ellipse-outline', color: colors.textSubtle },
    failed: { icon: 'close-circle', color: colors.danger },
  };
  return (
    <View style={styles.step} accessible accessibilityLabel={`Langkah ${n}, ${title}: ${detail}`}>
      <Ionicons name={look[state].icon} size={22} color={look[state].color} />
      <View style={styles.flex}>
        <AppText variant="bodyStrong" color={colors.ink}>
          {n}. {title}
        </AppText>
        <AppText variant="caption" color={colors.textMuted} selectable>
          {detail}
        </AppText>
      </View>
    </View>
  );
}

export default function PushScreen() {
  const push = usePush();
  const { permission, token, problem, registered, busy, error, log } = push;
  const [target, setTarget] = useState<TestTarget>('notifications');
  const [delayed, setDelayed] = useState<'now' | 'later'>('now');
  const [result, setResult] = useState<string | null>(null);

  const delay = delayed === 'later' ? 10 : 0;
  const canUseServer = registered;
  const localOnly = problem === 'expo-go-android';

  const send = async (local: boolean) => {
    setResult(null);
    setResult(await push.sendTest(target, { local, delay }));
  };

  const permissionDetail =
    permission === 'granted'
      ? 'Diizinkan: Creativo boleh menampilkan notifikasi.'
      : permission === 'blocked'
        ? 'Diblokir. Buka Pengaturan HP → Notifikasi → Expo Go/Creativo → Izinkan.'
        : permission === 'denied'
          ? 'Ditolak: notifikasi tidak akan muncul.'
          : 'Belum ditanyakan.';

  return (
    <Screen
      header={
        <View style={styles.topBar}>
          <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
          <AppText variant="h1" color={colors.ink} accessibilityRole="header">
            Notifikasi Push
          </AppText>
        </View>
      }>
      <AppText variant="body" color={colors.textMuted}>
        Dengan push notification, server Creativo bisa memberi tahu kamu saat karyamu disukai, dikomentari, ada pengikut baru, atau pesan masuk,
        meskipun aplikasi sedang di belakang atau ditutup.
      </AppText>

      {/* Task 01 · Register device */}
      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Task 01 · Daftarkan perangkat
        </AppText>
        <View style={styles.card}>
          <Step n={1} title="Izin notifikasi" detail={permissionDetail} state={permission === 'granted' ? 'done' : permission === 'blocked' || permission === 'denied' ? 'failed' : 'waiting'} />
          <Step
            n={2}
            title="Perangkat terdaftar di Expo"
            detail={token ? 'Expo Push Service mengenali HP ini.' : problem ? tokenProblemText[problem] : 'Menunggu izin.'}
            state={token ? 'done' : problem ? 'failed' : 'waiting'}
          />
          <Step n={3} title="Push token" detail={token ?? '–'} state={token ? 'done' : problem ? 'failed' : 'waiting'} />
          <Step
            n={4}
            title="Token tersimpan di server"
            detail={registered && token ? `POST /devices ✓ · ${maskPushToken(token)} terhubung ke akunmu` : 'Belum dikirim ke server.'}
            state={registered ? 'done' : 'waiting'}
          />

          {permission === 'blocked' ? (
            <Button label="Buka Pengaturan" icon="settings-outline" variant="secondary" onPress={openAppSettings} />
          ) : (
            !registered && (
              <Button
                label={permission === 'granted' ? 'Daftarkan ulang perangkat' : 'Aktifkan notifikasi'}
                icon="notifications-outline"
                loading={busy}
                onPress={push.enable}
                accessibilityHint="Meminta izin notifikasi, mengambil push token, lalu mengirimnya ke server"
              />
            )
          )}
        </View>
      </View>

      {/* Task 02 · Send push */}
      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Task 02 · Kirim notifikasi dari server
        </AppText>
        <View style={styles.card}>
          <AppText variant="caption" color={colors.textMuted}>
            Saat ditekan, notifikasi akan membuka:
          </AppText>
          <SegmentedControl<TestTarget>
            segments={(Object.keys(testTargets) as TestTarget[]).map((value) => ({ value, label: testTargets[value].label }))}
            value={target}
            onChange={setTarget}
          />
          <SegmentedControl<'now' | 'later'>
            segments={[
              { value: 'now', label: 'Kirim sekarang' },
              { value: 'later', label: '10 detik lagi' },
            ]}
            value={delayed}
            onChange={setDelayed}
          />
          <View style={styles.preview}>
            <AppText variant="bodyStrong" color={colors.ink}>
              {testTargets[target].title}
            </AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {testTargets[target].body}
            </AppText>
          </View>
          {delayed === 'later' && (
            <AppText variant="caption" color={colors.text}>
              Setelah menekan tombol, keluar ke layar Home (background) atau tutup Creativo dari app switcher (terminated) sebelum 10 detik.
            </AppText>
          )}
          <Button
            label="Kirim dari server"
            icon="paper-plane-outline"
            loading={busy}
            disabled={!canUseServer}
            onPress={() => send(false)}
            accessibilityHint="Server mengirim notifikasi lewat Expo Push Service ke HP ini"
          />
          {localOnly && (
            <Button label="Tampilkan notifikasi uji lokal" icon="phone-portrait-outline" variant="secondary" loading={busy} onPress={() => send(true)} />
          )}
          {result && (
            <AppText variant="caption" color={colors.success} accessibilityLiveRegion="polite">
              {result}
            </AppText>
          )}
          {error && (
            <AppText variant="caption" color={colors.danger} accessibilityLiveRegion="polite">
              {error}
            </AppText>
          )}
          <AppText variant="caption" color={colors.textMuted}>
            Notifikasi juga dikirim otomatis oleh server saat ada yang menyukai atau mengomentari karyamu, membalas komentarmu, mengikutimu, atau
            mengirim pesan.
          </AppText>
        </View>
      </View>

      {/* Task 03 · Handle response */}
      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Task 03 · Riwayat notifikasi
        </AppText>
        <View style={styles.card}>
          {log.length === 0 ? (
            <AppText variant="caption" color={colors.textMuted}>
              Belum ada notifikasi. Kirim notifikasi uji, lalu tekan notifikasinya: Creativo membaca data payload dan membuka halaman tujuan.
            </AppText>
          ) : (
            log.map((entry) => (
              <View key={entry.key} style={styles.logRow}>
                <Ionicons
                  name={entry.kind === 'tapped' ? 'hand-left-outline' : 'notifications-outline'}
                  size={18}
                  color={entry.kind === 'tapped' ? colors.primary : colors.sky}
                />
                <View style={styles.flex}>
                  <AppText variant="bodyStrong" color={colors.ink}>
                    {entry.kind === 'tapped' ? 'Ditekan' : 'Diterima'} · {entry.title}
                  </AppText>
                  <AppText variant="caption" color={colors.textMuted}>
                    {lifecycleLabel[entry.state]}
                    {entry.kind === 'tapped' ? ` → buka ${destinationLabel(entry.data)}` : ''}
                  </AppText>
                  <AppText variant="mono" color={colors.text}>
                    data: {JSON.stringify(entry.data)}
                  </AppText>
                </View>
                <AppText variant="small" color={colors.textMuted}>
                  {time(entry.at)}
                </AppText>
              </View>
            ))
          )}
          {log.length > 0 && <Button label="Bersihkan riwayat" variant="ghost" size="sm" onPress={push.clearLog} />}
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Alur
        </AppText>
        <View style={styles.card}>
          <AppText variant="mono" color={colors.text}>
            {'Server Creativo\n  → Expo Push Service\n  → Apple (APNs) / Google (FCM)\n  → sistem operasi HP\n  → notifikasi tampil\n  → ditekan → data.screen\n  → halaman tujuan'}
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  section: { gap: spacing.sm },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  preview: { gap: 2, padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt, borderLeftWidth: 3, borderLeftColor: colors.primary },
  logRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingVertical: spacing.xxs },
});
