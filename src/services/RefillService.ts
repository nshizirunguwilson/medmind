import { Medication } from '../types/medication';

export interface RefillProjection {
  medicationId: string;
  medicationName: string;
  currentPillCount: number;
  dailyUsage: number;
  estimatedEmptyDate: string;
  daysRemaining: number;
  needsRefillSoon: boolean;
}

export function calculateRefillProjection(med: Medication): RefillProjection | null {
  if (med.currentPillCount == null || med.currentPillCount <= 0) return null;

  const dosesPerDay = calculateDailyDoses(med);
  if (dosesPerDay <= 0) return null;

  const daysRemaining = Math.floor(med.currentPillCount / dosesPerDay);
  const emptyDate = new Date();
  emptyDate.setDate(emptyDate.getDate() + daysRemaining);

  return {
    medicationId: med.id,
    medicationName: med.name,
    currentPillCount: med.currentPillCount,
    dailyUsage: dosesPerDay,
    estimatedEmptyDate: emptyDate.toISOString().split('T')[0],
    daysRemaining,
    needsRefillSoon: daysRemaining <= (med.refillReminderDays ?? 7),
  };
}

function calculateDailyDoses(med: Medication): number {
  const timesPerDay = med.doseTimes.length;

  switch (med.frequency.type) {
    case 'daily':
      return timesPerDay;
    case 'weekly':
      return (timesPerDay * (med.frequency.daysOfWeek?.length ?? 0)) / 7;
    case 'custom':
      return timesPerDay / (med.frequency.intervalDays ?? 1);
    default:
      return timesPerDay;
  }
}
