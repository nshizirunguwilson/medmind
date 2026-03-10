import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Shadows, BorderRadius } from '@/constants/theme';
import { useDoseActions, useDoseState } from '@/context/DoseContext';
import { useMedicationState } from '@/context/MedicationContext';
import { CalendarGrid } from '@/components/history/CalendarGrid';
import { DoseLogItem } from '@/components/history/DoseLogItem';
import { generateScheduledDoses } from '@/utils/schedule';
import { toDateKey } from '@/utils/date';
import { DoseLogEntry, ScheduledDose } from '@/types/dose';

export default function HistoryScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(toDateKey(now));
  const [adherenceData, setAdherenceData] = useState<Map<string, { taken: number; total: number }>>(new Map());
  const [selectedDayLogs, setSelectedDayLogs] = useState<DoseLogEntry[]>([]);

  const { getAdherenceByDateRange, getLogsByDateRange } = useDoseActions();
  const { medications } = useMedicationState();

  const loadMonthData = useCallback(async () => {
    const start = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const endMonth = month === 11 ? 0 : month + 1;
    const endYear = month === 11 ? year + 1 : year;
    const end = `${endYear}-${String(endMonth + 1).padStart(2, '0')}-01`;
    const data = await getAdherenceByDateRange(start, end);
    setAdherenceData(data);
  }, [year, month, getAdherenceByDateRange]);

  const loadDayData = useCallback(async () => {
    const start = `${selectedDate}T00:00:00`;
    const end = `${selectedDate}T23:59:59`;
    const logs = await getLogsByDateRange(start, end);
    setSelectedDayLogs(logs);
  }, [selectedDate, getLogsByDateRange]);

  useEffect(() => {
    loadMonthData();
  }, [loadMonthData]);

  useEffect(() => {
    loadDayData();
  }, [loadDayData]);

  const selectedDayDoses: ScheduledDose[] = useMemo(() => {
    const date = new Date(selectedDate + 'T12:00:00');
    return generateScheduledDoses(medications, date, selectedDayLogs);
  }, [medications, selectedDate, selectedDayLogs]);

  const overallStats = useMemo(() => {
    let totalTaken = 0;
    let totalDoses = 0;
    adherenceData.forEach(({ taken, total }) => {
      totalTaken += taken;
      totalDoses += total;
    });
    const rate = totalDoses > 0 ? Math.round((totalTaken / totalDoses) * 100) : 0;
    return { totalTaken, totalDoses, rate };
  }, [adherenceData]);

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const formattedSelectedDate = new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>History</Text>

        {/* Monthly Stats */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{overallStats.rate}%</Text>
            <Text style={styles.statLabel}>This Month</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{overallStats.totalTaken}</Text>
            <Text style={styles.statLabel}>Doses Taken</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{overallStats.totalDoses}</Text>
            <Text style={styles.statLabel}>Total Doses</Text>
          </View>
        </View>

        {/* Calendar */}
        <View style={styles.calendarCard}>
          <CalendarGrid
            year={year}
            month={month}
            selectedDate={selectedDate}
            adherenceData={adherenceData}
            onSelectDate={setSelectedDate}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
          />
        </View>

        {/* Selected Day Doses */}
        <View style={styles.daySection}>
          <Text style={styles.dayTitle}>{formattedSelectedDate}</Text>
          {selectedDayDoses.length === 0 ? (
            <Text style={styles.noDoses}>No doses scheduled for this day</Text>
          ) : (
            selectedDayDoses.map((dose) => (
              <DoseLogItem key={dose.id} dose={dose} />
            ))
          )}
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.neutral[900],
    paddingTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: Colors.neutral[0],
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    ...Shadows.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.primary[500],
  },
  statLabel: {
    fontSize: 12,
    color: Colors.neutral[500],
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.neutral[200],
    marginHorizontal: Spacing.sm,
  },
  calendarCard: {
    ...Shadows.sm,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
    overflow: 'hidden',
  },
  daySection: {
    backgroundColor: Colors.neutral[0],
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.sm,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.neutral[800],
    marginBottom: Spacing.md,
  },
  noDoses: {
    fontSize: 14,
    color: Colors.neutral[400],
    textAlign: 'center',
    paddingVertical: Spacing['2xl'],
  },
});
