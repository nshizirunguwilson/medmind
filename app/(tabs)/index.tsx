import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useUserState } from '@/context/UserContext';
import { useDoseState, useDoseActions } from '@/context/DoseContext';
import { useMedicationState } from '@/context/MedicationContext';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { DoseCard } from '@/components/dashboard/DoseCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { getGreeting } from '@/utils/date';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useUserState();
  const { todaySchedule } = useDoseState();
  const { logDose, snoozeDose } = useDoseActions();
  const { medications } = useMedicationState();

  const stats = useMemo(() => {
    const total = todaySchedule.length;
    const taken = todaySchedule.filter((d) => d.status === 'taken').length;
    const pending = todaySchedule.filter((d) => d.status === 'pending' || d.status === 'snoozed').length;
    const missed = todaySchedule.filter((d) => d.status === 'missed').length;
    const percentage = total > 0 ? Math.round((taken / total) * 100) : 0;
    return { total, taken, pending, missed, percentage };
  }, [todaySchedule]);

  const nextDose = useMemo(
    () => todaySchedule.find((d) => d.status === 'pending' || d.status === 'snoozed'),
    [todaySchedule]
  );

  const streak = useMemo(() => {
    // Simple streak: count of consecutive days the user has been active
    // For MVP we show a motivational number based on taken doses
    return stats.taken;
  }, [stats.taken]);

  const handleTake = async (dose: typeof todaySchedule[0]) => {
    await logDose(dose.medicationId, dose.scheduledAt, 'taken');
  };

  const handleSkip = async (dose: typeof todaySchedule[0]) => {
    await logDose(dose.medicationId, dose.scheduledAt, 'skipped');
  };

  const handleSnooze = async (dose: typeof todaySchedule[0]) => {
    await snoozeDose(dose.medicationId, dose.scheduledAt, 15);
  };

  const activeMeds = medications.filter((m) => m.isActive);

  if (activeMeds.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.greeting}>
            {getGreeting()}, {user?.firstName || 'there'}
          </Text>
        </View>
        <EmptyState
          icon="medical-outline"
          title="No medications yet"
          message="Add your first medication to start tracking your doses and building healthy habits."
          actionLabel="Add Medication"
          onAction={() => router.push('/medication/add')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {getGreeting()}, {user?.firstName || 'there'}
            </Text>
            <Text style={styles.date}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
        </View>

        {/* Adherence Ring */}
        <View style={styles.ringCard}>
          <ProgressRing
            progress={stats.percentage}
            size={130}
            strokeWidth={12}
            label={`${stats.percentage}%`}
            sublabel="Today"
            color={
              stats.percentage >= 80
                ? Colors.success[500]
                : stats.percentage >= 50
                ? Colors.warning[500]
                : Colors.danger[500]
            }
          />
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: Colors.success[500] }]}>
                {stats.taken}
              </Text>
              <Text style={styles.statLabel}>Taken</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: Colors.neutral[500] }]}>
                {stats.pending}
              </Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: Colors.danger[500] }]}>
                {stats.missed}
              </Text>
              <Text style={styles.statLabel}>Missed</Text>
            </View>
          </View>
        </View>

        {/* Next Dose */}
        {nextDose && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Next Up</Text>
            <DoseCard
              dose={nextDose}
              onTake={() => handleTake(nextDose)}
              onSkip={() => handleSkip(nextDose)}
              onSnooze={() => handleSnooze(nextDose)}
              prominent
            />
          </View>
        )}

        {/* Today's Schedule */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {"Today's Schedule"} ({todaySchedule.length})
          </Text>
          {todaySchedule.map((dose) => (
            <View key={dose.id} style={styles.doseItem}>
              <DoseCard
                dose={dose}
                onTake={() => handleTake(dose)}
                onSkip={() => handleSkip(dose)}
                onSnooze={() => handleSnooze(dose)}
              />
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/medication/add')}
          >
            <Ionicons name="add-circle" size={24} color={Colors.primary[500]} />
            <Text style={styles.quickActionText}>Add Med</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/refill')}
          >
            <Ionicons name="refresh-circle" size={24} color={Colors.warning[500]} />
            <Text style={styles.quickActionText}>Refills</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/caregiver')}
          >
            <Ionicons name="people" size={24} color={Colors.success[500]} />
            <Text style={styles.quickActionText}>Caregivers</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.neutral[900],
  },
  date: {
    fontSize: 14,
    color: Colors.neutral[500],
    marginTop: 2,
  },
  ringCard: {
    backgroundColor: Colors.neutral[0],
    borderRadius: BorderRadius.xl,
    padding: Spacing['2xl'],
    alignItems: 'center',
    ...Shadows.md,
    marginBottom: Spacing['2xl'],
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: Spacing.xl,
    gap: Spacing.xl,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    color: Colors.neutral[500],
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.neutral[200],
  },
  section: {
    marginBottom: Spacing['2xl'],
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.neutral[900],
    marginBottom: Spacing.md,
  },
  doseItem: {
    marginBottom: Spacing.sm,
  },
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  quickAction: {
    flex: 1,
    backgroundColor: Colors.neutral[0],
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.neutral[700],
  },
});
