import { Medication, DoseTime, DayOfWeek } from '../types/medication';
import { DoseLogEntry, ScheduledDose, DoseStatus } from '../types/dose';
import { isSameDay, toDateKey } from './date';

export function shouldTakeMedicationOnDate(med: Medication, date: Date): boolean {
  if (!med.isActive) return false;

  const startDate = new Date(med.startDate);
  startDate.setHours(0, 0, 0, 0);
  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);

  if (checkDate < startDate) return false;
  if (med.endDate) {
    const endDate = new Date(med.endDate);
    endDate.setHours(23, 59, 59, 999);
    if (checkDate > endDate) return false;
  }

  const freq = med.frequency;

  if (freq.type === 'daily') return true;

  if (freq.type === 'weekly' && freq.daysOfWeek) {
    return freq.daysOfWeek.includes(checkDate.getDay() as DayOfWeek);
  }

  if (freq.type === 'custom' && freq.intervalDays) {
    const daysSinceStart = Math.floor(
      (checkDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysSinceStart % freq.intervalDays === 0;
  }

  return false;
}

export function generateScheduledDoses(
  medications: Medication[],
  date: Date,
  doseLogs: DoseLogEntry[]
): ScheduledDose[] {
  const doses: ScheduledDose[] = [];
  const dateKey = toDateKey(date);

  for (const med of medications) {
    if (!shouldTakeMedicationOnDate(med, date)) continue;

    for (const doseTime of med.doseTimes) {
      const scheduledAt = `${dateKey}T${String(doseTime.hour).padStart(2, '0')}:${String(doseTime.minute).padStart(2, '0')}:00`;
      const doseId = `${med.id}_${dateKey}_${doseTime.id}`;

      const matchingLog = doseLogs.find(
        (log) =>
          log.medicationId === med.id &&
          isSameDay(log.scheduledAt, date) &&
          new Date(log.scheduledAt).getHours() === doseTime.hour &&
          new Date(log.scheduledAt).getMinutes() === doseTime.minute
      );

      let status: DoseStatus = 'pending';
      if (matchingLog) {
        status = matchingLog.status;
      } else {
        const now = new Date();
        const scheduledTime = new Date(scheduledAt);
        if (isSameDay(date, now) && scheduledTime < now) {
          const minutesPast = (now.getTime() - scheduledTime.getTime()) / 60000;
          if (minutesPast > 60) {
            status = 'missed';
          }
        }
      }

      doses.push({
        id: doseId,
        medicationId: med.id,
        medication: med,
        doseTime,
        scheduledAt,
        status,
        doseLogId: matchingLog?.id,
      });
    }
  }

  doses.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  return doses;
}
