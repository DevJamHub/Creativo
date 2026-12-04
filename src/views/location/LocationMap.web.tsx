// Week 10 · Task 02 on the web: react-native-maps only runs on Android and iOS, so the browser shows
// the same information as text, with a link to the position in OpenStreetMap.

import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, StyleSheet, View } from 'react-native';

import { formatCoordinates } from '@/models/location';
import { colors, radius, spacing } from '@/theme';
import type { LocationMapProps } from '@/views/location/LocationMap';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';

export function LocationMap({ reading, area }: LocationMapProps) {
  const target = reading ?? area.center;
  return (
    <View style={styles.wrap}>
      <Ionicons name="map-outline" size={32} color={colors.textMuted} />
      <AppText variant="bodyStrong" color={colors.ink} align="center">
        Peta tampil di aplikasi Android/iOS
      </AppText>
      <AppText variant="caption" color={colors.textMuted} align="center">
        Buka Creativo lewat Expo Go untuk melihat peta, marker, dan lingkaran area. Posisi saat ini: {formatCoordinates(target)}.
      </AppText>
      <Button
        label="Lihat di OpenStreetMap"
        icon="open-outline"
        size="sm"
        variant="secondary"
        onPress={() =>
          Linking.openURL(`https://www.openstreetmap.org/?mlat=${target.latitude}&mlon=${target.longitude}#map=16/${target.latitude}/${target.longitude}`)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
});
