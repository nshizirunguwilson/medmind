import { type SQLiteDatabase } from 'expo-sqlite';
import { Caregiver, CaregiverAlertConfig } from '../../types/caregiver';
import { generateId } from '../../utils/id';

interface CaregiverRow {
  id: string;
  name: string;
  relationship: string;
  phone: string | null;
  email: string | null;
  alert_configs: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

function rowToCaregiver(row: CaregiverRow): Caregiver {
  return {
    id: row.id,
    name: row.name,
    relationship: row.relationship,
    phone: row.phone || undefined,
    email: row.email || undefined,
    alertConfigs: JSON.parse(row.alert_configs),
    isActive: row.is_active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class CaregiverRepository {
  constructor(private db: SQLiteDatabase) {}

  async getAll(): Promise<Caregiver[]> {
    const rows = await this.db.getAllAsync<CaregiverRow>(
      'SELECT * FROM caregivers ORDER BY name ASC'
    );
    return rows.map(rowToCaregiver);
  }

  async getById(id: string): Promise<Caregiver | null> {
    const row = await this.db.getFirstAsync<CaregiverRow>(
      'SELECT * FROM caregivers WHERE id = ?',
      id
    );
    return row ? rowToCaregiver(row) : null;
  }

  async create(data: {
    name: string;
    relationship: string;
    phone?: string;
    email?: string;
    alertConfigs: CaregiverAlertConfig[];
  }): Promise<Caregiver> {
    const id = generateId();
    const now = new Date().toISOString();

    await this.db.runAsync(
      `INSERT INTO caregivers (id, name, relationship, phone, email, alert_configs, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      id,
      data.name.trim(),
      data.relationship.trim(),
      data.phone?.trim() || null,
      data.email?.trim() || null,
      JSON.stringify(data.alertConfigs),
      now,
      now
    );

    return (await this.getById(id))!;
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      relationship: string;
      phone: string;
      email: string;
      alertConfigs: CaregiverAlertConfig[];
    }>
  ): Promise<Caregiver> {
    const now = new Date().toISOString();
    const updates: string[] = ['updated_at = ?'];
    const params: (string | null)[] = [now];

    if (data.name !== undefined) {
      updates.push('name = ?');
      params.push(data.name.trim());
    }
    if (data.relationship !== undefined) {
      updates.push('relationship = ?');
      params.push(data.relationship.trim());
    }
    if (data.phone !== undefined) {
      updates.push('phone = ?');
      params.push(data.phone.trim() || null);
    }
    if (data.email !== undefined) {
      updates.push('email = ?');
      params.push(data.email.trim() || null);
    }
    if (data.alertConfigs !== undefined) {
      updates.push('alert_configs = ?');
      params.push(JSON.stringify(data.alertConfigs));
    }

    params.push(id);
    await this.db.runAsync(
      `UPDATE caregivers SET ${updates.join(', ')} WHERE id = ?`,
      ...params
    );

    return (await this.getById(id))!;
  }

  async delete(id: string): Promise<void> {
    await this.db.runAsync('DELETE FROM caregivers WHERE id = ?', id);
  }
}
