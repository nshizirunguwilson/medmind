export type AlertTrigger = 'missed_dose' | 'low_refill' | 'streak_broken';

export interface CaregiverAlertConfig {
  trigger: AlertTrigger;
  enabled: boolean;
  delayMinutes: number;
  missedThreshold: number;
}

export interface Caregiver {
  id: string;
  name: string;
  relationship: string;
  phone?: string;
  email?: string;
  alertConfigs: CaregiverAlertConfig[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
