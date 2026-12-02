// Sensor Perangkat (Week 7 · From API to Device Sensor). Before, data came from a server (REST API);
// here it comes from the phone itself, through expo-sensors (Sensor API).
//   Task 01  connect to the accelerometer: permission → listener → X, Y, Z in the console and on screen
//   Task 02  show the data in real time: X/Y/Z cards, a chart of the last 6 seconds, what the values mean
//   Task 03  sensor interaction: a shake past the threshold vibrates the phone and changes the UI
// Gyroscope and magnetometer use the same flow. The camera, also a sensor, is used in Unggah karya.

import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSensor } from '@/controllers/useSensor';
import { DEMO_SHAKE, insightOf, sensors, STANDARD_GRAVITY, UPDATE_INTERVAL_MS, type SensorKind } from '@/models/sensor';
import { colors, radius, spacing } from '@/theme';
import { AxisCards } from '@/views/sensors/AxisCards';
import { PermissionCard } from '@/views/sensors/PermissionCard';
import { SensorChart } from '@/views/sensors/SensorChart';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { IconButton } from '@/views/ui/IconButton';
import { LoadingState } from '@/views/ui/LoadingState';
import { Screen } from '@/views/ui/Screen';
import { SegmentedControl } from '@/views/ui/SegmentedControl';

const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));

const thresholdText = `${DEMO_SHAKE.thresholdG.toString().replace('.', ',')} g (${(DEMO_SHAKE.thresholdG * STANDARD_GRAVITY).toFixed(1).replace('.', ',')} m/s²)`;

