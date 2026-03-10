import { Medication, DoseTime } from './medication';

export type DoseStatus = 'pending' | 'taken' | 'skipped' | 'snoozed' | 'missed';

export interface DoseLogEntry {
  id: string;
  medicationId: string;
  scheduledAt: string;
  actionAt?: string;
  status: DoseStatus;
  snoozedUntil?: string;
  snoozeCount: number;
  notes?: string;
  createdAt: string;
}

export interface ScheduledDose {
  id: string;
  medicationId: string;
  medication: Medication;
  doseTime: DoseTime;
  scheduledAt: string;
  status: DoseStatus;
  doseLogId?: string;
}
