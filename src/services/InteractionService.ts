import { DrugInteraction, InteractionCheckResult } from '../types/interaction';
import { Medication } from '../types/medication';
import drugInteractionData from './drugInteractionData';

class InteractionServiceClass {
  private lookupMap: Map<string, DrugInteraction[]>;

  constructor() {
    this.lookupMap = this.buildLookupMap();
  }

  private buildLookupMap(): Map<string, DrugInteraction[]> {
    const map = new Map<string, DrugInteraction[]>();
    for (const interaction of drugInteractionData) {
      const keyAB = `${interaction.drugA}|${interaction.drugB}`;
      const keyBA = `${interaction.drugB}|${interaction.drugA}`;

      if (!map.has(keyAB)) map.set(keyAB, []);
      map.get(keyAB)!.push(interaction);

      if (!map.has(keyBA)) map.set(keyBA, []);
      map.get(keyBA)!.push(interaction);
    }
    return map;
  }

  checkInteractions(
    newMedicationName: string,
    existingMedications: Medication[]
  ): InteractionCheckResult {
    const normalizedNew = this.normalizeDrugName(newMedicationName);
    const conflicts: InteractionCheckResult['conflicts'] = [];

    for (const existing of existingMedications) {
      if (!existing.isActive) continue;
      const normalizedExisting = this.normalizeDrugName(existing.name);
      const key = `${normalizedNew}|${normalizedExisting}`;
      const found = this.lookupMap.get(key);

      if (found && found.length > 0) {
        const sorted = [...found].sort(
          (a, b) => this.severityRank(b.severity) - this.severityRank(a.severity)
        );
        conflicts.push({
          existingMedicationId: existing.id,
          existingMedicationName: existing.name,
          interaction: sorted[0],
        });
      }
    }

    return {
      medication: newMedicationName,
      conflicts,
      hasConflicts: conflicts.length > 0,
    };
  }

  private normalizeDrugName(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/\d+\s*(mg|ml|mcg|g|iu|%)\s*/gi, '')
      .trim();
  }

  private severityRank(severity: string): number {
    switch (severity) {
      case 'major': return 3;
      case 'moderate': return 2;
      case 'minor': return 1;
      default: return 0;
    }
  }
}

export const InteractionService = new InteractionServiceClass();
