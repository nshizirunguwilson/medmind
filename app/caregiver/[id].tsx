import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useCaregiverState, useCaregiverActions } from '@/context/CaregiverContext';
import { AlertTrigger } from '@/types/caregiver';

const ALERT_TRIGGERS: { trigger: AlertTrigger; label: string }[] = [
  { trigger: 'missed_dose', label: 'Missed Dose' },
  { trigger: 'low_refill', label: 'Low Refill' },
  { trigger: 'streak_broken', label: 'Streak Broken' },
];

export default function CaregiverDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { caregivers } = useCaregiverState();
  const { updateCaregiver, deleteCaregiver } = useCaregiverActions();
  const caregiver = useMemo(() => caregivers.find((c) => c.id === id), [caregivers, id]);

  const [name, setName] = useState(caregiver?.name ?? '');
  const [relationship, setRelationship] = useState(caregiver?.relationship ?? '');
  const [phone, setPhone] = useState(caregiver?.phone ?? '');
  const [email, setEmail] = useState(caregiver?.email ?? '');
  const [alerts, setAlerts] = useState<Record<AlertTrigger, boolean>>(() => {
    const map: Record<AlertTrigger, boolean> = { missed_dose: false, low_refill: false, streak_broken: false };
    caregiver?.alertConfigs.forEach((a) => { map[a.trigger] = a.enabled; });
    return map;
  });
  const [loading, setLoading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  if (!caregiver) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ textAlign: 'center', marginTop: 100, color: Colors.neutral[500] }}>Not found</Text>
      </SafeAreaView>
    );
  }

  const handleSave = async () => {
    if (!name.trim() || !relationship.trim()) {
      Alert.alert('Error', 'Name and relationship are required');
      return;
    }
    setLoading(true);
    try {
      const alertConfigs = ALERT_TRIGGERS.map((t) => ({
        trigger: t.trigger,
        enabled: alerts[t.trigger],
        delayMinutes: 30,
        missedThreshold: 1,
      }));
      await updateCaregiver(id!, { name, relationship, phone, email, alertConfigs });
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setShowDelete(false);
    await deleteCaregiver(id!);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Caregiver</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Input label="Name" value={name} onChangeText={setName} autoCapitalize="words" />
        <Input label="Relationship" value={relationship} onChangeText={setRelationship} />
        <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

        <Text style={styles.sectionTitle}>Alert Preferences</Text>
        {ALERT_TRIGGERS.map((t) => (
          <View key={t.trigger} style={styles.alertRow}>
            <Text style={styles.alertLabel}>{t.label}</Text>
            <Switch
              value={alerts[t.trigger]}
              onValueChange={() => setAlerts((prev) => ({ ...prev, [t.trigger]: !prev[t.trigger] }))}
              trackColor={{ true: Colors.primary[500] }}
            />
          </View>
        ))}

        <Button title="Delete Caregiver" onPress={() => setShowDelete(true)} variant="danger" fullWidth style={{ marginTop: 32 }} />
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Save Changes" onPress={handleSave} size="lg" fullWidth loading={loading} />
      </View>

      <ConfirmDialog
        visible={showDelete}
        title="Delete Caregiver"
        message={`Remove ${caregiver.name} from your caregiver list?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
        destructive
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral[0] },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  title: { fontSize: 18, fontWeight: '600', color: Colors.neutral[900] },
  scroll: { paddingHorizontal: 24, paddingTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.neutral[900], marginTop: 24, marginBottom: 12 },
  alertRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.neutral[100],
  },
  alertLabel: { fontSize: 15, fontWeight: '500', color: Colors.neutral[800] },
  footer: { paddingHorizontal: 24, paddingBottom: 24 },
});
