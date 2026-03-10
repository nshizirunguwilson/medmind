import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Medication } from '../../types/medication';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { MedicationIcon } from './MedicationIcon';
import { Badge } from '../ui/Badge';
import { formatTime } from '../../utils/date';
import { calculateRefillProjection } from '../../services/RefillService';

interface MedicationCardProps {
  medication: Medication;
  onPress: () => void;
}

export function MedicationCard({ medication, onPress }: MedicationCardProps) {
  const refill = calculateRefillProjection(medication);
  const frequencyLabel = getFrequencyLabel(medication);
  const timeLabels = medication.doseTimes
    .map((t) => formatTime(t.hour, t.minute))
    .join(', ');

  return (
    <TouchableOpacity
      style={[styles.card, !medication.isActive && styles.inactive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <MedicationIcon form={medication.form} color={medication.color} size={44} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {medication.name}
        </Text>
        <Text style={styles.dosage}>{medication.dosage}</Text>
        <Text style={styles.schedule} numberOfLines={1}>
          {frequencyLabel} {timeLabels ? `\u00B7 ${timeLabels}` : ''}
        </Text>
        {refill?.needsRefillSoon && (
          <Badge
            label={`${refill.daysRemaining} days left`}
            variant="warning"
            size="sm"
          />
        )}
        {!medication.isActive && (
          <Badge label="Inactive" variant="neutral" size="sm" />
        )}
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.neutral[400]} />
    </TouchableOpacity>
  );
}

function getFrequencyLabel(med: Medication): string {
  const freq = med.frequency;
  const times = med.doseTimes.length;
  const timeSuffix = times === 1 ? '1x' : `${times}x`;

  switch (freq.type) {
    case 'daily':
      return `${timeSuffix} daily`;
    case 'weekly':
      return `${timeSuffix} on ${freq.daysOfWeek?.length ?? 0} days/week`;
    case 'custom':
      return `Every ${freq.intervalDays} days`;
    default:
      return `${timeSuffix} daily`;
  }
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral[0],
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  inactive: {
    opacity: 0.6,
  },
  info: {
    flex: 1,
    marginLeft: Spacing.md,
    gap: 2,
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
  schedule: {
    fontSize: 13,
    color: Colors.neutral[500],
  },
});
