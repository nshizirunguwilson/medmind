import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';

export default function AboutScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.title}>About</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.logoSection}>
          <View style={styles.iconContainer}>
            <Ionicons name="medical" size={48} color={Colors.primary[500]} />
          </View>
          <Text style={styles.appName}>MedMind</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>
            MedMind is your personal medication companion. It helps you stay on track with your medications through smart reminders, adherence tracking, drug interaction warnings, and caregiver alerts.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Features</Text>
          <FeatureItem icon="medical" text="Medication management" />
          <FeatureItem icon="notifications" text="Smart dose reminders" />
          <FeatureItem icon="calendar" text="Adherence tracking & history" />
          <FeatureItem icon="warning" text="Drug interaction checker" />
          <FeatureItem icon="people" text="Caregiver alerts" />
          <FeatureItem icon="refresh-circle" text="Refill tracking" />
          <FeatureItem icon="download" text="Data export" />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          <Text style={styles.description}>
            All your data is stored locally on your device. MedMind does not collect, transmit, or share any personal health information. Your medication data never leaves your phone.
          </Text>
        </View>

        <Text style={styles.disclaimer}>
          MedMind is not a substitute for professional medical advice. Always consult your healthcare provider for medical decisions.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function FeatureItem({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.featureRow}>
      <Ionicons name={icon} size={18} color={Colors.primary[500]} />
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral[50] },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  title: { fontSize: 20, fontWeight: '600', color: Colors.neutral[900] },
  scroll: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing['3xl'] },
  logoSection: { alignItems: 'center', paddingVertical: Spacing['3xl'] },
  iconContainer: {
    width: 88, height: 88, borderRadius: 22,
    backgroundColor: Colors.primary[50], alignItems: 'center', justifyContent: 'center',
  },
  appName: { fontSize: 28, fontWeight: '700', color: Colors.primary[500], marginTop: Spacing.md },
  version: { fontSize: 14, color: Colors.neutral[500], marginTop: Spacing.xs },
  card: {
    backgroundColor: Colors.neutral[0], borderRadius: BorderRadius.lg,
    padding: Spacing.xl, marginBottom: Spacing.lg, ...Shadows.sm,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.neutral[900], marginBottom: Spacing.sm },
  description: { fontSize: 15, color: Colors.neutral[600], lineHeight: 22 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.sm },
  featureText: { fontSize: 15, color: Colors.neutral[700] },
  disclaimer: {
    fontSize: 12, color: Colors.neutral[400], textAlign: 'center',
    lineHeight: 18, paddingHorizontal: Spacing.lg, marginTop: Spacing.sm,
  },
});
