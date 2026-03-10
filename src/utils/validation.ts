export function validateMedicationName(name: string): string | null {
  if (!name.trim()) return 'Medication name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  return null;
}

export function validateDosage(dosage: string): string | null {
  if (!dosage.trim()) return 'Dosage is required';
  return null;
}

export function validateDoseTimes(times: { hour: number; minute: number }[]): string | null {
  if (times.length === 0) return 'At least one dose time is required';
  return null;
}

export function validatePhone(phone: string): string | null {
  if (!phone.trim()) return null;
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < 10) return 'Phone number must be at least 10 digits';
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) return null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Invalid email address';
  return null;
}
