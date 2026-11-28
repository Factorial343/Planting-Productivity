import { useEffect, useMemo, useState } from 'react';
import { campusesRepo } from '../db';
import { distanceM } from '../detection/geofence';
import { useGeofence } from '../location/useGeofence';
import { useLocation } from '../location/useLocation';
import { useSensing } from '../sensors/useSensing';
import type { Campus, Coordinates } from '../types';
import { addFakePickup, setDemoState } from './demoState';

// Feeds the phone's real sensors and location into the shared signal store that
// the Start Focus and timer screens already read. The demo buttons write to the
// same store, so they still work as overrides.
export function useLiveSignals(
  watching: boolean, // location is checked while the Start, timer and prompt screens are open
  sensing: boolean, // motion sensors run only while the timer is running
  onPickup: () => void,
): void {
  const [zones, setZones] = useState<Campus[]>([]);
  const [here, setHere] = useState<Coordinates | null>(null);

  // Reload the saved zones each time we start watching, so new or removed zones are picked up.
  useEffect(() => {
    if (!watching) return;
    let cancelled = false;
    campusesRepo
      .list()
      .then((list) => {
        if (!cancelled) setZones(list);
      })
      .catch((e) => console.error('Failed to load campus zones', e));
    return () => {
      cancelled = true;
    };
  }, [watching]);

  // This watcher only works out which saved zone is nearest. The geofence below
  // does the inside/outside check for that one zone.
  const location = useLocation({
    enabled: watching && zones.length > 0,
    onFix: (fix) => setHere(fix.coords),
  });
  const { permission, requestPermission } = location;
  useEffect(() => {
    if (watching && zones.length > 0 && permission === 'unknown') {
      void requestPermission();
    }
  }, [watching, zones.length, permission, requestPermission]);

  const activeZone = useMemo(() => {
    if (zones.length === 0) return null;
    if (!here) return zones[0];
    return zones.reduce((best, zone) =>
      distanceM(here, zone) < distanceM(here, best) ? zone : best,
    );
  }, [zones, here]);

  const { orientation } = useSensing({
    enabled: sensing,
    onEvent: (event) => {
      if (event.type === 'PICKUP_DETECTED') {
        addFakePickup(); // counts the pickup (the name comes from the demo tools)
        onPickup();
      }
    },
  });

  const geofence = useGeofence({ enabled: watching, campus: activeZone, onEvent: () => {} });
  const hasFix = geofence.distanceM !== null;

  // Only write when the value changes, so the demo buttons can still override it.
  useEffect(() => {
    if (sensing) setDemoState({ faceDown: orientation === 'face-down' });
  }, [orientation, sensing]);

  useEffect(() => {
    if (hasFix) setDemoState({ onCampus: geofence.isInside });
  }, [hasFix, geofence.isInside]);

  // Keep the nearest zone's name and id in the shared store for Start a Session and saving.
  useEffect(() => {
    setDemoState({ placeName: activeZone?.name ?? null, placeId: activeZone?.id ?? null });
  }, [activeZone]);
}