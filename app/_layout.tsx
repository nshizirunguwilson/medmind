import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DatabaseProvider } from '@/services/database/DatabaseProvider';
import { AppProvider } from '@/context/AppProvider';
import { Colors } from '@/constants/theme';

export default function RootLayout() {
  return (
    <DatabaseProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.neutral[50] },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="medication/add"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen name="medication/[id]/index" />
          <Stack.Screen name="medication/[id]/edit" />
          <Stack.Screen name="caregiver/index" />
          <Stack.Screen name="caregiver/add" />
          <Stack.Screen name="refill/index" />
          <Stack.Screen name="settings/notifications" />
          <Stack.Screen name="settings/data-export" />
          <Stack.Screen name="settings/about" />
        </Stack>
      </AppProvider>
    </DatabaseProvider>
  );
}
