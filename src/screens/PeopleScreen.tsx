import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { usePeopleStore } from '../store/peopleStore';
import { GlassCard } from '../components/GlassCard';
import { GlassFAB } from '../components/GlassFAB';
import { AvatarEmoji } from '../components/AvatarEmoji';
import { PillTag } from '../components/PillTag';
import { RelationshipType } from '../types';
import { colors } from '../theme/colors';

export const PeopleScreen: React.FC = ({ navigation }: any) => {
  const people = usePeopleStore((state) => state.people);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<RelationshipType | 'all'>('all');

  const filters: (RelationshipType | 'all')[] = ['all', 'family', 'friend', 'partner', 'work', 'other'];

  const filteredPeople = people.filter((person) => {
    const matchesSearch = person.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || person.relationshipType === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchContainer}>
        <BlurView intensity={20} style={styles.searchInput}>
          <TextInput
            style={styles.searchText}
            placeholder="Search people..."
            placeholderTextColor={colors.text.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </BlurView>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        <View style={styles.filterRow}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {filteredPeople.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No people yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add someone</Text>
          </View>
        ) : (
          filteredPeople.map((person) => (
            <TouchableOpacity
              key={person.id}
              onPress={() => navigation.navigate('PersonDetail', { personId: person.id })}
            >
              <GlassCard>
                <View style={styles.personRow}>
                  <AvatarEmoji emoji={person.emoji} size={56} />
                  <View style={styles.personInfo}>
                    <Text style={styles.personName}>{person.name}</Text>
                    <PillTag
                      label={person.relationshipType}
                      variant="accent"
                    />
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <GlassFAB
        onPress={() => navigation.navigate('AddPerson')}
        style={styles.fab}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  searchContainer: {
    padding: 16,
  },
  searchInput: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.glass.border,
    backgroundColor: colors.glass.overlay,
    overflow: 'hidden',
  },
  searchText: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.text.primary,
  },
  filterContainer: {
    marginBottom: 8,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.glass.border,
  },
  filterChipActive: {
    backgroundColor: colors.accent.primary,
    borderColor: colors.accent.primary,
  },
  filterText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  personInfo: {
    flex: 1,
    marginLeft: 16,
  },
  personName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: colors.text.secondary,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.text.muted,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
  },
});

