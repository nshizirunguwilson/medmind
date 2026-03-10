export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  timezone: string;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferences {
  enabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  snoozeIntervalMinutes: number;
  maxSnoozeCount: number;
  missedDoseAlertMinutes: number;
}

export interface AppSettings {
  notificationPreferences: NotificationPreferences;
  caregiverAlertsEnabled: boolean;
  dataExportFormat: 'csv' | 'json';
}
