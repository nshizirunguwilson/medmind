import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScheduledDose } from '../../types/dose';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { MedicationIcon } from '../medication/MedicationIcon';
import { Button } from '../ui/Button';
import { formatTime } from '../../utils/date';

interface DoseCardProps {
  dose: ScheduledDose;
  onTake: () => void;
  onSkip: () => void;
  onSnooze: () => void;
  prominent?: boolean;
}

export function DoseCard({ dose, onTake, onSkip, onSnooze, prominent = false }: DoseCardProps) {
  const { medication, doseTime, status } = dose;
  const isActionable = status === 'pending' || status === 'snoozed';

  return (
    <View style={[styles.card, prominent && styles.prominent]}>
      <View style={styles.row}>
        <MedicationIcon form={medication.form} color={medication.color} size={44} />
        <View style={styles.info}>
          <Text style={styles.name}>{medication.name}</Text>
          <Text style={styles.dosage}>{medication.dosage}</Text>
          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={14} color={Colors.neutral[400]} />
            <Text style={styles.time}>
              {formatTime(doseTime.hour, doseTime.minute)}
            </Text>
            {medication.instructions && (
              <Text style={styles.instructions} numberOfLines={1}>
                {' \u00B7 '}{medication.instructions}
              </Text>
            )}
          </View>
        </View>
        {status === 'taken' && (
          <View style={styles.statusBadge}>
            <Ionicons name="checkmark-circle" size={28} color={Colors.success[500]} />
          </View>
        )}
        {status === 'skipped' && (
          <View style={styles.statusBadge}>
            <Ionicons name="close-circle" size={28} color={Colors.neutral[400]} />
          </View>
        )}
        {status === 'missed' && (
          <View style={styles.statusBadge}>
            <Ionicons name="alert-circle" size={28} color={Colors.danger[500]} />
          </View>
        )}
      </View>
      {isActionable && (
        <View style={styles.actions}>
          <Button title="Take" onPress={onTake} variant="primary" size="sm" />
          <Button title="Skip" onPress={onSkip} variant="ghost" size="sm" />
          <Button title="Snooze" onPress={onSnooze} variant="ghost" size="sm" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral[0],
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.sm,
  },
  prominent: {
    borderWidth: 2,
    borderColor: Colors.primary[200],
    ...Shadows.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.neutral[900],
  },
  dosage: {
    fontSize: 14,
    color: Colors.neutral[600],
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  time: {
    fontSize: 13,
    color: Colors.neutral[500],
    marginLeft: 4,
  },
  instructions: {
    fontSize: 13,
    color: Colors.neutral[400],
    flex: 1,
  },
  statusBadge: {
    marginLeft: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    gap: Spacing.sm,
    justifyContent: 'flex-start',
  },
});
