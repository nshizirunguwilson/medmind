import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useMedicationState, useMedicationActions } from '@/context/MedicationContext';
import { MedicationIcon } from '@/components/medication/MedicationIcon';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { formatTime, formatDate } from '@/utils/date';
import { calculateRefillProjection } from '@/services/RefillService';

export default function MedicationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { medications } = useMedicationState();
  const { deleteMedication } = useMedicationActions();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const med = useMemo(
    () => medications.find((m) => m.id === id),
    [medications, id]
  );

  if (!med) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Medication not found</Text>
        <Button title="Go Back" onPress={() => router.back()} variant="ghost" />
      </SafeAreaView>
    );
  }

  const refill = calculateRefillProjection(med);
  const frequencyLabel =
    med.frequency.type === 'daily'
      ? 'Every day'
      : med.frequency.type === 'weekly'
      ? `${med.frequency.daysOfWeek?.length ?? 0} days per week`
      : `Every ${med.frequency.intervalDays ?? 1} days`;

  const handleDelete = async () => {
    setShowDeleteDialog(false);
    await deleteMedication(med.id);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push(`/medication/${med.id}/edit`)}>
          <Ionicons name="create-outline" size={24} color={Colors.primary[500]} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.heroCard}>
          <MedicationIcon form={med.form} color={med.color} size={64} />
          <Text style={styles.name}>{med.name}</Text>
          {med.genericName && <Text style={styles.generic}>{med.genericName}</Text>}
          <Text style={styles.dosage}>{med.dosage} {med.form}</Text>
          <Badge
            label={med.isActive ? 'Active' : 'Inactive'}
            variant={med.isActive ? 'success' : 'neutral'}
            size="md"
          />
        </View>

        <Card style={styles.detailCard}>
          <DetailRow label="Frequency" value={frequencyLabel} />
          <DetailRow
            label="Dose Times"
            value={med.doseTimes.map((t) => formatTime(t.hour, t.minute)).join(', ')}
          />
          {med.instructions && <DetailRow label="Instructions" value={med.instructions} />}
          {med.prescribedBy && <DetailRow label="Prescribed By" value={med.prescribedBy} />}
          <DetailRow label="Start Date" value={formatDate(med.startDate)} />
          {med.endDate && <DetailRow label="End Date" value={formatDate(med.endDate)} />}
          {med.notes && <DetailRow label="Notes" value={med.notes} />}
        </Card>

        {refill && (
          <Card style={styles.refillCard}>
            <Text style={styles.refillTitle}>Refill Status</Text>
            <View style={styles.refillRow}>
              <View style={styles.refillItem}>
                <Text style={styles.refillNumber}>{refill.currentPillCount}</Text>
                <Text style={styles.refillLabel}>Pills Left</Text>
              </View>
              <View style={styles.refillItem}>
                <Text style={[styles.refillNumber, refill.needsRefillSoon && { color: Colors.warning[500] }]}>
                  {refill.daysRemaining}
                </Text>
                <Text style={styles.refillLabel}>Days Left</Text>
              </View>
              <View style={styles.refillItem}>
                <Text style={styles.refillNumber}>{formatDate(refill.estimatedEmptyDate)}</Text>
                <Text style={styles.refillLabel}>Runs Out</Text>
              </View>
            </View>
            {refill.needsRefillSoon && (
              <Badge label="Refill Soon" variant="warning" size="md" />
            )}
          </Card>
        )}

        <Button
          title="Delete Medication"
          onPress={() => setShowDeleteDialog(true)}
          variant="danger"
          fullWidth
          style={styles.deleteButton}
        />
      </ScrollView>

      <ConfirmDialog
        visible={showDeleteDialog}
        title="Delete Medication"
        message={`Are you sure you want to delete ${med.name}? This will also remove all dose history for this medication.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
        destructive
      />
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral[50] },
  notFound: { fontSize: 16, color: Colors.neutral[500], textAlign: 'center', marginTop: 100 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  scroll: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing['3xl'] },
  heroCard: {
    backgroundColor: Colors.neutral[0], borderRadius: BorderRadius.xl,
    padding: Spacing['2xl'], alignItems: 'center', ...Shadows.md, marginBottom: Spacing.lg,
  },
  name: { fontSize: 24, fontWeight: '700', color: Colors.neutral[900], marginTop: Spacing.md },
  generic: { fontSize: 15, color: Colors.neutral[500], marginTop: 2 },
  dosage: { fontSize: 16, color: Colors.neutral[600], marginTop: Spacing.xs, marginBottom: Spacing.sm },
  detailCard: { marginBottom: Spacing.lg },
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.neutral[100],
  },
  detailLabel: { fontSize: 14, color: Colors.neutral[500], flex: 1 },
  detailValue: { fontSize: 14, fontWeight: '500', color: Colors.neutral[800], flex: 2, textAlign: 'right' },
  refillCard: { marginBottom: Spacing.lg },
  refillTitle: { fontSize: 16, fontWeight: '600', color: Colors.neutral[900], marginBottom: Spacing.md },
  refillRow: { flexDirection: 'row', marginBottom: Spacing.md },
  refillItem: { flex: 1, alignItems: 'center' },
  refillNumber: { fontSize: 18, fontWeight: '700', color: Colors.neutral[900] },
  refillLabel: { fontSize: 12, color: Colors.neutral[500], marginTop: 2 },
  deleteButton: { marginTop: Spacing.lg },
});
