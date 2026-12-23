// Lab Developer: one place for the screens that demonstrate course material (Week 5–14): API
// conditions, sensors, location, push, state & lifecycle, performance, release readiness. They are demos,
// not features for users, so Profil and Pengaturan don't list them one by one. The list is src/models/lab.ts.
// Also here: which API server the app talks to, and whether this phone can reach it.
// Week 14: this screen and its demos don't exist in a production build (Stack.Protected in _layout.tsx).
// A preview build (APK for testing) can be pointed at the laptop running `npm run server` from here,
// without building again ("Server untuk pengujian").
// Opened from Pengaturan → Lab Developer.

import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useRequest } from '@/controllers/useRequest';
import { labPages } from '@/models/lab';
import { apiUrlSourceLabels } from '@/models/release';
import { api } from '@/services/api';
import { apiConfigReady, apiUrl, apiUrlSource } from '@/services/config';
import { colors, radius, spacing } from '@/theme';
import { focusRing } from '@/views/auth/focus';
import { TestServerCard } from '@/views/lab/TestServerCard';
import { InfoRow } from '@/views/profile/ProfileTabs';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { DataStatus } from '@/views/ui/DataStatus';
import { IconButton } from '@/views/ui/IconButton';
import { Screen } from '@/views/ui/Screen';

const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));

export default function LabScreen() {
  // GET / on the API: is the server reachable from this phone?
  const server = useRequest((signal) => api<{ status: string }>('/', { auth: false, signal, timeoutMs: 5_000 }), {
    isEmpty: () => false,
  });

  const [address, setAddress] = useState(apiUrl());
  const [source, setSource] = useState(apiUrlSource());

  const showCurrent = () => {
    setAddress(apiUrl());
    setSource(apiUrlSource());
  };
  useEffect(() => {
    apiConfigReady().then(showCurrent);
  }, []);

  return (
    <Screen
      header={
        <View style={styles.topBar}>
          <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
          <AppText variant="h1" color={colors.ink} accessibilityRole="header">
            Lab Developer
          </AppText>
        </View>
      }>
      <AppText variant="body" color={colors.textMuted}>
        Halaman di sini adalah demo materi Pemrograman Mobile, bukan fitur untuk pengguna, dan tidak ada di build production. Fitur Creativo
        sendiri ada di Beranda, Feed, Jaringan, Profil, dan Pengaturan.
      </AppText>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Server API
        </AppText>
        <View style={styles.card}>
          <InfoRow icon="server-outline" label="Alamat" value={address ?? 'Belum diatur'} />
          <InfoRow icon="git-branch-outline" label="Sumber" value={apiUrlSourceLabels[source]} />
          <View style={styles.statusRow}>
            <DataStatus
              status={server.status === 'loading' ? 'loading' : server.status === 'error' ? 'error' : 'success'}
              label={
                server.status === 'loading'
                  ? 'Memeriksa server…'
                  : server.status === 'error'
                    ? server.error?.code === 'api_url_missing'
                      ? 'Alamat server belum diatur'
                      : server.error?.kind === 'offline'
                        ? 'Tidak ada koneksi internet'
                        : 'Server tidak dapat dihubungi'
                    : 'Server terhubung'
              }
            />
            <Button label="Periksa" icon="refresh" size="sm" variant="secondary" onPress={server.retry} />
          </View>
        </View>

        <TestServerCard
          onChange={() => {
            showCurrent();
            server.retry();
          }}
        />
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Demo materi
        </AppText>
        {labPages.map((page) => (
          <Pressable
            key={page.route}
            accessibilityRole="button"
            accessibilityLabel={`${page.title}, ${page.weeks}`}
            accessibilityHint={page.description}
            onPress={() => router.push(page.route)}
            style={(state) => [styles.row, state.pressed && styles.pressed, focusRing(state)]}>
            <View style={styles.icon}>
              <Ionicons name={page.icon} size={20} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <View style={styles.titleRow}>
                <AppText variant="bodyStrong" color={colors.ink}>
                  {page.title}
                </AppText>
                <AppText variant="small" color={colors.textMuted}>
                  {page.weeks}
                </AppText>
              </View>
              <AppText variant="caption" color={colors.textMuted}>
                {page.description}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
          </Pressable>
        ))}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.7 },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: spacing.xs },
});
