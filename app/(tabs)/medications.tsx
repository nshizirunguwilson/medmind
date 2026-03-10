import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius } from '@/constants/theme';
import { useMedicationState } from '@/context/MedicationContext';
import { MedicationCard } from '@/components/medication/MedicationCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { Medication } from '@/types/medication';

export default function MedicationsScreen() {
  const router = useRouter();
  const { medications } = useMedicationState();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return medications;
    return medications.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.genericName?.toLowerCase().includes(q) ||
        m.dosage.toLowerCase().includes(q)
    );
  }, [medications, search]);

  const active = useMemo(
    () => filtered.filter((m) => m.isActive),
    [filtered]
  );
  const inactive = useMemo(
    () => filtered.filter((m) => !m.isActive),
    [filtered]
  );

  const renderItem = ({ item }: { item: Medication }) => (
    <MedicationCard
      medication={item}
      onPress={() => router.push(`/medication/${item.id}`)}
    />
  );

  const sections = useMemo(() => {
    const items: ({ type: 'header'; title: string; count: number } | { type: 'med'; med: Medication })[] = [];

    if (active.length > 0) {
      items.push({ type: 'header', title: 'Active', count: active.length });
      active.forEach((m) => items.push({ type: 'med', med: m }));
    }
    if (inactive.length > 0) {
      items.push({ type: 'header', title: 'Inactive', count: inactive.length });
      inactive.forEach((m) => items.push({ type: 'med', med: m }));
    }
    return items;
  }, [active, inactive]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Medications</Text>
        <TouchableOpacity
          onPress={() => router.push('/medication/add')}
          style={styles.addButton}
        >
          <Ionicons name="add" size={24} color={Colors.neutral[0]} />
        </TouchableOpacity>
      </View>

      {medications.length > 0 && (
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={Colors.neutral[400]} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search medications..."
            placeholderTextColor={Colors.neutral[400]}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={Colors.neutral[400]} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {medications.length === 0 ? (
        <EmptyState
          icon="medical-outline"
          title="No medications"
          message="Add your medications to start tracking doses, interactions, and refills."
          actionLabel="Add Medication"
          onAction={() => router.push('/medication/add')}
        />
      ) : (
        <FlatList
          data={sections}
          keyExtractor={(item, idx) =>
            item.type === 'header' ? `h-${item.title}` : `m-${item.med.id}`
          }
          renderItem={({ item }) => {
            if (item.type === 'header') {
              return (
                <Text style={styles.sectionHeader}>
                  {item.title} ({item.count})
                </Text>
              );
            }
            return (
              <MedicationCard
                medication={item.med}
                onPress={() => router.push(`/medication/${item.med.id}`)}
              />
            );
          }}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.neutral[900],
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral[100],
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.neutral[900],
    marginLeft: Spacing.sm,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.neutral[600],
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
});
