// "Isi akun demo" on the login screen: fills in a demo account (README.md → Akun Demo), so examiners and
// visitors can try Creativo without signing up. The form is only filled in; logging in stays one tap away.
// Shown where the demo accounts exist: the offline-first mode, and outside production builds.

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { demoAccounts, type DemoAccount } from '@/data/seed';
import { APP_ENV, isLocalData } from '@/services/config';
import { colors, radius, spacing } from '@/theme';
import { focusRing } from '@/views/auth/focus';
import { AppText } from '@/views/ui/AppText';

interface DemoAccountsProps {
  /** What is in the email field now, to mark the chosen account */
  selected: string;
  disabled?: boolean;
  onPick: (account: DemoAccount) => void;
}

export function DemoAccounts({ selected, disabled, onPick }: DemoAccountsProps) {
  if (!isLocalData() && APP_ENV === 'production') return null;

  return (
    <View style={styles.box}>
      <AppText variant="overline" color={colors.textMuted}>
        Isi akun demo
      </AppText>
      <View style={styles.row}>
        {demoAccounts.map((account) => {
          const active = selected === account.email;
          return (
            <Pressable
              key={account.email}
              accessibilityRole="button"
              accessibilityLabel={`Isi akun demo ${account.label}, ${account.name}`}
              accessibilityState={{ selected: active, disabled }}
              disabled={disabled}
              onPress={() => onPick(account)}
              style={(state) => [styles.item, active && styles.active, state.pressed && styles.pressed, focusRing(state)]}>
              <Ionicons
                name={account.role === 'admin' ? 'shield-checkmark-outline' : 'person-outline'}
                size={20}
                color={active ? colors.primary : colors.textMuted}
              />
              <View style={styles.text}>
                <AppText variant="bodyStrong" color={colors.ink} numberOfLines={1}>
                  {account.label}
                </AppText>
                <AppText variant="small" color={colors.textMuted} numberOfLines={1}>
                  {account.name}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.sm },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  active: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.75 },
  text: { flex: 1 },
});
