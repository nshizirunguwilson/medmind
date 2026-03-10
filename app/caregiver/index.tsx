import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useCaregiverState } from '@/context/CaregiverContext';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Caregiver } from '@/types/caregiver';

export default function CaregiverListScreen() {
  const router = useRouter();
  const { caregivers } = useCaregiverState();

  const renderItem = ({ item }: { item: Caregiver }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/caregiver/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.avatar}>
        <Ionicons name="person" size={24} color={Colors.primary[500]} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.relationship}>{item.relationship}</Text>
        {item.phone && <Text style={styles.contact}>{item.phone}</Text>}
        <View style={styles.alertBadges}>
          {item.alertConfigs.filter((a) => a.enabled).map((a) => (
            <Badge
              key={a.trigger}
              label={a.trigger.replace('_', ' ')}
              variant="info"
              size="sm"
            />
          ))}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.neutral[400]} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.title}>Caregivers</Text>
        <TouchableOpacity onPress={() => router.push('/caregiver/add')} style={styles.addBtn}>
          <Ionicons name="add" size={24} color={Colors.neutral[0]} />
        </TouchableOpacity>
      </View>

      {caregivers.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No caregivers added"
          message="Add family members or caregivers to receive alerts when you miss doses."
          actionLabel="Add Caregiver"
          onAction={() => router.push('/caregiver/add')}
        />
      ) : (
        <FlatList
          data={caregivers}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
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
  addBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary[500], alignItems: 'center', justifyContent: 'center',
  },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing['3xl'] },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.neutral[0], borderRadius: BorderRadius.lg,
    padding: Spacing.lg, marginBottom: Spacing.sm, ...Shadows.sm,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primary[50], alignItems: 'center', justifyContent: 'center',
  },
  info: { flex: 1, marginLeft: Spacing.md },
  name: { fontSize: 16, fontWeight: '600', color: Colors.neutral[900] },
  relationship: { fontSize: 13, color: Colors.neutral[500] },
  contact: { fontSize: 13, color: Colors.neutral[500] },
  alertBadges: { flexDirection: 'row', gap: Spacing.xs, marginTop: Spacing.xs, flexWrap: 'wrap' },
});
