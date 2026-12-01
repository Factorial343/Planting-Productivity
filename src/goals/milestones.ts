export interface MilestoneProgress {
  id:
    | 'hours-100'
    | 'hours-250'
    | 'first-session'
    | 'one-minute-session'
    | 'grown-plant'
    | 'first-campus';
  title: string;
  progress: number;
  target: number;
}

export function getNewlyCompletedMilestones(
  previous: readonly MilestoneProgress[],
  current: readonly MilestoneProgress[],
): MilestoneProgress[] {
  return current.filter((milestone) => {
    if (milestone.progress < milestone.target) return false;
    const previousProgress = previous.find(({ id }) => id === milestone.id)?.progress ?? 0;
    return previousProgress < milestone.target;
  });
}

const ONE_MINUTE_MS = 60_000;

function cappedProgress(value: number, target: number): number {
  return Math.min(target, Math.max(0, value));
}

export function getMilestoneProgress(
  totalFocusedMs: number,
  sessions: readonly { focusedMs: number }[],
  hasFullyGrownPlant: boolean,
  hasCampus: boolean,
): MilestoneProgress[] {
  const totalHours = Math.floor(totalFocusedMs / 3_600_000);
  const firstSession = sessions.length > 0 ? 1 : 0;
  const oneMinuteSession = sessions.some((session) => session.focusedMs >= ONE_MINUTE_MS) ? 1 : 0;
  const fullyGrownPlant = hasFullyGrownPlant ? 1 : 0;
  const firstCampus = hasCampus ? 1 : 0;

  return [
    {
      id: 'hours-100',
      title: 'Reach a total of 100 hours studied',
      progress: cappedProgress(totalHours, 100),
      target: 100,
    },
    {
      id: 'hours-250',
      title: 'Reach a total of 250 hours studied',
      progress: cappedProgress(totalHours, 250),
      target: 250,
    },
    { id: 'first-session', title: 'Complete your first study session', progress: firstSession, target: 1 },
    {
      id: 'one-minute-session',
      title: 'Complete a 1-minute study session',
      progress: oneMinuteSession,
      target: 1,
    },
    { id: 'grown-plant', title: 'Fully grown a plant', progress: fullyGrownPlant, target: 1 },
    { id: 'first-campus', title: 'Register your first campus', progress: firstCampus, target: 1 },
  ];
}
