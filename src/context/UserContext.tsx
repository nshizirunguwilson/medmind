import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { UserProfile } from '../types/user';
import { UserRepository } from '../services/repositories/UserRepository';
import { useSQLiteDatabase } from '../services/database/DatabaseProvider';

interface UserState {
  user: UserProfile | null;
  isLoading: boolean;
}

type UserAction =
  | { type: 'SET_USER'; payload: UserProfile | null }
  | { type: 'SET_LOADING'; payload: boolean };

function userReducer(state: UserState, action: UserAction): UserState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

const UserStateContext = createContext<UserState>({ user: null, isLoading: true });
const UserActionsContext = createContext<{
  createUser: (firstName: string, lastName: string) => Promise<UserProfile>;
  updateUser: (data: Partial<Pick<UserProfile, 'firstName' | 'lastName' | 'dateOfBirth'>>) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  refreshUser: () => Promise<void>;
}>({
  createUser: async () => { throw new Error('Not initialized'); },
  updateUser: async () => {},
  completeOnboarding: async () => {},
  refreshUser: async () => {},
});

export function useUserState() {
  return useContext(UserStateContext);
}

export function useUserActions() {
  return useContext(UserActionsContext);
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteDatabase();
  const repo = React.useMemo(() => new UserRepository(db), [db]);
  const [state, dispatch] = useReducer(userReducer, { user: null, isLoading: true });

  const refreshUser = useCallback(async () => {
    const user = await repo.get();
    dispatch({ type: 'SET_USER', payload: user });
  }, [repo]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const actions = React.useMemo(
    () => ({
      createUser: async (firstName: string, lastName: string) => {
        const user = await repo.create(firstName, lastName);
        dispatch({ type: 'SET_USER', payload: user });
        return user;
      },
      updateUser: async (data: Partial<Pick<UserProfile, 'firstName' | 'lastName' | 'dateOfBirth'>>) => {
        const user = await repo.update(data);
        dispatch({ type: 'SET_USER', payload: user });
      },
      completeOnboarding: async () => {
        await repo.completeOnboarding();
        await refreshUser();
      },
      refreshUser,
    }),
    [repo, refreshUser]
  );

  return (
    <UserStateContext.Provider value={state}>
      <UserActionsContext.Provider value={actions}>
        {children}
      </UserActionsContext.Provider>
    </UserStateContext.Provider>
  );
}
