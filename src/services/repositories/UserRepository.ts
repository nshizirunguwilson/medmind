import { type SQLiteDatabase } from 'expo-sqlite';
import { UserProfile } from '../../types/user';
import { generateId } from '../../utils/id';

interface UserRow {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string | null;
  timezone: string;
  onboarding_completed: number;
  created_at: string;
  updated_at: string;
}

function rowToUser(row: UserRow): UserProfile {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    dateOfBirth: row.date_of_birth || undefined,
    timezone: row.timezone,
    onboardingCompleted: row.onboarding_completed === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class UserRepository {
  constructor(private db: SQLiteDatabase) {}

  async get(): Promise<UserProfile | null> {
    const row = await this.db.getFirstAsync<UserRow>(
      'SELECT * FROM users LIMIT 1'
    );
    return row ? rowToUser(row) : null;
  }

  async create(firstName: string, lastName: string): Promise<UserProfile> {
    const id = generateId();
    const now = new Date().toISOString();
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    await this.db.runAsync(
      `INSERT INTO users (id, first_name, last_name, timezone, onboarding_completed, created_at, updated_at)
       VALUES (?, ?, ?, ?, 0, ?, ?)`,
      id,
      firstName.trim(),
      lastName.trim(),
      timezone,
      now,
      now
    );

    return (await this.get())!;
  }

  async update(data: Partial<Pick<UserProfile, 'firstName' | 'lastName' | 'dateOfBirth'>>): Promise<UserProfile> {
    const now = new Date().toISOString();
    const updates: string[] = ['updated_at = ?'];
    const params: (string | null)[] = [now];

    if (data.firstName !== undefined) {
      updates.push('first_name = ?');
      params.push(data.firstName.trim());
    }
    if (data.lastName !== undefined) {
      updates.push('last_name = ?');
      params.push(data.lastName.trim());
    }
    if (data.dateOfBirth !== undefined) {
      updates.push('date_of_birth = ?');
      params.push(data.dateOfBirth || null);
    }

    await this.db.runAsync(
      `UPDATE users SET ${updates.join(', ')}`,
      ...params
    );

    return (await this.get())!;
  }

  async completeOnboarding(): Promise<void> {
    await this.db.runAsync(
      'UPDATE users SET onboarding_completed = 1, updated_at = ?',
      new Date().toISOString()
    );
  }
}
