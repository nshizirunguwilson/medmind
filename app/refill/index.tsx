import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useMedicationState } from '@/context/MedicationContext';
import { MedicationIcon } from '@/components/medication/MedicationIcon';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { calculateRefillProjection, RefillProjection } from '@/services/RefillService';

export default function RefillScreen() {
  const router = useRouter();
  const { medications } = useMedicationState();

  const refills = useMemo(() => {
    const projections: (RefillProjection & { medication: typeof medications[0] })[] = [];
    for (const med of medications) {
      if (!med.isActive) continue;
      const proj = calculateRefillProjection(med);
      if (proj) projections.push({ ...proj, medication: med });
    }
    projections.sort((a, b) => a.daysRemaining - b.daysRemaining);
    return projections;
  }, [medications]);

  const renderItem = ({ item }: { item: typeof refills[0] }) => {
    const progressPct = item.medication.totalPillCount
      ? Math.min((item.currentPillCount / item.medication.totalPillCount) * 100, 100)
      : 50;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/medication/${item.medicationId}`)}
        activeOpacity={0.7}
      >
        <MedicationIcon form={item.medication.form} color={item.medication.color} size={44} />
        <View style={styles.info}>
          <Text style={styles.name}>{item.medicationName}</Text>
          <Text style={styles.detail}>
            {item.currentPillCount} pills remaining ({item.daysRemaining} days)
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPct}%`,
                  backgroundColor: item.needsRefillSoon ? Colors.warning[500] : Colors.success[500],
                },
              ]}
            />
          </View>
          {item.needsRefillSoon && (
            <Badge label="Refill Soon" variant="warning" size="sm" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.title}>Refill Tracking</Text>
        <View style={{ width: 24 }} />
      </View>

      {refills.length === 0 ? (
        <EmptyState
          icon="refresh-circle-outline"
          title="No refill data"
          message="Add pill counts to your medications to track refills and get reminders."
        />
      ) : (
        <FlatList
          data={refills}
          keyExtractor={(item) => item.medicationId}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral[50] },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  title: { fontSize: 20, fontWeight: '600', color: Colors.neutral[900] },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing['3xl'] },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.neutral[0], borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.sm, ...Shadows.sm,
  },
  info: { flex: 1, marginLeft: Spacing.md, gap: 4 },
  name: { fontSize: 16, fontWeight: '600', color: Colors.neutral[900] },
  detail: { fontSize: 13, color: Colors.neutral[500] },
  progressBar: {
    height: 6, backgroundColor: Colors.neutral[200],
    borderRadius: 3, overflow: 'hidden', marginTop: 4,
  },
  progressFill: { height: '100%', borderRadius: 3 },
});
