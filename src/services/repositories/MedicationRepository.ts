import { type SQLiteDatabase } from 'expo-sqlite';
import { Medication, MedicationForm, MedicationColor, MedicationFormData } from '../../types/medication';
import { generateId } from '../../utils/id';

interface MedicationRow {
  id: string;
  name: string;
  generic_name: string | null;
  dosage: string;
  form: string;
  color: string;
  frequency: string;
  dose_times: string;
  instructions: string | null;
  prescribed_by: string | null;
  start_date: string;
  end_date: string | null;
  current_pill_count: number | null;
  total_pill_count: number | null;
  refill_reminder_days: number | null;
  is_active: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

function rowToMedication(row: MedicationRow): Medication {
  return {
    id: row.id,
    name: row.name,
    genericName: row.generic_name || undefined,
    dosage: row.dosage,
    form: row.form as MedicationForm,
    color: row.color as MedicationColor,
    frequency: JSON.parse(row.frequency),
    doseTimes: JSON.parse(row.dose_times),
    instructions: row.instructions || undefined,
    prescribedBy: row.prescribed_by || undefined,
    startDate: row.start_date,
    endDate: row.end_date || undefined,
    currentPillCount: row.current_pill_count ?? undefined,
    totalPillCount: row.total_pill_count ?? undefined,
    refillReminderDays: row.refill_reminder_days ?? undefined,
    isActive: row.is_active === 1,
    notes: row.notes || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class MedicationRepository {
  constructor(private db: SQLiteDatabase) {}

  async getAll(): Promise<Medication[]> {
    const rows = await this.db.getAllAsync<MedicationRow>(
      'SELECT * FROM medications ORDER BY name ASC'
    );
    return rows.map(rowToMedication);
  }

  async getActive(): Promise<Medication[]> {
    const rows = await this.db.getAllAsync<MedicationRow>(
      'SELECT * FROM medications WHERE is_active = 1 ORDER BY name ASC'
    );
    return rows.map(rowToMedication);
  }

  async getById(id: string): Promise<Medication | null> {
    const row = await this.db.getFirstAsync<MedicationRow>(
      'SELECT * FROM medications WHERE id = ?',
      id
    );
    return row ? rowToMedication(row) : null;
  }

  async create(data: MedicationFormData): Promise<Medication> {
    const id = generateId();
    const now = new Date().toISOString();
    const frequency = JSON.stringify({
      type: data.frequencyType,
      daysOfWeek: data.daysOfWeek.length > 0 ? data.daysOfWeek : undefined,
      intervalDays: data.intervalDays > 0 ? data.intervalDays : undefined,
    });
    const doseTimes = JSON.stringify(data.doseTimes);

    await this.db.runAsync(
      `INSERT INTO medications (
        id, name, generic_name, dosage, form, color,
        frequency, dose_times, instructions, prescribed_by,
        start_date, end_date, current_pill_count, total_pill_count,
        refill_reminder_days, is_active, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
      id,
      data.name.trim(),
      data.genericName.trim() || null,
      data.dosage.trim(),
      data.form,
      data.color,
      frequency,
      doseTimes,
      data.instructions.trim() || null,
      data.prescribedBy.trim() || null,
      data.startDate,
      data.endDate || null,
      parseInt(data.currentPillCount) || null,
      parseInt(data.totalPillCount) || null,
      parseInt(data.refillReminderDays) || 7,
      data.notes.trim() || null,
      now,
      now
    );

    return (await this.getById(id))!;
  }

  async update(id: string, data: Partial<MedicationFormData>): Promise<Medication> {
    const now = new Date().toISOString();
    const existing = await this.getById(id);
    if (!existing) throw new Error('Medication not found');

    const updates: string[] = ['updated_at = ?'];
    const params: (string | number | null)[] = [now];

    if (data.name !== undefined) {
      updates.push('name = ?');
      params.push(data.name.trim());
    }
    if (data.genericName !== undefined) {
      updates.push('generic_name = ?');
      params.push(data.genericName.trim() || null);
    }
    if (data.dosage !== undefined) {
      updates.push('dosage = ?');
      params.push(data.dosage.trim());
    }
    if (data.form !== undefined) {
      updates.push('form = ?');
      params.push(data.form);
    }
    if (data.color !== undefined) {
      updates.push('color = ?');
      params.push(data.color);
    }
    if (data.frequencyType !== undefined) {
      updates.push('frequency = ?');
      params.push(
        JSON.stringify({
          type: data.frequencyType,
          daysOfWeek: data.daysOfWeek?.length ? data.daysOfWeek : undefined,
          intervalDays: data.intervalDays ? data.intervalDays : undefined,
        })
      );
    }
    if (data.doseTimes !== undefined) {
      updates.push('dose_times = ?');
      params.push(JSON.stringify(data.doseTimes));
    }
    if (data.instructions !== undefined) {
      updates.push('instructions = ?');
      params.push(data.instructions.trim() || null);
    }
    if (data.prescribedBy !== undefined) {
      updates.push('prescribed_by = ?');
      params.push(data.prescribedBy.trim() || null);
    }
    if (data.startDate !== undefined) {
      updates.push('start_date = ?');
      params.push(data.startDate);
    }
    if (data.endDate !== undefined) {
      updates.push('end_date = ?');
      params.push(data.endDate || null);
    }
    if (data.currentPillCount !== undefined) {
      updates.push('current_pill_count = ?');
      params.push(parseInt(data.currentPillCount) || null);
    }
    if (data.totalPillCount !== undefined) {
      updates.push('total_pill_count = ?');
      params.push(parseInt(data.totalPillCount) || null);
    }
    if (data.notes !== undefined) {
      updates.push('notes = ?');
      params.push(data.notes.trim() || null);
    }

    params.push(id);
    await this.db.runAsync(
      `UPDATE medications SET ${updates.join(', ')} WHERE id = ?`,
      ...params
    );

    return (await this.getById(id))!;
  }

  async delete(id: string): Promise<void> {
    await this.db.runAsync('DELETE FROM medications WHERE id = ?', id);
  }

  async updatePillCount(id: string, count: number): Promise<void> {
    await this.db.runAsync(
      'UPDATE medications SET current_pill_count = ?, updated_at = ? WHERE id = ?',
      count,
      new Date().toISOString(),
      id
    );
  }

  async setActive(id: string, active: boolean): Promise<void> {
    await this.db.runAsync(
      'UPDATE medications SET is_active = ?, updated_at = ? WHERE id = ?',
      active ? 1 : 0,
      new Date().toISOString(),
      id
    );
  }
}
