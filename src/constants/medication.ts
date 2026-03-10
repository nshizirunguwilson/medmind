import { MedicationForm, MedicationColor, DayOfWeek } from '../types/medication';

export const MEDICATION_FORMS: { value: MedicationForm; label: string; icon: string }[] = [
  { value: 'tablet', label: 'Tablet', icon: 'medical' },
  { value: 'capsule', label: 'Capsule', icon: 'ellipse' },
  { value: 'liquid', label: 'Liquid', icon: 'water' },
  { value: 'injection', label: 'Injection', icon: 'fitness' },
  { value: 'inhaler', label: 'Inhaler', icon: 'cloud' },
  { value: 'topical', label: 'Topical', icon: 'hand-left' },
  { value: 'drops', label: 'Drops', icon: 'water-outline' },
  { value: 'patch', label: 'Patch', icon: 'bandage' },
  { value: 'other', label: 'Other', icon: 'add-circle' },
];

export const MEDICATION_COLORS: { value: MedicationColor; label: string }[] = [
  { value: 'red', label: 'Red' },
  { value: 'blue', label: 'Blue' },
  { value: 'green', label: 'Green' },
  { value: 'yellow', label: 'Yellow' },
  { value: 'orange', label: 'Orange' },
  { value: 'purple', label: 'Purple' },
  { value: 'pink', label: 'Pink' },
  { value: 'white', label: 'White' },
  { value: 'gray', label: 'Gray' },
];

export const DAY_LABELS: { value: DayOfWeek; short: string; long: string }[] = [
  { value: 0, short: 'Su', long: 'Sunday' },
  { value: 1, short: 'Mo', long: 'Monday' },
  { value: 2, short: 'Tu', long: 'Tuesday' },
  { value: 3, short: 'We', long: 'Wednesday' },
  { value: 4, short: 'Th', long: 'Thursday' },
  { value: 5, short: 'Fr', long: 'Friday' },
  { value: 6, short: 'Sa', long: 'Saturday' },
];

export const TIME_PRESETS = [
  { label: 'Morning', hour: 8, minute: 0 },
  { label: 'Noon', hour: 12, minute: 0 },
  { label: 'Afternoon', hour: 15, minute: 0 },
  { label: 'Evening', hour: 18, minute: 0 },
  { label: 'Bedtime', hour: 21, minute: 0 },
];

export const DEFAULT_NOTIFICATION_PREFS = {
  enabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
  snoozeIntervalMinutes: 15,
  maxSnoozeCount: 3,
  missedDoseAlertMinutes: 30,
};
