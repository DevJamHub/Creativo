// Lokasi Saya (Week 10 · Location-Based Services, Sprint 08). After the server (REST API) and the
// motion sensors (Week 7), the data now comes from the phone's position, through expo-location.
//   Task 01  GPS location: permission → getCurrentPositionAsync → latitude, longitude, accuracy
//   Task 02  location on a map: Maps SDK (react-native-maps) with a marker, centred on the user
//   Task 03  location intelligence: reverse geocoding (address) and geofencing (enter/exit Kampus UMM)
// Battery: the position is only followed while "Pantau area" is on and this screen is visible.

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useLocation } from '@/controllers/useLocation';
import { formatCoordinate, trackingModes } from '@/models/location';
import { colors, radius, spacing } from '@/theme';
import { CoordinateCard } from '@/views/location/CoordinateCard';
import { GeofenceBanner, GeofenceCard } from '@/views/location/GeofenceCard';
import { LocationMap } from '@/views/location/LocationMap';
import { LocationPermissionCard } from '@/views/location/LocationPermissionCard';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';
import { IconButton } from '@/views/ui/IconButton';
import { LoadingState } from '@/views/ui/LoadingState';
import { Screen } from '@/views/ui/Screen';

const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));

export default function LocationScreen() {
  const location = useLocation();
  const { status, reading, banner } = location;

  return (
    <Screen
      header={
        <View style={styles.topBar}>
          <IconButton icon="arrow-back" accessibilityLabel="Kembali" size={40} onPress={back} />
          <AppText variant="h1" color={colors.ink} accessibilityRole="header">
            Lokasi Saya
          </AppText>
        </View>
      }>
      <AppText variant="body" color={colors.textMuted}>
        Creativo membaca posisi HP-mu lewat expo-location (GPS dan jaringan Wi-Fi/seluler), menampilkannya di peta, mencari alamatnya, dan
        memberi tahu saat kamu masuk atau keluar area Kampus UMM.
      </AppText>

      {status === 'checking' && <LoadingState label="Memeriksa izin dan GPS…" />}

      {(status === 'ask' || status === 'denied' || status === 'blocked' || status === 'services-off') && (
        <LocationPermissionCard
          status={status}
          onAllow={location.allow}
          onDeny={location.deny}
          onOpenSettings={location.openSettings}
          onRetry={location.retryCheck}
        />
      )}

      {status === 'ready' && (
        <>
          {/* Task 01 · GPS location */}
          <CoordinateCard reading={reading} address={location.address} addressLoading={location.addressLoading} />
          <Button
            label={reading ? 'Ambil lokasi lagi' : 'Ambil Lokasi'}
            icon="locate-outline"
            loading={location.locating}
            onPress={location.locate}
            accessibilityHint="Membaca posisi sekarang dari GPS"
          />
          {location.error && (
            <AppText variant="caption" color={colors.danger} accessibilityLiveRegion="polite">
              {location.error}
            </AppText>
          )}

          {/* Task 02 · map */}
          <View style={styles.section}>
            <AppText variant="overline" color={colors.textMuted}>
              Peta
            </AppText>
            <LocationMap reading={reading} area={location.area} inside={location.inside} />
            <AppText variant="caption" color={colors.textMuted}>
              Marker oranye = lokasimu, marker ungu = pusat area, lingkaran = batas area (hijau saat kamu di dalam). Tombol ◎ memusatkan peta
              ke lokasimu.
            </AppText>
          </View>

          {/* Task 03 · geofencing */}
          <View style={styles.section}>
            <AppText variant="overline" color={colors.textMuted}>
              Geofencing
            </AppText>
            {banner && <GeofenceBanner event={banner.event} title={banner.title} detail={banner.detail} onClose={location.dismissBanner} />}
            <GeofenceCard
              area={location.area}
              distance={location.distance}
              inside={location.inside}
              canUseMyLocation={reading !== null}
              watching={location.watching}
              tracking={location.tracking}
              mode={location.mode}
              log={location.log}
              onStart={location.startTracking}
              onStop={location.stopTracking}
              onModeChange={location.setMode}
              onRadiusChange={location.setRadius}
              onUseMyLocation={() => location.centerAreaOnMe(location.area.radiusM)}
              onReset={location.resetArea}
            />
          </View>

          {/* The flow behind the numbers */}
          <View style={styles.section}>
            <AppText variant="overline" color={colors.textMuted}>
              Alur data lokasi
            </AppText>
            <View style={styles.card}>
              {[
                ['Izin', 'foreground: hanya saat aplikasi dibuka'],
                ['Provider', 'expo-location → GPS + jaringan'],
                ['Hasil', 'latitude, longitude, accuracy'],
                ['Peta', 'react-native-maps: marker, kamera'],
                ['Alamat', 'reverse geocoding (geocoder HP)'],
                ['Geofence', `jarak ≤ radius → enter, keluar → exit · ${trackingModes[location.mode].label.toLowerCase()}`],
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
                  {reading ? `{\n  lat: ${formatCoordinate(reading.latitude)},\n  lng: ${formatCoordinate(reading.longitude)}\n}` : '{ belum ada lokasi }'}
                </AppText>
              </View>
              <AppText variant="caption" color={colors.textMuted}>
                Nilai yang sama dicetak di terminal Metro, misalnya{' '}
                <AppText variant="mono" color={colors.text}>
                  [lokasi] Lokasi saat ini: lat=-7.9215, lng=112.5974
                </AppText>
                .
              </AppText>
            </View>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  section: { gap: spacing.sm },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  flowRow: { flexDirection: 'row', gap: spacing.sm },
  flowStep: { width: 70, fontWeight: '700' },
  json: { padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
});
