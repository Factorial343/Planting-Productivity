import { getMilestoneProgress, getNewlyCompletedMilestones } from './milestones';

test('milestones start at zero when there is no progress', () => {
  expect(
    getMilestoneProgress(0, [], false, false).map(({ progress, target }) => [progress, target]),
  )
    .toEqual([[0, 100], [0, 250], [0, 1], [0, 1], [0, 1], [0, 1]]);
});

test('milestones reflect progress and cap hour totals at their targets', () => {
  const progress = getMilestoneProgress(300 * 3_600_000, [{ focusedMs: 60_000 }], true, true);

  expect(
    progress.map(({ progress: current, target }) => [current, target]),
  )
    .toEqual([[100, 100], [250, 250], [1, 1], [1, 1], [1, 1], [1, 1]]);
});

test('hour milestones count only complete hours', () => {
  const progress = getMilestoneProgress(99 * 3_600_000 + 59 * 60_000, [], false, false);

  expect(progress[0].progress).toBe(99);
  expect(progress[1].progress).toBe(99);
});

test('one-minute milestone counts only a saved session with at least one focused minute', () => {
  const beforeMinute = getMilestoneProgress(59_999, [{ focusedMs: 59_999 }], false, false);
  const completedMinute = getMilestoneProgress(60_000, [{ focusedMs: 60_000 }], false, false);

  expect(beforeMinute.find(({ id }) => id === 'one-minute-session')?.progress).toBe(0);
  expect(completedMinute.find(({ id }) => id === 'one-minute-session')?.progress).toBe(1);
});

test('newly completed milestones are returned only when they cross their target', () => {
  const previous = getMilestoneProgress(99 * 3_600_000, [], false, false);
  const current = getMilestoneProgress(100 * 3_600_000, [{ focusedMs: 3_600_000 }], false, false);

  expect(getNewlyCompletedMilestones(previous, current).map(({ id }) => id))
    .toEqual(['hours-100', 'first-session', 'one-minute-session']);
  expect(getNewlyCompletedMilestones(current, current)).toEqual([]);
});
