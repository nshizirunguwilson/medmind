export type FrequencyType = 'daily' | 'weekly' | 'custom';

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface MedicationFrequency {
  type: FrequencyType;
  daysOfWeek?: DayOfWeek[];
  intervalDays?: number;
}

export interface DoseTime {
  id: string;
  hour: number;
  minute: number;
  label?: string;
}

export type MedicationForm =
  | 'tablet'
  | 'capsule'
  | 'liquid'
  | 'injection'
  | 'inhaler'
  | 'topical'
  | 'drops'
  | 'patch'
  | 'other';

export type MedicationColor =
  | 'red'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'orange'
  | 'purple'
  | 'pink'
  | 'white'
  | 'gray';

export interface Medication {
  id: string;
  name: string;
  genericName?: string;
  dosage: string;
  form: MedicationForm;
  color: MedicationColor;
  frequency: MedicationFrequency;
  doseTimes: DoseTime[];
  instructions?: string;
  prescribedBy?: string;
  startDate: string;
  endDate?: string;
  currentPillCount?: number;
  totalPillCount?: number;
  refillReminderDays?: number;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MedicationFormData {
  name: string;
  genericName: string;
  dosage: string;
  form: MedicationForm;
  color: MedicationColor;
  frequencyType: FrequencyType;
  daysOfWeek: DayOfWeek[];
  intervalDays: number;
  doseTimes: DoseTime[];
  instructions: string;
  prescribedBy: string;
  startDate: string;
  endDate: string;
  currentPillCount: string;
  totalPillCount: string;
  refillReminderDays: string;
  notes: string;
}
