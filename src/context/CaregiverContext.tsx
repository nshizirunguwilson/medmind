import React, { createContext, useContext, useReducer, useEffect, useCallback, useMemo } from 'react';
import { Caregiver, CaregiverAlertConfig } from '../types/caregiver';
import { CaregiverRepository } from '../services/repositories/CaregiverRepository';
import { useSQLiteDatabase } from '../services/database/DatabaseProvider';

interface CaregiverState {
  caregivers: Caregiver[];
  isLoading: boolean;
}

type CaregiverAction =
  | { type: 'SET_CAREGIVERS'; payload: Caregiver[] }
  | { type: 'ADD_CAREGIVER'; payload: Caregiver }
  | { type: 'UPDATE_CAREGIVER'; payload: Caregiver }
  | { type: 'DELETE_CAREGIVER'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean };

function caregiverReducer(state: CaregiverState, action: CaregiverAction): CaregiverState {
  switch (action.type) {
    case 'SET_CAREGIVERS':
      return { ...state, caregivers: action.payload, isLoading: false };
    case 'ADD_CAREGIVER':
      return { ...state, caregivers: [...state.caregivers, action.payload] };
    case 'UPDATE_CAREGIVER':
      return {
        ...state,
        caregivers: state.caregivers.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'DELETE_CAREGIVER':
      return {
        ...state,
        caregivers: state.caregivers.filter((c) => c.id !== action.payload),
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

const CaregiverStateContext = createContext<CaregiverState>({
  caregivers: [],
  isLoading: true,
});

const CaregiverActionsContext = createContext<{
  addCaregiver: (data: { name: string; relationship: string; phone?: string; email?: string; alertConfigs: CaregiverAlertConfig[] }) => Promise<Caregiver>;
  updateCaregiver: (id: string, data: Partial<{ name: string; relationship: string; phone: string; email: string; alertConfigs: CaregiverAlertConfig[] }>) => Promise<void>;
  deleteCaregiver: (id: string) => Promise<void>;
  refreshCaregivers: () => Promise<void>;
}>({
  addCaregiver: async () => { throw new Error('Not initialized'); },
  updateCaregiver: async () => {},
  deleteCaregiver: async () => {},
  refreshCaregivers: async () => {},
});

export function useCaregiverState() {
  return useContext(CaregiverStateContext);
}

export function useCaregiverActions() {
  return useContext(CaregiverActionsContext);
}

export function CaregiverProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteDatabase();
  const repo = useMemo(() => new CaregiverRepository(db), [db]);
  const [state, dispatch] = useReducer(caregiverReducer, {
    caregivers: [],
    isLoading: true,
  });

  const refreshCaregivers = useCallback(async () => {
    const caregivers = await repo.getAll();
    dispatch({ type: 'SET_CAREGIVERS', payload: caregivers });
  }, [repo]);

  useEffect(() => {
    refreshCaregivers();
  }, [refreshCaregivers]);

  const actions = useMemo(
    () => ({
      addCaregiver: async (data: { name: string; relationship: string; phone?: string; email?: string; alertConfigs: CaregiverAlertConfig[] }) => {
        const caregiver = await repo.create(data);
        dispatch({ type: 'ADD_CAREGIVER', payload: caregiver });
        return caregiver;
      },
      updateCaregiver: async (id: string, data: Partial<{ name: string; relationship: string; phone: string; email: string; alertConfigs: CaregiverAlertConfig[] }>) => {
        const caregiver = await repo.update(id, data);
        dispatch({ type: 'UPDATE_CAREGIVER', payload: caregiver });
      },
      deleteCaregiver: async (id: string) => {
        await repo.delete(id);
        dispatch({ type: 'DELETE_CAREGIVER', payload: id });
      },
      refreshCaregivers,
    }),
    [repo, refreshCaregivers]
  );

  return (
    <CaregiverStateContext.Provider value={state}>
      <CaregiverActionsContext.Provider value={actions}>
        {children}
      </CaregiverActionsContext.Provider>
    </CaregiverStateContext.Provider>
  );
}
