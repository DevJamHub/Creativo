// Week 14 · "Server untuk pengujian": points a preview build (APK) at the laptop running `npm run server`
// without building again (the laptop's address changes with every Wi-Fi). Shown on Lab Developer, and on
// Welcome in a preview build, because before login the app can't reach Lab Developer yet.
// Never in production: the card isn't drawn there, and setApiUrlOverride() refuses.

import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { apiUrlSourceLabels } from '@/models/release';
import { apiConfigReady, apiUrl, apiUrlSource, setApiUrlOverride } from '@/services/config';
import { colors, radius, spacing } from '@/theme';
import { AuthInput } from '@/views/auth/AuthInput';
import { InfoRow } from '@/views/profile/ProfileTabs';
import { AppText } from '@/views/ui/AppText';
import { Button } from '@/views/ui/Button';

interface TestServerCardProps {
  /** Also show which server the app uses now (Lab Developer shows it in its own card) */
  showCurrent?: boolean;
  /** After the address changed */
  onChange?: () => void;
}

export function TestServerCard({ showCurrent, onChange }: TestServerCardProps) {
  const [current, setCurrent] = useState({ url: apiUrl(), source: apiUrlSource() });
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | undefined>();

  const refresh = () => setCurrent({ url: apiUrl(), source: apiUrlSource() });
  useEffect(() => {
    apiConfigReady().then(refresh);
  }, []);

  async function save() {
    if (!(await setApiUrlOverride(draft))) {
      setError('Tulis alamat lengkap, misalnya http://alamat-laptop:4000');
      return;
    }
    setDraft('');
    setError(undefined);
    refresh();
    onChange?.();
  }

  async function reset() {
    await setApiUrlOverride(null);
    refresh();
    onChange?.();
  }

  return (
    <View style={styles.card}>
      {showCurrent && (
        <>
          <InfoRow icon="server-outline" label="Server saat ini" value={current.url ?? 'Belum diatur'} />
          <InfoRow icon="git-branch-outline" label="Sumber" value={apiUrlSourceLabels[current.source]} />
        </>
      )}
      <AuthInput
        label="Server untuk pengujian"
        icon="link-outline"
        placeholder="http://alamat-laptop:4000"
        value={draft}
        onChangeText={(text) => {
          setDraft(text);
          setError(undefined);
        }}
        error={error}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      <AppText variant="caption" color={colors.textMuted}>
        Isi alamat laptop yang menjalankan npm run server (tercetak di terminalnya). Disimpan di HP ini saja, dan tidak ada di build production.
      </AppText>
      <View style={styles.buttons}>
        <Button label="Pakai alamat ini" icon="checkmark" size="sm" onPress={save} disabled={!draft.trim()} />
        {current.source === 'override' && <Button label="Kembali ke bawaan" icon="arrow-undo-outline" size="sm" variant="secondary" onPress={reset} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
