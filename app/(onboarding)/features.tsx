import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius } from '@/constants/theme';
import { Button } from '@/components/ui/Button';

const FEATURES = [
  {
    icon: 'notifications' as const,
    title: 'Smart Reminders',
    description: 'Get timely notifications for every dose with snooze and quick-action buttons.',
    color: Colors.primary[500],
  },
  {
    icon: 'calendar' as const,
    title: 'Adherence Tracking',
    description: 'View your medication history on a color-coded calendar and track your streak.',
    color: Colors.success[500],
  },
  {
    icon: 'warning' as const,
    title: 'Drug Interactions',
    description: 'Get instant warnings when medications may interact with each other.',
    color: Colors.warning[500],
  },
  {
    icon: 'people' as const,
    title: 'Caregiver Alerts',
    description: 'Keep family or caregivers informed when doses are missed.',
    color: Colors.danger[500],
  },
  {
    icon: 'refresh-circle' as const,
    title: 'Refill Tracking',
    description: "Know when it's time to refill before you run out.",
    color: Colors.primary[400],
  },
];

export default function FeaturesScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Everything you need</Text>
        <Text style={styles.subtitle}>
          MedMind helps you manage every aspect of your medication routine.
        </Text>

        {FEATURES.map((feature, index) => (
          <View key={index} style={styles.featureCard}>
            <View style={[styles.iconCircle, { backgroundColor: feature.color + '15' }]}>
              <Ionicons name={feature.icon} size={24} color={feature.color} />
            </View>
            <View style={styles.featureInfo}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDesc}>{feature.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={() => router.push('/(onboarding)/setup-profile')}
          size="lg"
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[0],
  },
  scroll: {
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing['3xl'],
    paddingBottom: Spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.neutral[900],
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.neutral[500],
    marginBottom: Spacing['3xl'],
    lineHeight: 24,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing['2xl'],
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureInfo: {
    flex: 1,
    marginLeft: Spacing.lg,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.neutral[900],
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 14,
    color: Colors.neutral[500],
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: Spacing['3xl'],
  },
});
