export type InteractionSeverity = 'major' | 'moderate' | 'minor';

export interface DrugInteraction {
  id: string;
  drugA: string;
  drugB: string;
  severity: InteractionSeverity;
  description: string;
  clinicalEffect: string;
  managementAdvice: string;
}

export interface InteractionCheckResult {
  medication: string;
  conflicts: Array<{
    existingMedicationId: string;
    existingMedicationName: string;
    interaction: DrugInteraction;
  }>;
  hasConflicts: boolean;
}
