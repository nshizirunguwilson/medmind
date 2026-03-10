import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { useMedicationState } from '@/context/MedicationContext';
import { useDoseActions } from '@/context/DoseContext';

export default function DataExportScreen() {
  const router = useRouter();
  const { medications } = useMedicationState();
  const { getLogsByDateRange } = useDoseActions();
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      // Get all dose logs from the past year
      const endDate = new Date().toISOString();
      const startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString();
      const logs = await getLogsByDateRange(startDate, endDate);

      // Build CSV
      const header = 'Medication,Dosage,Scheduled At,Status,Action At\n';
      const rows = logs.map((log) => {
        const med = medications.find((m) => m.id === log.medicationId);
        return `"${med?.name ?? 'Unknown'}","${med?.dosage ?? ''}","${log.scheduledAt}","${log.status}","${log.actionAt ?? ''}"`;
      }).join('\n');

      const csv = header + rows;
      const fileUri = (FileSystem as any).documentDirectory + 'medmind-export.csv';
      await (FileSystem as any).writeAsStringAsync(fileUri, csv);

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export MedMind Data',
        });
      } else {
        Alert.alert('Success', `Data exported to ${fileUri}`);
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to export data');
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
        <Text style={styles.title}>Export Data</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Ionicons name="document-text" size={48} color={Colors.primary[500]} />
          <Text style={styles.cardTitle}>Export Your Data</Text>
          <Text style={styles.cardDesc}>
            Download your medication list and dose history as a CSV file. You can share it with your doctor or import it into a spreadsheet.
          </Text>
          <Text style={styles.stats}>
            {medications.length} medications tracked
          </Text>
        </View>

        <Button
          title="Export as CSV"
          onPress={handleExport}
          size="lg"
          fullWidth
          loading={loading}
          icon={<Ionicons name="download-outline" size={20} color="#fff" />}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.neutral[50] },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  title: { fontSize: 20, fontWeight: '600', color: Colors.neutral[900] },
  scroll: { paddingHorizontal: Spacing.lg, paddingTop: Spacing['2xl'] },
  card: {
    backgroundColor: Colors.neutral[0], borderRadius: BorderRadius.xl,
    padding: Spacing['2xl'], alignItems: 'center', ...Shadows.md,
    marginBottom: Spacing['2xl'],
  },
  cardTitle: {
    fontSize: 20, fontWeight: '600', color: Colors.neutral[900],
    marginTop: Spacing.lg,
  },
  cardDesc: {
    fontSize: 15, color: Colors.neutral[500], textAlign: 'center',
    lineHeight: 22, marginTop: Spacing.sm,
  },
  stats: {
    fontSize: 14, fontWeight: '500', color: Colors.primary[500],
    marginTop: Spacing.lg,
  },
});
