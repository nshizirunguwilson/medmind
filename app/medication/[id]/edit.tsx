import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';
import { useMedicationState, useMedicationActions } from '@/context/MedicationContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function EditMedicationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { medications } = useMedicationState();
  const { updateMedication } = useMedicationActions();

  const med = useMemo(() => medications.find((m) => m.id === id), [medications, id]);
  const [name, setName] = useState(med?.name ?? '');
  const [dosage, setDosage] = useState(med?.dosage ?? '');
  const [instructions, setInstructions] = useState(med?.instructions ?? '');
  const [prescribedBy, setPrescribedBy] = useState(med?.prescribedBy ?? '');
  const [currentPillCount, setCurrentPillCount] = useState(String(med?.currentPillCount ?? ''));
  const [notes, setNotes] = useState(med?.notes ?? '');
  const [loading, setLoading] = useState(false);

  if (!med) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Medication not found</Text>
      </SafeAreaView>
    );
  }

  const handleSave = async () => {
    if (!name.trim() || !dosage.trim()) {
      Alert.alert('Error', 'Name and dosage are required');
      return;
    }
    setLoading(true);
    try {
      await updateMedication(id!, {
        name, dosage, instructions, prescribedBy,
        currentPillCount, notes,
      });
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to update medication');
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
        <Text style={styles.title}>Edit Medication</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Input label="Name" value={name} onChangeText={setName} />
        <Input label="Dosage" value={dosage} onChangeText={setDosage} />
        <Input label="Instructions" value={instructions} onChangeText={setInstructions} />
        <Input label="Prescribed By" value={prescribedBy} onChangeText={setPrescribedBy} />
        <Input label="Current Pill Count" value={currentPillCount} onChangeText={setCurrentPillCount} keyboardType="number-pad" />
        <Input label="Notes" value={notes} onChangeText={setNotes} multiline numberOfLines={3} />
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Save Changes" onPress={handleSave} size="lg" fullWidth loading={loading} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral[0] },
  notFound: { fontSize: 16, color: Colors.neutral[500], textAlign: 'center', marginTop: 100 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  title: { fontSize: 18, fontWeight: '600', color: Colors.neutral[900] },
  scroll: { paddingHorizontal: Spacing['2xl'], paddingTop: Spacing.lg },
  footer: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['2xl'] },
});
