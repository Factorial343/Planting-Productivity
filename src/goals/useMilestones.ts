import { useEffect, useState } from 'react';
import { loadMilestones } from './loadMilestones';
import { getMilestoneProgress, type MilestoneProgress } from './milestones';

const EMPTY: MilestoneProgress[] = getMilestoneProgress(0, [], false, false);

export function useMilestones(): MilestoneProgress[] {
  const [milestones, setMilestones] = useState(EMPTY);

  useEffect(() => {
    let cancelled = false;

    loadMilestones()
      .then((progress) => {
        if (!cancelled) setMilestones(progress);
      })
      .catch((error) => console.error('Failed to load milestones', error));

    return () => {
      cancelled = true;
    };
  }, []);

  return milestones;
}
