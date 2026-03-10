import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useUserState } from '@/context/UserContext';
import { useMedicationState } from '@/context/MedicationContext';
import { useCaregiverState } from '@/context/CaregiverContext';

interface SettingsItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
}

function SettingsItem({ icon, iconColor, title, subtitle, onPress }: SettingsItemProps) {
  return (
    <TouchableOpacity style={styles.settingsItem} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.settingsIcon, { backgroundColor: iconColor + '15' }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.settingsInfo}>
        <Text style={styles.settingsTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingsSubtitle}>{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.neutral[400]} />
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useUserState();
  const { medications } = useMedicationState();
  const { caregivers } = useCaregiverState();

  const activeMeds = medications.filter((m) => m.isActive).length;
  const activeCaregivers = caregivers.filter((c) => c.isActive).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>Profile</Text>

        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.firstName?.[0] || 'U').toUpperCase()}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>
              {user?.firstName} {user?.lastName}
            </Text>
            <Text style={styles.userDetail}>
              {activeMeds} active medication{activeMeds !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Medications</Text>
          <View style={styles.settingsCard}>
            <SettingsItem
              icon="medical"
              iconColor={Colors.primary[500]}
              title="My Medications"
              subtitle={`${activeMeds} active`}
              onPress={() => router.push('/(tabs)/medications')}
            />
            <SettingsItem
              icon="refresh-circle"
              iconColor={Colors.warning[500]}
              title="Refill Tracking"
              onPress={() => router.push('/refill')}
            />
          </View>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>People</Text>
          <View style={styles.settingsCard}>
            <SettingsItem
              icon="people"
              iconColor={Colors.success[500]}
              title="Caregivers & Family"
              subtitle={`${activeCaregivers} contact${activeCaregivers !== 1 ? 's' : ''}`}
              onPress={() => router.push('/caregiver')}
            />
          </View>
        </View>

        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          <View style={styles.settingsCard}>
            <SettingsItem
              icon="notifications"
              iconColor={Colors.primary[400]}
              title="Notification Preferences"
              onPress={() => router.push('/settings/notifications')}
            />
            <SettingsItem
              icon="download"
              iconColor={Colors.neutral[600]}
              title="Export Data"
              onPress={() => router.push('/settings/data-export')}
            />
            <SettingsItem
              icon="information-circle"
              iconColor={Colors.neutral[500]}
              title="About MedMind"
              onPress={() => router.push('/settings/about')}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.neutral[900],
    paddingTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral[0],
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing['2xl'],
    ...Shadows.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.neutral[0],
  },
  userInfo: {
    marginLeft: Spacing.lg,
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.neutral[900],
  },
  userDetail: {
    fontSize: 14,
    color: Colors.neutral[500],
    marginTop: 2,
  },
  settingsSection: {
    marginBottom: Spacing['2xl'],
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.neutral[500],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    paddingLeft: Spacing.xs,
  },
  settingsCard: {
    backgroundColor: Colors.neutral[0],
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.neutral[900],
  },
  settingsSubtitle: {
    fontSize: 13,
    color: Colors.neutral[500],
    marginTop: 1,
  },
});
