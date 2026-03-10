import { type SQLiteDatabase } from 'expo-sqlite';
import { DoseLogEntry, DoseStatus } from '../../types/dose';
import { generateId } from '../../utils/id';

interface DoseLogRow {
  id: string;
  medication_id: string;
  scheduled_at: string;
  action_at: string | null;
  status: string;
  snoozed_until: string | null;
  snooze_count: number;
  notes: string | null;
  created_at: string;
}

function rowToDoseLog(row: DoseLogRow): DoseLogEntry {
  return {
    id: row.id,
    medicationId: row.medication_id,
    scheduledAt: row.scheduled_at,
    actionAt: row.action_at || undefined,
    status: row.status as DoseStatus,
    snoozedUntil: row.snoozed_until || undefined,
    snoozeCount: row.snooze_count,
    notes: row.notes || undefined,
    createdAt: row.created_at,
  };
}

export class DoseRepository {
  constructor(private db: SQLiteDatabase) {}

  async getByDateRange(startDate: string, endDate: string): Promise<DoseLogEntry[]> {
    const rows = await this.db.getAllAsync<DoseLogRow>(
      `SELECT * FROM dose_logs
       WHERE scheduled_at >= ? AND scheduled_at < ?
       ORDER BY scheduled_at ASC`,
      startDate,
      endDate
    );
    return rows.map(rowToDoseLog);
  }

  async getByMedicationId(medicationId: string): Promise<DoseLogEntry[]> {
    const rows = await this.db.getAllAsync<DoseLogRow>(
      'SELECT * FROM dose_logs WHERE medication_id = ? ORDER BY scheduled_at DESC',
      medicationId
    );
    return rows.map(rowToDoseLog);
  }

  async logDose(
    medicationId: string,
    scheduledAt: string,
    status: DoseStatus,
    notes?: string
  ): Promise<DoseLogEntry> {
    const existing = await this.db.getFirstAsync<DoseLogRow>(
      'SELECT * FROM dose_logs WHERE medication_id = ? AND scheduled_at = ?',
      medicationId,
      scheduledAt
    );

    if (existing) {
      await this.db.runAsync(
        `UPDATE dose_logs SET status = ?, action_at = ?, notes = ? WHERE id = ?`,
        status,
        new Date().toISOString(),
        notes || null,
        existing.id
      );
      const updated = await this.db.getFirstAsync<DoseLogRow>(
        'SELECT * FROM dose_logs WHERE id = ?',
        existing.id
      );
      return rowToDoseLog(updated!);
    }

    const id = generateId();
    const now = new Date().toISOString();

    await this.db.runAsync(
      `INSERT INTO dose_logs (id, medication_id, scheduled_at, action_at, status, snooze_count, notes, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
      id,
      medicationId,
      scheduledAt,
      now,
      status,
      notes || null,
      now
    );

    const row = await this.db.getFirstAsync<DoseLogRow>(
      'SELECT * FROM dose_logs WHERE id = ?',
      id
    );
    return rowToDoseLog(row!);
  }

  async snooze(
    medicationId: string,
    scheduledAt: string,
    snoozedUntil: string
  ): Promise<DoseLogEntry> {
    const existing = await this.db.getFirstAsync<DoseLogRow>(
      'SELECT * FROM dose_logs WHERE medication_id = ? AND scheduled_at = ?',
      medicationId,
      scheduledAt
    );

    if (existing) {
      await this.db.runAsync(
        `UPDATE dose_logs SET status = 'snoozed', snoozed_until = ?, snooze_count = snooze_count + 1 WHERE id = ?`,
        snoozedUntil,
        existing.id
      );
      const updated = await this.db.getFirstAsync<DoseLogRow>(
        'SELECT * FROM dose_logs WHERE id = ?',
        existing.id
      );
      return rowToDoseLog(updated!);
    }

    const id = generateId();
    const now = new Date().toISOString();

    await this.db.runAsync(
      `INSERT INTO dose_logs (id, medication_id, scheduled_at, status, snoozed_until, snooze_count, created_at)
       VALUES (?, ?, ?, 'snoozed', ?, 1, ?)`,
      id,
      medicationId,
      scheduledAt,
      snoozedUntil,
      now
    );

    const row = await this.db.getFirstAsync<DoseLogRow>(
      'SELECT * FROM dose_logs WHERE id = ?',
      id
    );
    return rowToDoseLog(row!);
  }

  async getAdherenceByDateRange(
    startDate: string,
    endDate: string
  ): Promise<Map<string, { taken: number; total: number }>> {
    const rows = await this.db.getAllAsync<{
      date_key: string;
      total: number;
      taken: number;
    }>(
      `SELECT
        substr(scheduled_at, 1, 10) as date_key,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'taken' THEN 1 ELSE 0 END) as taken
       FROM dose_logs
       WHERE scheduled_at >= ? AND scheduled_at < ?
       GROUP BY date_key`,
      startDate,
      endDate
    );

    const result = new Map<string, { taken: number; total: number }>();
    for (const row of rows) {
      result.set(row.date_key, { taken: row.taken, total: row.total });
    }
    return result;
  }
}
