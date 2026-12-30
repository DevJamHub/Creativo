// Ask before putting the demo data back: everything added on this device is lost.
// Alert buttons don't exist on web, so the browser's confirm() is used there.

import { Alert, Platform } from 'react-native';

export function confirmResetData(onConfirm: () => void) {
  const title = 'Pulihkan data demo?';
  const message = 'Akun, karya, pesan, dan perubahan lain yang kamu buat di perangkat ini akan dihapus. Kamu akan keluar dan bisa masuk lagi dengan akun demo.';

  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Pulihkan', style: 'destructive', onPress: onConfirm },
  ]);
}
