import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { useMilestones } from '../goals/useMilestones';
import { colors, spacing } from '../theme';

type MilestonesScreenProps = {
  onBack: () => void;
};

export function MilestonesScreen({ onBack }: MilestonesScreenProps) {
  const milestones = useMilestones();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Milestones</Text>
        <Text style={styles.description}>Track your progress as you study and grow.</Text>
        {milestones.map((milestone) => (
          <Card key={milestone.id} style={styles.milestoneCard}>
            <View style={styles.progressRow}>
              <Text style={styles.milestoneTitle}>{milestone.title}</Text>
              <Text style={styles.progressLabel}>
                {milestone.progress}/{milestone.target}
              </Text>
            </View>
            <ProgressBar value={milestone.progress / milestone.target} />
          </Card>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Back to Goals" variant="outline" onPress={onBack} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  pageTitle: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
  },
  description: {
    marginBottom: spacing.xs,
    color: colors.mutedText,
    fontSize: 15,
  },
  milestoneCard: {
    gap: spacing.md,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  milestoneTitle: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  progressLabel: {
    color: colors.mutedText,
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
});
