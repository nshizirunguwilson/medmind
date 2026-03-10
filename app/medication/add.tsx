import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { MedicationIcon } from '@/components/medication/MedicationIcon';
import { useMedicationActions, useMedicationState } from '@/context/MedicationContext';
import { InteractionService } from '@/services/InteractionService';
import {
  MedicationFormData, MedicationForm, MedicationColor,
  DoseTime, FrequencyType, DayOfWeek,
} from '@/types/medication';
import { MEDICATION_FORMS, MEDICATION_COLORS, DAY_LABELS, TIME_PRESETS } from '@/constants/medication';
import { generateId } from '@/utils/id';
import { formatTime, getToday } from '@/utils/date';
import { validateMedicationName, validateDosage, validateDoseTimes } from '@/utils/validation';

type Step = 'basics' | 'schedule' | 'details' | 'review';
const STEPS: Step[] = ['basics', 'schedule', 'details', 'review'];

export default function AddMedicationScreen() {
  const router = useRouter();
  const { addMedication } = useMedicationActions();
  const { medications } = useMedicationState();
  const [step, setStep] = useState<Step>('basics');
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [dosage, setDosage] = useState('');
  const [form, setForm] = useState<MedicationForm>('tablet');
  const [color, setColor] = useState<MedicationColor>('blue');
  const [frequencyType, setFrequencyType] = useState<FrequencyType>('daily');
  const [daysOfWeek, setDaysOfWeek] = useState<DayOfWeek[]>([]);
  const [intervalDays, setIntervalDays] = useState('2');
  const [doseTimes, setDoseTimes] = useState<DoseTime[]>([
    { id: generateId(), hour: 8, minute: 0, label: 'Morning' },
  ]);
  const [instructions, setInstructions] = useState('');
  const [prescribedBy, setPrescribedBy] = useState('');
  const [currentPillCount, setCurrentPillCount] = useState('');
  const [totalPillCount, setTotalPillCount] = useState('');
  const [notes, setNotes] = useState('');

  const stepIndex = STEPS.indexOf(step);

  const goNext = () => {
    if (step === 'basics') {
      const nameErr = validateMedicationName(name);
      const dosageErr = validateDosage(dosage);
      if (nameErr || dosageErr) {
        Alert.alert('Missing Information', nameErr || dosageErr || '');
        return;
      }
    }
    if (step === 'schedule') {
      const timeErr = validateDoseTimes(doseTimes);
      if (timeErr) {
        Alert.alert('Missing Information', timeErr);
        return;
      }
      if (frequencyType === 'weekly' && daysOfWeek.length === 0) {
        Alert.alert('Missing Information', 'Select at least one day of the week');
        return;
      }
    }
    const next = STEPS[stepIndex + 1];
    if (next) setStep(next);
  };

  const goBack = () => {
    const prev = STEPS[stepIndex - 1];
    if (prev) setStep(prev);
    else router.back();
  };

  const addDoseTime = (preset: { label: string; hour: number; minute: number }) => {
    const exists = doseTimes.find((t) => t.hour === preset.hour && t.minute === preset.minute);
    if (exists) return;
    setDoseTimes([...doseTimes, { id: generateId(), ...preset }]);
  };

  const removeDoseTime = (id: string) => {
    if (doseTimes.length <= 1) return;
    setDoseTimes(doseTimes.filter((t) => t.id !== id));
  };

  const toggleDay = (day: DayOfWeek) => {
    if (daysOfWeek.includes(day)) {
      setDaysOfWeek(daysOfWeek.filter((d) => d !== day));
    } else {
      setDaysOfWeek([...daysOfWeek, day]);
    }
  };

  const interactions = React.useMemo(() => {
    if (!name.trim()) return null;
    return InteractionService.checkInteractions(name, medications);
  }, [name, medications]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const data: MedicationFormData = {
        name, genericName, dosage, form, color,
        frequencyType, daysOfWeek, intervalDays: parseInt(intervalDays) || 2,
        doseTimes, instructions, prescribedBy,
        startDate: getToday(), endDate: '',
        currentPillCount, totalPillCount,
        refillReminderDays: '7', notes,
      };
      await addMedication(data);
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to add medication. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name={stepIndex === 0 ? 'close' : 'arrow-back'} size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Medication</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Step Indicator */}
      <View style={styles.stepIndicator}>
        {STEPS.map((s, i) => (
          <View
            key={s}
            style={[
              styles.stepDot,
              i <= stepIndex && styles.stepDotActive,
            ]}
          />
        ))}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {step === 'basics' && (
            <View>
              <Text style={styles.stepTitle}>Medication Details</Text>
              <Input label="Medication Name *" value={name} onChangeText={setName} placeholder="e.g. Metformin" autoCapitalize="words" />
              <Input label="Generic Name" value={genericName} onChangeText={setGenericName} placeholder="Optional" autoCapitalize="words" />
              <Input label="Dosage *" value={dosage} onChangeText={setDosage} placeholder="e.g. 500mg" />

              <Text style={styles.label}>Form</Text>
              <View style={styles.formGrid}>
                {MEDICATION_FORMS.map((f) => (
                  <TouchableOpacity
                    key={f.value}
                    style={[styles.formChip, form === f.value && styles.formChipActive]}
                    onPress={() => setForm(f.value)}
                  >
                    <Ionicons
                      name={f.icon as keyof typeof Ionicons.glyphMap}
                      size={18}
                      color={form === f.value ? Colors.primary[500] : Colors.neutral[500]}
                    />
                    <Text style={[styles.formChipText, form === f.value && styles.formChipTextActive]}>
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Color</Text>
              <View style={styles.colorRow}>
                {MEDICATION_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c.value}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: Colors.pill[c.value] },
                      color === c.value && styles.colorCircleActive,
                    ]}
                    onPress={() => setColor(c.value)}
                  >
                    {color === c.value && (
                      <Ionicons name="checkmark" size={16} color={c.value === 'white' ? Colors.neutral[700] : '#fff'} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {step === 'schedule' && (
            <View>
              <Text style={styles.stepTitle}>Schedule</Text>

              <Text style={styles.label}>Frequency</Text>
              <View style={styles.freqRow}>
                {(['daily', 'weekly', 'custom'] as FrequencyType[]).map((f) => (
                  <TouchableOpacity
                    key={f}
                    style={[styles.freqChip, frequencyType === f && styles.freqChipActive]}
                    onPress={() => setFrequencyType(f)}
                  >
                    <Text style={[styles.freqChipText, frequencyType === f && styles.freqChipTextActive]}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {frequencyType === 'weekly' && (
                <View style={styles.daysRow}>
                  {DAY_LABELS.map((d) => (
                    <TouchableOpacity
                      key={d.value}
                      style={[styles.dayChip, daysOfWeek.includes(d.value) && styles.dayChipActive]}
                      onPress={() => toggleDay(d.value)}
                    >
                      <Text style={[styles.dayChipText, daysOfWeek.includes(d.value) && styles.dayChipTextActive]}>
                        {d.short}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {frequencyType === 'custom' && (
                <Input
                  label="Every N days"
                  value={intervalDays}
                  onChangeText={setIntervalDays}
                  keyboardType="number-pad"
                  placeholder="2"
                />
              )}

              <Text style={styles.label}>Dose Times</Text>
              {doseTimes.map((t) => (
                <View key={t.id} style={styles.timeItem}>
                  <Ionicons name="time" size={20} color={Colors.primary[500]} />
                  <Text style={styles.timeText}>
                    {formatTime(t.hour, t.minute)}
                    {t.label ? ` (${t.label})` : ''}
                  </Text>
                  {doseTimes.length > 1 && (
                    <TouchableOpacity onPress={() => removeDoseTime(t.id)}>
                      <Ionicons name="close-circle" size={22} color={Colors.danger[500]} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              <Text style={styles.sublabel}>Quick add:</Text>
              <View style={styles.presetRow}>
                {TIME_PRESETS.map((p) => {
                  const exists = doseTimes.find((t) => t.hour === p.hour && t.minute === p.minute);
                  return (
                    <TouchableOpacity
                      key={p.label}
                      style={[styles.presetChip, exists && styles.presetChipDisabled]}
                      onPress={() => addDoseTime(p)}
                      disabled={!!exists}
                    >
                      <Text style={[styles.presetChipText, exists && styles.presetChipTextDisabled]}>
                        {p.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {step === 'details' && (
            <View>
              <Text style={styles.stepTitle}>Additional Details</Text>
              <Input label="Instructions" value={instructions} onChangeText={setInstructions} placeholder="e.g. Take with food" />
              <Input label="Prescribed By" value={prescribedBy} onChangeText={setPrescribedBy} placeholder="Doctor name (optional)" />
              <Input label="Current Pill Count" value={currentPillCount} onChangeText={setCurrentPillCount} placeholder="e.g. 30" keyboardType="number-pad" />
              <Input label="Total Pills Per Refill" value={totalPillCount} onChangeText={setTotalPillCount} placeholder="e.g. 90" keyboardType="number-pad" />
              <Input label="Notes" value={notes} onChangeText={setNotes} placeholder="Any additional notes" multiline numberOfLines={3} />
            </View>
          )}

          {step === 'review' && (
            <View>
              <Text style={styles.stepTitle}>Review</Text>

              <Card variant="elevated" style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <MedicationIcon form={form} color={color} size={52} />
                  <View style={styles.reviewInfo}>
                    <Text style={styles.reviewName}>{name}</Text>
                    {genericName ? <Text style={styles.reviewGeneric}>{genericName}</Text> : null}
                    <Text style={styles.reviewDosage}>{dosage} {form}</Text>
                  </View>
                </View>

                <View style={styles.reviewDivider} />

                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Frequency</Text>
                  <Text style={styles.reviewValue}>
                    {frequencyType === 'daily' ? 'Every day' :
                     frequencyType === 'weekly' ? `${daysOfWeek.length} days/week` :
                     `Every ${intervalDays} days`}
                  </Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Times</Text>
                  <Text style={styles.reviewValue}>
                    {doseTimes.map((t) => formatTime(t.hour, t.minute)).join(', ')}
                  </Text>
                </View>
                {instructions ? (
                  <View style={styles.reviewRow}>
                    <Text style={styles.reviewLabel}>Instructions</Text>
                    <Text style={styles.reviewValue}>{instructions}</Text>
                  </View>
                ) : null}
                {currentPillCount ? (
                  <View style={styles.reviewRow}>
                    <Text style={styles.reviewLabel}>Pills</Text>
                    <Text style={styles.reviewValue}>{currentPillCount} remaining</Text>
                  </View>
                ) : null}
              </Card>

              {interactions?.hasConflicts && (
                <View style={styles.warningCard}>
                  <View style={styles.warningHeader}>
                    <Ionicons name="warning" size={22} color={Colors.danger[500]} />
                    <Text style={styles.warningTitle}>Drug Interactions Found</Text>
                  </View>
                  {interactions.conflicts.map((c, i) => (
                    <View key={i} style={styles.warningItem}>
                      <Badge
                        label={c.interaction.severity.toUpperCase()}
                        variant={c.interaction.severity === 'major' ? 'danger' : c.interaction.severity === 'moderate' ? 'warning' : 'info'}
                      />
                      <Text style={styles.warningText}>
                        <Text style={{ fontWeight: '600' }}>{c.existingMedicationName}</Text>: {c.interaction.description}
                      </Text>
                      <Text style={styles.warningAdvice}>{c.interaction.managementAdvice}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step === 'review' ? (
            <Button
              title={interactions?.hasConflicts ? 'Add Anyway' : 'Add Medication'}
              onPress={handleSubmit}
              size="lg"
              fullWidth
              loading={loading}
              variant={interactions?.hasConflicts ? 'danger' : 'primary'}
            />
          ) : (
            <Button title="Continue" onPress={goNext} size="lg" fullWidth />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral[0] },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: Colors.neutral[900] },
  stepIndicator: {
    flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  stepDot: {
    width: 32, height: 4, borderRadius: 2, backgroundColor: Colors.neutral[200],
  },
  stepDotActive: { backgroundColor: Colors.primary[500] },
  scroll: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing.lg },
  stepTitle: {
    fontSize: 22, fontWeight: '700', color: Colors.neutral[900], marginBottom: Spacing['2xl'],
  },
  label: {
    fontSize: 14, fontWeight: '500', color: Colors.neutral[700], marginBottom: Spacing.sm, marginTop: Spacing.sm,
  },
  sublabel: {
    fontSize: 13, color: Colors.neutral[500], marginBottom: Spacing.sm, marginTop: Spacing.lg,
  },
  formGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  formChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.neutral[200],
    backgroundColor: Colors.neutral[50],
  },
  formChipActive: { borderColor: Colors.primary[500], backgroundColor: Colors.primary[50] },
  formChipText: { fontSize: 13, color: Colors.neutral[600] },
  formChipTextActive: { color: Colors.primary[600], fontWeight: '500' },
  colorRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg, flexWrap: 'wrap' },
  colorCircle: {
    width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  colorCircleActive: { borderColor: Colors.neutral[800], borderWidth: 3 },
  freqRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  freqChip: {
    flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md,
    borderWidth: 1.5, borderColor: Colors.neutral[200], alignItems: 'center',
  },
  freqChipActive: { borderColor: Colors.primary[500], backgroundColor: Colors.primary[50] },
  freqChipText: { fontSize: 14, fontWeight: '500', color: Colors.neutral[600] },
  freqChipTextActive: { color: Colors.primary[600] },
  daysRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  dayChip: {
    flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.sm,
    borderWidth: 1.5, borderColor: Colors.neutral[200], alignItems: 'center',
  },
  dayChipActive: { borderColor: Colors.primary[500], backgroundColor: Colors.primary[500] },
  dayChipText: { fontSize: 13, fontWeight: '500', color: Colors.neutral[600] },
  dayChipTextActive: { color: '#fff' },
  timeItem: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.neutral[100],
  },
  timeText: { flex: 1, fontSize: 15, color: Colors.neutral[800] },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  presetChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full, backgroundColor: Colors.primary[50],
  },
  presetChipDisabled: { backgroundColor: Colors.neutral[100] },
  presetChipText: { fontSize: 13, color: Colors.primary[600], fontWeight: '500' },
  presetChipTextDisabled: { color: Colors.neutral[400] },
  reviewCard: { marginBottom: Spacing.lg },
  reviewHeader: { flexDirection: 'row', alignItems: 'center' },
  reviewInfo: { marginLeft: Spacing.lg, flex: 1 },
  reviewName: { fontSize: 20, fontWeight: '700', color: Colors.neutral[900] },
  reviewGeneric: { fontSize: 14, color: Colors.neutral[500] },
  reviewDosage: { fontSize: 15, color: Colors.neutral[600], marginTop: 2 },
  reviewDivider: { height: 1, backgroundColor: Colors.neutral[100], marginVertical: Spacing.lg },
  reviewRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  reviewLabel: { fontSize: 14, color: Colors.neutral[500] },
  reviewValue: { fontSize: 14, fontWeight: '500', color: Colors.neutral[800], textAlign: 'right', flex: 1, marginLeft: Spacing.lg },
  warningCard: {
    backgroundColor: Colors.danger[50], borderRadius: BorderRadius.lg,
    padding: Spacing.lg, borderWidth: 1, borderColor: Colors.danger[100],
  },
  warningHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  warningTitle: { fontSize: 16, fontWeight: '600', color: Colors.danger[700] },
  warningItem: { marginBottom: Spacing.md },
  warningText: { fontSize: 14, color: Colors.neutral[700], marginTop: Spacing.xs, lineHeight: 20 },
  warningAdvice: { fontSize: 13, color: Colors.neutral[500], marginTop: 4, fontStyle: 'italic' },
  footer: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['2xl'], paddingTop: Spacing.sm },
});
