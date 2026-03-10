import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';
import { getDaysInMonth, getFirstDayOfMonth, toDateKey } from '../../utils/date';

interface CalendarGridProps {
  year: number;
  month: number;
  selectedDate: string;
  adherenceData: Map<string, { taken: number; total: number }>;
  onSelectDate: (dateKey: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAY_HEADERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function getAdherenceColor(taken: number, total: number): string {
  if (total === 0) return Colors.calendar.empty;
  const pct = (taken / total) * 100;
  if (pct === 100) return Colors.calendar.perfect;
  if (pct >= 75) return Colors.calendar.good;
  if (pct >= 50) return Colors.calendar.partial;
  if (pct > 0) return Colors.calendar.poor;
  return Colors.calendar.missed;
}

export function CalendarGrid({
  year,
  month,
  selectedDate,
  adherenceData,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: CalendarGridProps) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const today = toDateKey(new Date());

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onPrevMonth} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-back" size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.monthTitle}>
          {MONTH_NAMES[month]} {year}
        </Text>
        <TouchableOpacity onPress={onNextMonth} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="chevron-forward" size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
      </View>

      <View style={styles.dayHeaders}>
        {DAY_HEADERS.map((d) => (
          <Text key={d} style={styles.dayHeader}>{d}</Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((day, idx) => {
          if (day === null) {
            return <View key={`empty-${idx}`} style={styles.cell} />;
          }

          const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const data = adherenceData.get(dateKey);
          const isToday = dateKey === today;
          const isSelected = dateKey === selectedDate;
          const isFuture = dateKey > today;

          let dotColor: string = Colors.calendar.empty;
          if (isFuture) {
            dotColor = Colors.calendar.future;
          } else if (data) {
            dotColor = getAdherenceColor(data.taken, data.total);
          }

          return (
            <TouchableOpacity
              key={dateKey}
              style={[styles.cell, isSelected && styles.cellSelected]}
              onPress={() => onSelectDate(dateKey)}
            >
              <Text
                style={[
                  styles.dayText,
                  isToday && styles.todayText,
                  isSelected && styles.selectedText,
                ]}
              >
                {day}
              </Text>
              {!isFuture && data && (
                <View style={[styles.dot, { backgroundColor: dotColor }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.neutral[0],
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.neutral[900],
  },
  dayHeaders: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  dayHeader: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: Colors.neutral[400],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  cellSelected: {
    backgroundColor: Colors.primary[50],
    borderRadius: BorderRadius.sm,
  },
  dayText: {
    fontSize: 14,
    color: Colors.neutral[700],
  },
  todayText: {
    fontWeight: '700',
    color: Colors.primary[500],
  },
  selectedText: {
    fontWeight: '700',
    color: Colors.primary[600],
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
});
