import { type SQLiteDatabase } from 'expo-sqlite';

export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  const result = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        date_of_birth TEXT,
        timezone TEXT NOT NULL DEFAULT 'UTC',
        onboarding_completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS medications (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        generic_name TEXT,
        dosage TEXT NOT NULL,
        form TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT 'blue',
        frequency TEXT NOT NULL,
        dose_times TEXT NOT NULL,
        instructions TEXT,
        prescribed_by TEXT,
        start_date TEXT NOT NULL,
        end_date TEXT,
        current_pill_count INTEGER,
        total_pill_count INTEGER,
        refill_reminder_days INTEGER DEFAULT 7,
        is_active INTEGER NOT NULL DEFAULT 1,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS dose_logs (
        id TEXT PRIMARY KEY NOT NULL,
        medication_id TEXT NOT NULL,
        scheduled_at TEXT NOT NULL,
        action_at TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        snoozed_until TEXT,
        snooze_count INTEGER NOT NULL DEFAULT 0,
        notes TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS caregivers (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        relationship TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        alert_configs TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_dose_logs_scheduled
        ON dose_logs(scheduled_at);
      CREATE INDEX IF NOT EXISTS idx_dose_logs_medication
        ON dose_logs(medication_id);
      CREATE INDEX IF NOT EXISTS idx_dose_logs_status
        ON dose_logs(status);
      CREATE INDEX IF NOT EXISTS idx_medications_active
        ON medications(is_active);

      PRAGMA user_version = 1;
    `);
  }
}
