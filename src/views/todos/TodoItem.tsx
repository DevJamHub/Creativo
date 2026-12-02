// One task: a checkbox that marks it done (PATCH), its title (struck through when done), and a
// delete button. The checkbox and the title are one large touch target.

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Todo } from '@/models/todo';
import { colors, radius, spacing } from '@/theme';
import { focusRing } from '@/views/auth/focus';
import { AppText } from '@/views/ui/AppText';
import { IconButton } from '@/views/ui/IconButton';

interface TodoItemProps {
  todo: Todo;
  onToggle: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <View style={[styles.row, todo.completed && styles.rowDone]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.completed }}
        accessibilityLabel={todo.title}
        accessibilityHint={todo.completed ? 'Tandai belum selesai' : 'Tandai selesai'}
        onPress={() => onToggle(todo)}
        style={(state) => [styles.toggle, state.pressed && styles.pressed, focusRing(state)]}>
        <Ionicons
          name={todo.completed ? 'checkbox' : 'square-outline'}
          size={24}
          color={todo.completed ? colors.success : colors.textMuted}
        />
        <AppText
          variant="body"
          color={todo.completed ? colors.textMuted : colors.ink}
          style={[styles.title, todo.completed && styles.titleDone]}>
          {todo.title}
        </AppText>
      </Pressable>
      <IconButton
        icon="trash-outline"
        accessibilityLabel={`Hapus tugas ${todo.title}`}
        size={40}
        background="transparent"
        elevated={false}
        color={colors.textMuted}
        onPress={() => onDelete(todo)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.sm,
    paddingRight: spacing.xxs,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  rowDone: { borderLeftColor: colors.success, backgroundColor: colors.surfaceAlt },
  toggle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, paddingVertical: spacing.xs },
  pressed: { opacity: 0.7 },
  title: { flex: 1 },
  titleDone: { textDecorationLine: 'line-through' },
});
