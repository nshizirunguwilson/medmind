import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useCaregiverActions } from '@/context/CaregiverContext';
import { CaregiverAlertConfig, AlertTrigger } from '@/types/caregiver';

const ALERT_TRIGGERS: { trigger: AlertTrigger; label: string; description: string }[] = [
  { trigger: 'missed_dose', label: 'Missed Dose', description: 'Alert when a dose is missed' },
  { trigger: 'low_refill', label: 'Low Refill', description: 'Alert when pills are running low' },
  { trigger: 'streak_broken', label: 'Streak Broken', description: 'Alert when adherence streak breaks' },
];

export default function AddCaregiverScreen() {
  const router = useRouter();
  const { addCaregiver } = useCaregiverActions();
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [alerts, setAlerts] = useState<Record<AlertTrigger, boolean>>({
    missed_dose: true,
    low_refill: false,
    streak_broken: false,
  });
  const [loading, setLoading] = useState(false);

  const toggleAlert = (trigger: AlertTrigger) => {
    setAlerts((prev) => ({ ...prev, [trigger]: !prev[trigger] }));
  };

  const handleSave = async () => {
    if (!name.trim() || !relationship.trim()) {
      Alert.alert('Error', 'Name and relationship are required');
      return;
    }
    setLoading(true);
    try {
      const alertConfigs: CaregiverAlertConfig[] = ALERT_TRIGGERS.map((t) => ({
        trigger: t.trigger,
        enabled: alerts[t.trigger],
        delayMinutes: 30,
        missedThreshold: 1,
      }));
      await addCaregiver({ name, relationship, phone: phone || undefined, email: email || undefined, alertConfigs });
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to add caregiver');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.title}>Add Caregiver</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Input label="Name *" value={name} onChangeText={setName} placeholder="Full name" autoCapitalize="words" />
        <Input label="Relationship *" value={relationship} onChangeText={setRelationship} placeholder="e.g. Spouse, Parent, Doctor" />
        <Input label="Phone" value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" />
        <Input label="Email" value={email} onChangeText={setEmail} placeholder="Email address" keyboardType="email-address" autoCapitalize="none" />

        <Text style={styles.sectionTitle}>Alert Preferences</Text>
        {ALERT_TRIGGERS.map((t) => (
          <View key={t.trigger} style={styles.alertRow}>
            <View style={styles.alertInfo}>
              <Text style={styles.alertLabel}>{t.label}</Text>
              <Text style={styles.alertDesc}>{t.description}</Text>
            </View>
            <Switch
              value={alerts[t.trigger]}
              onValueChange={() => toggleAlert(t.trigger)}
              trackColor={{ true: Colors.primary[500] }}
            />
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Add Caregiver" onPress={handleSave} size="lg" fullWidth loading={loading} disabled={!name.trim() || !relationship.trim()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral[0] },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  title: { fontSize: 18, fontWeight: '600', color: Colors.neutral[900] },
  scroll: { paddingHorizontal: Spacing['2xl'], paddingTop: Spacing.lg },
  sectionTitle: {
    fontSize: 16, fontWeight: '600', color: Colors.neutral[900],
    marginTop: Spacing.lg, marginBottom: Spacing.md,
  },
  alertRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.neutral[100],
  },
  alertInfo: { flex: 1 },
  alertLabel: { fontSize: 15, fontWeight: '500', color: Colors.neutral[800] },
  alertDesc: { fontSize: 13, color: Colors.neutral[500], marginTop: 1 },
  footer: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['2xl'] },
});
