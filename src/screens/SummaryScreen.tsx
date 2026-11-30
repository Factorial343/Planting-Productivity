import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PlantView } from '../components/PlantView';
import { ProgressBar } from '../components/ProgressBar';
import { formatDuration, goalProgress } from '../goals/goalMath';
import { loadMilestones } from '../goals/loadMilestones';
import {
  getNewlyCompletedMilestones,
  type MilestoneProgress,
} from '../goals/milestones';
import { useStats } from '../goals/useStats';
import { colors, spacing } from '../theme';

type SummaryScreenProps = {
  elapsedSeconds: number;
  pickupCount: number;
  milestoneBaseline: MilestoneProgress[] | null;
  onBackToGarden: () => void;
  onStartAnother: () => void;
};

export function SummaryScreen({
  elapsedSeconds,
  pickupCount,
  milestoneBaseline,
  onBackToGarden,
  onStartAnother,
}: SummaryScreenProps) {
  const focusedMinutes = Math.floor(elapsedSeconds / 60);
  const stats = useStats();
  const [completedMilestones, setCompletedMilestones] = useState<MilestoneProgress[]>([]);
  const checkedBaseline = useRef<MilestoneProgress[] | null>(null);
  const goalMinutes = stats.currentGoal?.minutes ?? stats.weekMinutes;
  const goalTarget = stats.currentGoal?.targetMinutes ?? stats.weekTargetMinutes;
  const goalLabel = stats.rounds.length > 1 ? `Goal ${stats.currentGoal?.number}` : 'Weekly Goal';
  const weeklyProgress = goalProgress(goalMinutes, goalTarget);

  useEffect(() => {
    if (
      !milestoneBaseline ||
      !stats.currentGoal ||
      checkedBaseline.current === milestoneBaseline
    ) {
      return;
    }

    checkedBaseline.current = milestoneBaseline;
    let cancelled = false;

    loadMilestones()
      .then((current) => {
        if (!cancelled) {
          setCompletedMilestones(
            getNewlyCompletedMilestones(milestoneBaseline, current),
          );
        }
      })
      .catch((error) => console.error('Failed to check completed milestones', error));

    return () => {
      cancelled = true;
    };
  }, [milestoneBaseline, stats.currentGoal]);

  return (
    <View style={styles.container}>
      <Modal
        visible={completedMilestones.length > 0}
        transparent
        animationType="fade"
        onRequestClose={() => setCompletedMilestones([])}
      >
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <Text style={styles.modalTitle}>Congratulations!</Text>
            <Text style={styles.modalMessage}>
              {completedMilestones.length === 1
                ? 'You completed a milestone:'
                : 'You completed these milestones:'}
            </Text>
            {completedMilestones.map((milestone) => (
              <Text key={milestone.id} style={styles.completedMilestone}>
                {milestone.title}
              </Text>
            ))}
            <Button
              title="Continue"
              onPress={() => setCompletedMilestones([])}
              style={styles.modalButton}
            />
          </Card>
        </View>
      </Modal>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Session Complete</Text>

        <Card style={styles.plantCard}>
          <PlantView stage={stats.stage} plant={stats.plant}/>
          <Text style={styles.focusedHeadline}>
            +{focusedMinutes} min Focused
          </Text>
          <Text style={styles.plantProgress}>
            Your Plant is at Stage {stats.stage} of 5
          </Text>
        </Card>

        <Card style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Focused</Text>
            <Text style={styles.statValue}>{focusedMinutes} min</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Pickups</Text>
            <Text style={styles.statValue}>{pickupCount}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>{goalLabel}</Text>
            <Text style={styles.statValue}>
              {formatDuration(goalMinutes)} of {formatDuration(goalTarget)}
            </Text>
          </View>
          <ProgressBar value={weeklyProgress} />
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Back to Garden"
          onPress={onBackToGarden}
          style={styles.footerButton}
        />
        <Button
          title="Start Another"
          variant="outline"
          onPress={onStartAnother}
          style={styles.footerButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  pageTitle: {
    marginBottom: spacing.xs,
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
  },
  plantCard: {
    flexGrow: 1,
    minHeight: 264,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  focusedHeadline: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '700',
  },
  plantProgress: {
    color: colors.mutedText,
    fontSize: 15,
    textAlign: 'center',
  },
  statsCard: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLabel: {
    color: colors.mutedText,
    fontSize: 15,
  },
  statValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  footerButton: {
    minHeight: 56,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  modalCard: {
    gap: spacing.md,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalMessage: {
    color: colors.mutedText,
    fontSize: 16,
    textAlign: 'center',
  },
  completedMilestone: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalButton: {
    marginTop: spacing.xs,
  },
});
