// One job posted by a Creativo member: who is hiring, the title and age, a short description, then
// type · place · field tags and the salary when shared. Tapping opens its detail page.
// Closed jobs only appear in "Lowongan saya", greyed out and marked "Ditutup".

import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { getProfession } from '@/models/profession';
import { employmentLabel, jobPostCompany, jobPostPlace, jobPostSalary, workModeIcon, type JobPost } from '@/models/jobPost';
import { colors, radius, spacing } from '@/theme';
import { timeAgo } from '@/utils/time';
import { focusRing } from '@/views/auth/focus';
import { AppText } from '@/views/ui/AppText';
import { Avatar } from '@/views/ui/Avatar';
import { Chip } from '@/views/ui/Chip';

export function JobPostCard({ job, onPress }: { job: JobPost; onPress: (job: JobPost) => void }) {
  const company = jobPostCompany(job);
  const place = jobPostPlace(job);
  const salary = jobPostSalary(job);
  const field = getProfession(job.profession);
  const closed = job.status === 'closed';
  const summary = [job.title, company, employmentLabel(job.employment_type), place, salary ? `Gaji ${salary}` : null, closed ? 'Ditutup' : null]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={summary}
      accessibilityHint="Buka detail lowongan"
      onPress={() => onPress(job)}
      style={(state) => [styles.card, closed && styles.closed, state.pressed && styles.pressed, focusRing(state)]}>
      <View style={styles.head}>
        <Avatar uri={job.poster?.avatar_url} name={job.poster?.full_name || company} size={44} />
        <View style={styles.flex}>
          <AppText variant="h3" color={colors.ink} numberOfLines={2}>
            {job.title}
          </AppText>
          <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
            {company} · {timeAgo(job.created_at)}
          </AppText>
        </View>
        {closed && <Chip label="Ditutup" size="sm" color={colors.textMuted} tint={colors.surfaceAlt} />}
      </View>

      <AppText variant="caption" color={colors.text} numberOfLines={2}>
        {job.description}
      </AppText>

      <View style={styles.tags}>
        <Chip label={employmentLabel(job.employment_type)} size="sm" />
        <Chip label={place} icon={workModeIcon(job.work_mode)} size="sm" color={colors.sky} tint={colors.skySoft} />
        <Chip label={field.label} icon={field.icon} size="sm" color={field.color} tint={field.tint} />
      </View>

      <View style={styles.foot}>
        {salary ? (
          <>
            <Ionicons name="cash-outline" size={16} color={colors.success} />
            <AppText variant="mono" color={colors.success} style={styles.flex} numberOfLines={1}>
              {salary}
            </AppText>
          </>
        ) : (
          <AppText variant="caption" color={colors.textSubtle} style={styles.flex}>
            Gaji tidak dicantumkan
          </AppText>
        )}
        <AppText variant="caption" color={colors.primary} style={styles.open}>
          Detail
        </AppText>
        <Ionicons name="chevron-forward" size={14} color={colors.primary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  closed: { opacity: 0.7 },
  pressed: { opacity: 0.75 },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xxs },
  foot: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  open: { fontWeight: '700' },
});
