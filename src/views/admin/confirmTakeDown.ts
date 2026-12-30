// Ask before an admin takes down someone's post or job: it can't be undone.
// Alert buttons don't exist on web, so the browser's confirm() is used there.

import { Alert, Platform } from 'react-native';

export function confirmTakeDown(what: 'karya' | 'lowongan', owner: string, onConfirm: () => void) {
  const title = `Hapus ${what} ini?`;
  const message = `${what === 'karya' ? 'Karya' : 'Lowongan'} milik ${owner} akan dihapus permanen dari Creativo.`;

  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: onConfirm },
  ]);
}
