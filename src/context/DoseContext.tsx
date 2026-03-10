import React, { createContext, useContext, useReducer, useEffect, useCallback, useMemo } from 'react';
import { DoseLogEntry, DoseStatus, ScheduledDose } from '../types/dose';
import { DoseRepository } from '../services/repositories/DoseRepository';
import { useSQLiteDatabase } from '../services/database/DatabaseProvider';
import { useMedicationState } from './MedicationContext';
import { generateScheduledDoses } from '../utils/schedule';
import { getTodayStart, getTodayEnd, toDateKey } from '../utils/date';

interface DoseState {
  todayLogs: DoseLogEntry[];
  isLoading: boolean;
}

type DoseAction =
  | { type: 'SET_TODAY_LOGS'; payload: DoseLogEntry[] }
  | { type: 'ADD_LOG'; payload: DoseLogEntry }
  | { type: 'UPDATE_LOG'; payload: DoseLogEntry }
  | { type: 'SET_LOADING'; payload: boolean };

function doseReducer(state: DoseState, action: DoseAction): DoseState {
  switch (action.type) {
    case 'SET_TODAY_LOGS':
      return { ...state, todayLogs: action.payload, isLoading: false };
    case 'ADD_LOG': {
      const exists = state.todayLogs.find((l) => l.id === action.payload.id);
      if (exists) {
        return {
          ...state,
          todayLogs: state.todayLogs.map((l) =>
            l.id === action.payload.id ? action.payload : l
          ),
        };
      }
      return { ...state, todayLogs: [...state.todayLogs, action.payload] };
    }
    case 'UPDATE_LOG':
      return {
        ...state,
        todayLogs: state.todayLogs.map((l) =>
          l.id === action.payload.id ? action.payload : l
        ),
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

const DoseStateContext = createContext<{
  todayLogs: DoseLogEntry[];
  todaySchedule: ScheduledDose[];
  isLoading: boolean;
}>({
  todayLogs: [],
  todaySchedule: [],
  isLoading: true,
});

const DoseActionsContext = createContext<{
  logDose: (medicationId: string, scheduledAt: string, status: DoseStatus, notes?: string) => Promise<void>;
  snoozeDose: (medicationId: string, scheduledAt: string, minutes: number) => Promise<void>;
  refreshTodayLogs: () => Promise<void>;
  getLogsByDateRange: (start: string, end: string) => Promise<DoseLogEntry[]>;
  getAdherenceByDateRange: (start: string, end: string) => Promise<Map<string, { taken: number; total: number }>>;
}>({
  logDose: async () => {},
  snoozeDose: async () => {},
  refreshTodayLogs: async () => {},
  getLogsByDateRange: async () => [],
  getAdherenceByDateRange: async () => new Map(),
});

export function useDoseState() {
  return useContext(DoseStateContext);
}

export function useDoseActions() {
  return useContext(DoseActionsContext);
}

export function DoseProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteDatabase();
  const repo = useMemo(() => new DoseRepository(db), [db]);
  const { medications } = useMedicationState();
  const [state, dispatch] = useReducer(doseReducer, {
    todayLogs: [],
    isLoading: true,
  });

  const refreshTodayLogs = useCallback(async () => {
    const start = getTodayStart().toISOString();
    const end = getTodayEnd().toISOString();
    const logs = await repo.getByDateRange(start, end);
    dispatch({ type: 'SET_TODAY_LOGS', payload: logs });
  }, [repo]);

  useEffect(() => {
    refreshTodayLogs();
  }, [refreshTodayLogs]);

  const todaySchedule = useMemo(() => {
    return generateScheduledDoses(medications, new Date(), state.todayLogs);
  }, [medications, state.todayLogs]);

  const doseState = useMemo(
    () => ({
      todayLogs: state.todayLogs,
      todaySchedule,
      isLoading: state.isLoading,
    }),
    [state.todayLogs, todaySchedule, state.isLoading]
  );

  const actions = useMemo(
    () => ({
      logDose: async (
        medicationId: string,
        scheduledAt: string,
        status: DoseStatus,
        notes?: string
      ) => {
        const entry = await repo.logDose(medicationId, scheduledAt, status, notes);
        dispatch({ type: 'ADD_LOG', payload: entry });
      },
      snoozeDose: async (
        medicationId: string,
        scheduledAt: string,
        minutes: number
      ) => {
        const snoozedUntil = new Date(
          Date.now() + minutes * 60 * 1000
        ).toISOString();
        const entry = await repo.snooze(medicationId, scheduledAt, snoozedUntil);
        dispatch({ type: 'ADD_LOG', payload: entry });
      },
      refreshTodayLogs,
      getLogsByDateRange: async (start: string, end: string) => {
        return repo.getByDateRange(start, end);
      },
      getAdherenceByDateRange: async (start: string, end: string) => {
        return repo.getAdherenceByDateRange(start, end);
      },
    }),
    [repo, refreshTodayLogs]
  );

  return (
    <DoseStateContext.Provider value={doseState}>
      <DoseActionsContext.Provider value={actions}>
        {children}
      </DoseActionsContext.Provider>
    </DoseStateContext.Provider>
  );
}
