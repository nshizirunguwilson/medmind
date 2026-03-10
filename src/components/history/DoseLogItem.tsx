import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScheduledDose } from '../../types/dose';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';
import { MedicationIcon } from '../medication/MedicationIcon';
import { formatTime } from '../../utils/date';

interface DoseLogItemProps {
  dose: ScheduledDose;
}

const STATUS_CONFIG = {
  taken: { icon: 'checkmark-circle' as const, color: Colors.success[500], label: 'Taken' },
  skipped: { icon: 'close-circle' as const, color: Colors.neutral[400], label: 'Skipped' },
  missed: { icon: 'alert-circle' as const, color: Colors.danger[500], label: 'Missed' },
  snoozed: { icon: 'time' as const, color: Colors.warning[500], label: 'Snoozed' },
  pending: { icon: 'ellipse-outline' as const, color: Colors.neutral[300], label: 'Pending' },
};

export function DoseLogItem({ dose }: DoseLogItemProps) {
  const config = STATUS_CONFIG[dose.status];

  return (
    <View style={styles.container}>
      <MedicationIcon
        form={dose.medication.form}
        color={dose.medication.color}
        size={36}
      />
      <View style={styles.info}>
        <Text style={styles.name}>{dose.medication.name}</Text>
        <Text style={styles.time}>
          {formatTime(dose.doseTime.hour, dose.doseTime.minute)}
          {' \u00B7 '}
          {dose.medication.dosage}
        </Text>
      </View>
      <View style={styles.status}>
        <Ionicons name={config.icon} size={22} color={config.color} />
        <Text style={[styles.statusText, { color: config.color }]}>
          {config.label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  info: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  name: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.neutral[800],
  },
  time: {
    fontSize: 13,
    color: Colors.neutral[500],
    marginTop: 1,
  },
  status: {
    alignItems: 'center',
    gap: 2,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
