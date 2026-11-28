import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { campusesRepo, deleteCampusZone } from '../db';
import { distanceM } from '../detection/geofence';
import { useLocation } from '../location/useLocation';
import type { Campus, Coordinates } from '../types';
import { colors, radius, spacing } from '../theme';

type SavedZonesScreenProps = {
  onAdd: () => void;
  onBack: () => void;
};

type Row = {
  id: number | null; // null is the fixed Off Campus row
  name: string;
  detail: string;
  here: boolean;
};

export function SavedZonesScreen({ onAdd, onBack }: SavedZonesScreenProps) {
  const [zones, setZones] = useState<Campus[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [here, setHere] = useState<Coordinates | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const picked = useRef(false); // true once the user taps a row themselves

  const location = useLocation({
    enabled: true,
    onFix: (fix) => setHere(fix.coords),
  });
  const { requestPermission } = location;

  const load = useCallback(async () => {
    try {
      setZones(await campusesRepo.list());
    } catch (e) {
      console.error('Failed to load campus zones', e);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void requestPermission();
  }, [requestPermission]);

  // The nearest saved zone that contains the current location, if any.
  let suggestedId: number | null = null;
  if (here) {
    let best = Infinity;
    for (const zone of zones) {
      const d = distanceM(here, zone);
      if (d <= zone.radiusM && d < best) {
        best = d;
        suggestedId = zone.id;
      }
    }
  }

  // Highlight the suggested row until the user picks one themselves.
  useEffect(() => {
    if (!picked.current) setSelectedId(suggestedId);
  }, [suggestedId]);

  const selected = zones.find((z) => z.id === selectedId) ?? null;

  const rows: Row[] = [
    ...zones.map((z) => ({
      id: z.id as number | null,
      name: z.name,
      detail: `${z.radiusM} m`,
      here: z.id === suggestedId,
    })),
    {
      id: null,
      name: 'Off Campus',
      detail: 'Default',
      here: here !== null && suggestedId === null,
    },
  ];

  const confirmRemove = () => {
    if (!selected) return;
    Alert.alert('Remove Location', `Would you like to delete ${selected.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCampusZone(selected.id);
          } catch (e) {
            console.error('Failed to delete campus zone', e);
          }
          picked.current = false;
          setSelectedId(null);
          await load();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.sectionTitle}>Saved Campus Locations</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add campus location"
              onPress={onAdd}
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            >
              <Text style={styles.addLabel}>+</Text>
            </Pressable>
          </View>

          <View style={styles.tableHeader}>
            <Text style={styles.headerCell}>Location</Text>
            <Text style={styles.headerCell}>Radius</Text>
          </View>

          {rows.map((row) => (
            <Pressable
              key={row.id ?? 'off-campus'}
              onPress={() => {
                picked.current = true;
                setSelectedId(row.id);
              }}
              style={[styles.row, row.id === selectedId && styles.rowSelected]}
            >
              <View style={styles.rowName}>
                <Text style={styles.rowText}>{row.name}</Text>
                {row.here ? <Text style={styles.hereTag}>You're Here</Text> : null}
              </View>
              <Text style={styles.rowDetail}>{row.detail}</Text>
            </Pressable>
          ))}

          {loaded && zones.length === 0 ? (
            <Text style={styles.note}>
              No Saved Campus Locations Yet. Tap + To Add One.
            </Text>
          ) : null}

          <View style={styles.cardFooter}>
            <Button
              title="Remove Location"
              variant="outline"
              disabled={!selected}
              onPress={confirmRemove}
              style={styles.removeButton}
            />
          </View>
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Back"
          variant="outline"
          onPress={onBack}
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  card: {
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  addButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.round,
    backgroundColor: colors.primary,
  },
  addLabel: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  pressed: {
    opacity: 0.8,
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
  },
  headerCell: {
    color: colors.mutedText,
    fontSize: 14,
    fontWeight: '700',
  },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: radius.sm,
  },
  rowSelected: {
    borderColor: colors.primary,
    backgroundColor: '#CFE6D8',
  },
  rowName: {
    flex: 1,
    gap: 2,
  },
  rowText: {
    color: colors.text,
    fontSize: 17,
  },
  hereTag: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  rowDetail: {
    color: colors.mutedText,
    fontSize: 15,
  },
  note: {
    color: colors.mutedText,
    fontSize: 15,
  },
  cardFooter: {
    alignItems: 'flex-end',
    paddingTop: spacing.sm,
  },
  removeButton: {
    minHeight: 44,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  footerButton: {
    minHeight: 56,
  },
});