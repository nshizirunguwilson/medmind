import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const [enabled, setEnabled] = useState(true);
  const [sound, setSound] = useState(true);
  const [vibration, setVibration] = useState(true);
  const [missedAlert, setMissedAlert] = useState(true);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <SettingRow
            label="Enable Notifications"
            description="Receive dose reminders"
            value={enabled}
            onToggle={setEnabled}
          />
          <SettingRow
            label="Sound"
            description="Play sound with notifications"
            value={sound}
            onToggle={setSound}
          />
          <SettingRow
            label="Vibration"
            description="Vibrate with notifications"
            value={vibration}
            onToggle={setVibration}
          />
          <SettingRow
            label="Missed Dose Alerts"
            description="Alert when a dose is 30+ minutes overdue"
            value={missedAlert}
            onToggle={setMissedAlert}
          />
        </View>

        <Text style={styles.hint}>
          Notification settings are stored locally. You can also manage notifications in your device settings.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  label, description, value, onToggle,
}: {
  label: string; description: string; value: boolean; onToggle: (v: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDesc}>{description}</Text>
      </View>
      <Switch value={value} onValueChange={onToggle} trackColor={{ true: Colors.primary[500] }} />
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
  scroll: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg },
  card: {
    backgroundColor: Colors.neutral[0], borderRadius: BorderRadius.lg,
    overflow: 'hidden', ...Shadows.sm,
  },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.neutral[100],
  },
  settingInfo: { flex: 1, marginRight: Spacing.lg },
  settingLabel: { fontSize: 16, fontWeight: '500', color: Colors.neutral[900] },
  settingDesc: { fontSize: 13, color: Colors.neutral[500], marginTop: 2 },
  hint: {
    fontSize: 13, color: Colors.neutral[400], marginTop: Spacing.lg,
    paddingHorizontal: Spacing.xs, lineHeight: 18,
  },
});
