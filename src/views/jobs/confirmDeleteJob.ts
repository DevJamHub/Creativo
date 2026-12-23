// Ask before deleting a job. Alert buttons don't exist on web, so the browser's confirm() is used there.
// Closing a job (it can be reopened) needs no question; deleting can't be undone.

import { Alert, Platform } from 'react-native';

export function confirmDeleteJob(onConfirm: () => void) {
  const title = 'Hapus lowongan?';
  const message = 'Lowongan ini akan dihapus permanen. Kalau hanya ingin berhenti menerima pelamar, pilih "Tutup lowongan".';

  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: onConfirm },
  ]);
}
