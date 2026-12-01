import { campusesRepo, hasFullyGrownPlant, sessionsRepo } from '../db';
import { getMilestoneProgress, type MilestoneProgress } from './milestones';

export async function loadMilestones(): Promise<MilestoneProgress[]> {
  const now = Date.now();
  const [totalFocusedMs, sessions, fullyGrownPlant, campuses] = await Promise.all([
    sessionsRepo.totalFocusedMs(0, now + 1),
    sessionsRepo.listBetween(0, now + 1),
    hasFullyGrownPlant(),
    campusesRepo.list(),
  ]);

  return getMilestoneProgress(
    totalFocusedMs,
    sessions,
    fullyGrownPlant,
    campuses.length > 0,
  );
}
