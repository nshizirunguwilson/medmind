import React from 'react';
import { UserProvider } from './UserContext';
import { MedicationProvider } from './MedicationContext';
import { DoseProvider } from './DoseContext';
import { CaregiverProvider } from './CaregiverContext';

export function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <MedicationProvider>
        <DoseProvider>
          <CaregiverProvider>
            {children}
          </CaregiverProvider>
        </DoseProvider>
      </MedicationProvider>
    </UserProvider>
  );
}
