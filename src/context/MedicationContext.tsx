import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Medication, MedicationFormData } from '../types/medication';
import { MedicationRepository } from '../services/repositories/MedicationRepository';
import { useSQLiteDatabase } from '../services/database/DatabaseProvider';

interface MedicationState {
  medications: Medication[];
  isLoading: boolean;
}

type MedicationAction =
  | { type: 'SET_MEDICATIONS'; payload: Medication[] }
  | { type: 'ADD_MEDICATION'; payload: Medication }
  | { type: 'UPDATE_MEDICATION'; payload: Medication }
  | { type: 'DELETE_MEDICATION'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean };

function medicationReducer(state: MedicationState, action: MedicationAction): MedicationState {
  switch (action.type) {
    case 'SET_MEDICATIONS':
      return { ...state, medications: action.payload, isLoading: false };
    case 'ADD_MEDICATION':
      return { ...state, medications: [...state.medications, action.payload] };
    case 'UPDATE_MEDICATION':
      return {
        ...state,
        medications: state.medications.map((m) =>
          m.id === action.payload.id ? action.payload : m
        ),
      };
    case 'DELETE_MEDICATION':
      return {
        ...state,
        medications: state.medications.filter((m) => m.id !== action.payload),
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

const MedicationStateContext = createContext<MedicationState>({
  medications: [],
  isLoading: true,
});

const MedicationActionsContext = createContext<{
  addMedication: (data: MedicationFormData) => Promise<Medication>;
  updateMedication: (id: string, data: Partial<MedicationFormData>) => Promise<Medication>;
  deleteMedication: (id: string) => Promise<void>;
  updatePillCount: (id: string, count: number) => Promise<void>;
  refreshMedications: () => Promise<void>;
}>({
  addMedication: async () => { throw new Error('Not initialized'); },
  updateMedication: async () => { throw new Error('Not initialized'); },
  deleteMedication: async () => {},
  updatePillCount: async () => {},
  refreshMedications: async () => {},
});

export function useMedicationState() {
  return useContext(MedicationStateContext);
}

export function useMedicationActions() {
  return useContext(MedicationActionsContext);
}

export function MedicationProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteDatabase();
  const repo = React.useMemo(() => new MedicationRepository(db), [db]);
  const [state, dispatch] = useReducer(medicationReducer, {
    medications: [],
    isLoading: true,
  });

  const refreshMedications = useCallback(async () => {
    const medications = await repo.getAll();
    dispatch({ type: 'SET_MEDICATIONS', payload: medications });
  }, [repo]);

  useEffect(() => {
    refreshMedications();
  }, [refreshMedications]);

  const actions = React.useMemo(
    () => ({
      addMedication: async (data: MedicationFormData) => {
        const med = await repo.create(data);
        dispatch({ type: 'ADD_MEDICATION', payload: med });
        return med;
      },
      updateMedication: async (id: string, data: Partial<MedicationFormData>) => {
        const med = await repo.update(id, data);
        dispatch({ type: 'UPDATE_MEDICATION', payload: med });
        return med;
      },
      deleteMedication: async (id: string) => {
        await repo.delete(id);
        dispatch({ type: 'DELETE_MEDICATION', payload: id });
      },
      updatePillCount: async (id: string, count: number) => {
        await repo.updatePillCount(id, count);
        await refreshMedications();
      },
      refreshMedications,
    }),
    [repo, refreshMedications]
  );

  return (
    <MedicationStateContext.Provider value={state}>
      <MedicationActionsContext.Provider value={actions}>
        {children}
      </MedicationActionsContext.Provider>
    </MedicationStateContext.Provider>
  );
}
