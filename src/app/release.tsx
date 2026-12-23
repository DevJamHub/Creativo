// Kesiapan Rilis (Week 14 · Production Readiness & Release Engineering, Sprint 12). The release
// candidate checks itself, from what the running app knows:
//   identity      name, application ID, version, build number (services/appInfo.ts)
//   checks        environment, debug mode, API address (HTTPS in production), Lab hidden in production,
//                 application ID and build number of an installed build (releaseChecks in models/release.ts)
//   error demo    "Simulasikan crash" makes this screen throw while rendering, so the ErrorBoundary in
//                 _layout.tsx shows CrashScreen; invalid responses are tried on Uji Kondisi API
// Open it on the preview build (APK): in Expo Go most checks only say how a release build should look.
// Opened from Pengaturan → Lab Developer → Kesiapan Rilis.

import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { IconName } from '@/models/icon';
import { appEnvLabels, releaseChecks, summarizeChecks, type CheckStatus } from '@/models/release';
import { appIdentity, runtime, runtimeLabels, versionLabel } from '@/services/appInfo';
import { APP_ENV, LAB_ENABLED, apiConfigReady, apiUrl, apiUrlSource } from '@/services/config';
import { colors, radius, spacing } from '@/theme';
import { InfoRow } from '@/views/profile/ProfileTabs';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { IconButton } from '@/views/ui/IconButton';
import { Screen } from '@/views/ui/Screen';

const back = () => (router.canGoBack() ? router.back() : router.replace('/lab'));

const looks: Record<CheckStatus, { icon: IconName; color: string; label: string }> = {
  pass: { icon: 'checkmark-circle', color: colors.success, label: 'Lulus' },
  warn: { icon: 'alert-circle', color: colors.amber, label: 'Peringatan' },
  fail: { icon: 'close-circle', color: colors.danger, label: 'Gagal' },
  info: { icon: 'information-circle', color: colors.sky, label: 'Info' },
};

/** Throws while rendering when armed: the "unexpected state" the ErrorBoundary has to catch */
function CrashOnRender({ armed }: { armed: boolean }) {
  if (armed) throw new Error('Simulasi Week 14: komponen menerima kondisi di luar alur normal.');
  return null;
}

export default function ReleaseScreen() {
  const [api, setApi] = useState({ url: apiUrl(), source: apiUrlSource() });
  const [crash, setCrash] = useState(false);

  useEffect(() => {
    apiConfigReady().then(() => setApi({ url: apiUrl(), source: apiUrlSource() }));
  }, []);

  const checks = releaseChecks({
    env: APP_ENV,
    isDev: __DEV__,
    runtime,
    apiUrl: api.url,
    apiSource: api.source,
    applicationId: appIdentity.applicationId,
    expectedApplicationId: appIdentity.expectedApplicationId,
    version: appIdentity.version,
    buildNumber: appIdentity.buildNumber,
    labVisible: LAB_ENABLED,
  });
  const count = summarizeChecks(checks);

  return (
    <Screen
      header={
        <View style={styles.topBar}>
          <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
          <AppText variant="h1" color={colors.ink} accessibilityRole="header">
            Kesiapan Rilis
          </AppText>
        </View>
      }>
      <CrashOnRender armed={crash} />
      <AppText variant="body" color={colors.textMuted}>
        Aplikasi memeriksa dirinya sendiri sebelum dirilis: identitas, environment, konfigurasi, dan penanganan error. Hasilnya paling bermakna
        saat dibuka di build preview (APK), karena di Expo Go identitas dan mode debug-nya milik Expo Go.
      </AppText>

      <View style={styles.summary} accessible accessibilityLabel={`${count.pass} lulus, ${count.warn} peringatan, ${count.fail} gagal, ${count.info} info`}>
        {(['pass', 'warn', 'fail', 'info'] as const).map((status) => (
          <View key={status} style={styles.summaryItem}>
            <Ionicons name={looks[status].icon} size={18} color={looks[status].color} />
            <AppText variant="h3" color={colors.ink}>
              {count[status]}
            </AppText>
            <AppText variant="small" color={colors.textMuted}>
              {looks[status].label}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Identitas aplikasi
        </AppText>
        <View style={styles.card}>
          <InfoRow icon="apps-outline" label="Nama" value={appIdentity.name} />
          <InfoRow icon="finger-print-outline" label="Application ID (terpasang)" value={appIdentity.applicationId ?? '—'} />
          <InfoRow icon="document-text-outline" label="Application ID (app.json)" value={appIdentity.expectedApplicationId ?? '—'} />
          <InfoRow icon="pricetag-outline" label="Versi" value={versionLabel} />
          <InfoRow icon="layers-outline" label="Environment" value={appEnvLabels[APP_ENV]} />
          <InfoRow icon="phone-portrait-outline" label="Berjalan di" value={runtimeLabels[runtime]} />
          <InfoRow icon="server-outline" label="API" value={api.url ?? 'Belum diatur'} />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Pemeriksaan otomatis
        </AppText>
        {checks.map((check) => (
          <View key={check.id} style={styles.check} accessible accessibilityLabel={`${check.title}: ${looks[check.status].label}. ${check.detail}`}>
            <Ionicons name={looks[check.status].icon} size={22} color={looks[check.status].color} />
            <View style={styles.flex}>
              <AppText variant="bodyStrong" color={colors.ink}>
                {check.title}
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {check.detail}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Error handling
        </AppText>
        <View style={styles.card}>
          <AppText variant="bodyStrong" color={colors.ink}>
            Unexpected state
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            Halaman ini sengaja dibuat error saat dirender. ErrorBoundary menangkapnya dan menampilkan pesan yang aman beserta tombol Coba lagi,
            bukan layar kosong. Detail teknis hanya tampil di mode development.
          </AppText>
          <Button label="Simulasikan crash" icon="bug-outline" variant="secondary" onPress={() => setCrash(true)} />
        </View>
        <View style={styles.card}>
          <AppText variant="bodyStrong" color={colors.ink}>
            Network timeout · API failure · Invalid response
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            Dicoba di Uji Kondisi API: Timeout, 500/503, HTML bukan JSON, dan Format salah. Setiap skenario menampilkan pesan yang jelas dan
            tombol Coba Lagi.
          </AppText>
          <Button label="Buka Uji Kondisi API" icon="flask-outline" variant="secondary" onPress={() => router.push('/api-lab')} />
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
  summary: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xxs,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  check: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
