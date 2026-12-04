// Week 10 · Task 02 Display Location on Map (Maps SDK Integration), Android and iOS.
// Maps SDK = react-native-maps: Google Maps on Android, Apple Maps on iOS. Expo Go already includes
// it, so no API key is needed while testing. The three main parts from the slide:
//   Map Component    <MapView>, the container of the map
//   Marker           <Marker>, the user's position ("Lokasi Saya"); <Circle> is the geofence area
//   Camera Position  initialRegion + animateToRegion(), which centre and zoom the map on the user
// The web has no react-native-maps; LocationMap.web.tsx is used there instead.

import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';

import { formatCoordinates, regionAround, UMM_CAMPUS, type GeofenceArea, type LocationReading } from '@/models/location';
import { colors, radius, spacing } from '@/theme';

export interface LocationMapProps {
  reading: LocationReading | null;
  area: GeofenceArea;
  inside: boolean | null;
}

/** How much of the map is visible around the user, edge to edge */
const USER_SPAN_M = 1_200;

export function LocationMap({ reading, area, inside }: LocationMapProps) {
  const map = useRef<MapView>(null);
  const hasReading = reading !== null;

  /** Camera position: centre on the user, or on the area before the first position arrives */
  const centerOnUser = () => {
    if (reading) map.current?.animateToRegion(regionAround(reading, USER_SPAN_M), 600);
  };

  // Centre the map once, when the first position arrives
  useEffect(() => {
    if (hasReading) centerOnUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the first position moves the camera by itself
  }, [hasReading]);

  const areaColor = inside ? colors.success : colors.violet;

  return (
    <View style={styles.wrap}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        initialRegion={regionAround(reading ?? UMM_CAMPUS.center, reading ? USER_SPAN_M : area.radiusM * 3)}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass
        accessibilityLabel={reading ? `Peta. Lokasi saya di ${formatCoordinates(reading)}` : 'Peta area kampus'}>
        <Circle
          center={area.center}
          radius={area.radiusM}
          strokeWidth={2}
          strokeColor={areaColor}
          fillColor={inside ? 'rgba(68, 131, 97, 0.15)' : 'rgba(144, 101, 176, 0.15)'}
        />
        <Marker coordinate={area.center} title={area.name} description={`Pusat area · radius ${area.radiusM} m`} pinColor={colors.violet} />
        {reading && <Marker coordinate={reading} title="Lokasi Saya" description={formatCoordinates(reading)} pinColor={colors.primary} />}
      </MapView>

      <Pressable
        onPress={centerOnUser}
        disabled={!reading}
        accessibilityRole="button"
        accessibilityLabel="Pusatkan peta ke lokasi saya"
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed, !reading && styles.fabDisabled]}>
        <Ionicons name="locate" size={22} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 300, borderRadius: radius.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceAlt },
  fab: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    boxShadow: '0px 2px 8px rgba(15, 15, 15, 0.15)',
  },
  fabPressed: { opacity: 0.7 },
  fabDisabled: { opacity: 0.4 },
});