export default function SensorsScreen() {
  const [kind, setKind] = useState<SensorKind>('accelerometer');
  const info = sensors[kind];
  const sensor = useSensor(kind);
  const { status, reading, history, shake } = sensor;
  const running = status === 'active' || status === 'paused';
  const insight = reading ? insightOf(kind, reading) : null;

  return (
    <Screen
      header={
        <View style={styles.topBar}>
          <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
          <AppText variant="h1" color={colors.ink} accessibilityRole="header">
            Sensor Perangkat
          </AppText>
        </View>
      }>
      <AppText variant="body" color={colors.textMuted}>
        Data di halaman ini tidak datang dari server, tetapi dari sensor HP-mu lewat expo-sensors (Sensor API). Gerakkan, putar, atau
        goyangkan HP untuk melihat nilainya berubah secara real-time.
      </AppText>

      <SegmentedControl<SensorKind>
        segments={[
          { value: 'accelerometer', label: 'Accelerometer' },
          { value: 'gyroscope', label: 'Gyroscope' },
          { value: 'magnetometer', label: 'Magnetometer' },
        ]}
        value={kind}
        onChange={setKind}
      />

      {status === 'checking' && <LoadingState label="Memeriksa sensor…" />}

      {(status === 'ask' || status === 'denied' || status === 'blocked' || status === 'unavailable') && (
        <PermissionCard status={status} info={info} onAllow={sensor.allow} onDeny={sensor.deny} onOpenSettings={sensor.openSettings} />
      )}

      {running && (
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.sensorIcon}>
              <Ionicons name={info.icon} size={22} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <AppText variant="h3" color={colors.ink}>
                {info.label}
              </AppText>
              <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
                {info.detects}
              </AppText>
            </View>
            <View style={[styles.pill, { backgroundColor: status === 'active' ? colors.successSoft : colors.surfaceAlt }]}>
              <View style={[styles.dot, { backgroundColor: status === 'active' ? colors.success : colors.textSubtle }]} />
              <AppText variant="small" color={colors.text}>
                {status === 'active' ? 'Sensor aktif' : 'Dijeda'}
              </AppText>
            </View>
          </View>

          <AxisCards info={info} reading={reading} />
          <SensorChart history={history} unit={info.unit} />

          {insight && (
            <View style={styles.insight} accessible accessibilityLabel={`${insight.label}: ${insight.value}. ${insight.detail}`}>
              <AppText variant="overline" color={colors.textMuted}>
                {insight.label}
              </AppText>
              <AppText variant="bodyStrong" color={colors.ink}>
                {insight.value}
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {insight.detail}
              </AppText>
            </View>
          )}

          <Button
            label={status === 'active' ? 'Jeda sensor' : 'Lanjutkan'}
            icon={status === 'active' ? 'pause' : 'play'}
            variant="secondary"
            size="sm"
            onPress={status === 'active' ? sensor.pause : sensor.resume}
            accessibilityHint={status === 'active' ? 'Melepas listener, sensor berhenti dibaca' : 'Memasang listener lagi'}
          />
        </View>
      )}

      {/* Task 03 · Sensor interaction */}
      {running && kind === 'accelerometer' && (
        <View style={[styles.card, shake.detected && styles.shakeCard]} accessibilityLiveRegion="assertive">
          <View style={styles.cardHead}>
            <View style={[styles.sensorIcon, shake.detected && styles.shakeIcon]}>
              <Ionicons name={shake.detected ? 'phone-portrait' : 'phone-portrait-outline'} size={22} color={shake.detected ? colors.onPrimary : colors.primary} />
            </View>
            <View style={styles.flex}>
              <AppText variant="h3" color={shake.detected ? colors.primaryDark : colors.ink}>
                {shake.detected ? 'Goyang terdeteksi!' : status === 'active' ? 'Siap mendeteksi…' : 'Deteksi dijeda'}
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                Goyangan terhitung: {shake.count}
              </AppText>
            </View>
          </View>
          <AppText variant="caption" color={colors.textMuted}>
            Goyangkan HP. Jika total percepatan melewati {thresholdText}, HP bergetar dan status ini berubah. Di Beranda, goyangan membuka
            profil profesional acak (bisa dimatikan di Pengaturan).
          </AppText>
        </View>
      )}

      {/* The flow behind the numbers */}
      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Alur data sensor
        </AppText>
        <View style={styles.card}>
          {[
            ['Sensor API', `expo-sensors · ${info.label}`],
            ['Listener', `addListener, data setiap ${UPDATE_INTERVAL_MS} ms`],
            ['Proses', `filter → ${info.unit} → 2 desimal`],
            ['UI', 'kartu X/Y/Z, grafik, status'],
          ].map(([step, detail]) => (
            <View key={step} style={styles.flowRow}>
              <AppText variant="caption" color={colors.textMuted} style={styles.flowStep}>
                {step}
              </AppText>
              <AppText variant="caption" color={colors.text} style={styles.flex}>
                {detail}
              </AppText>
            </View>
          ))}
          <View style={styles.json}>
            <AppText variant="mono" color={colors.ink} selectable>
              {reading
                ? `{ "x": ${reading.x.toFixed(2)}, "y": ${reading.y.toFixed(2)}, "z": ${reading.z.toFixed(2)},\n  "timestamp": ${reading.timestamp} }`
                : '{ belum ada data }'}
            </AppText>
          </View>
          <AppText variant="caption" color={colors.textMuted}>
            Nilai yang sama dicetak di terminal Metro, misalnya{' '}
            <AppText variant="mono" color={colors.text}>
              Accelerometer: x=0.42, y=9.81, z=0.15
            </AppText>
            .
          </AppText>
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="overline" color={colors.textMuted}>
          Sensor lain di Creativo
        </AppText>
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.sensorIcon}>
              <Ionicons name="camera-outline" size={22} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong" color={colors.ink}>
                Kamera
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                Dipakai di Unggah karya. Izin kamera diminta saat kamu menekan “Ambil foto dengan kamera”.
              </AppText>
            </View>
          </View>
          <Button label="Buka Unggah karya" icon="camera-outline" variant="secondary" size="sm" onPress={() => router.push('/upload')} />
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
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sensorIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 28, paddingHorizontal: spacing.sm, borderRadius: radius.pill },
  dot: { width: 8, height: 8, borderRadius: 4 },
  insight: { gap: 2, padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
  shakeCard: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  shakeIcon: { backgroundColor: colors.primary },
  flowRow: { flexDirection: 'row', gap: spacing.sm },
  flowStep: { width: 84, fontWeight: '700' },
  json: { padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
});
