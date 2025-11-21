import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePeopleStore } from '../store/peopleStore';
import { useMomentsStore } from '../store/momentsStore';
import { GlassCard } from '../components/GlassCard';
import { SeroButton } from '../components/SeroButton';
import { AvatarEmoji } from '../components/AvatarEmoji';
import { PillTag } from '../components/PillTag';
import { colors } from '../theme/colors';

export const PersonDetailScreen: React.FC = ({ route, navigation }: any) => {
  const { personId } = route.params;
  const getPerson = usePeopleStore((state) => state.getPerson);
  const getMomentsByPerson = useMomentsStore((state) => state.getMomentsByPerson);
  
  const person = getPerson(personId);
  const moments = getMomentsByPerson(personId);

  if (!person) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Person not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <AvatarEmoji emoji={person.emoji} size={80} />
          <Text style={styles.name}>{person.name}</Text>
          <PillTag label={person.relationshipType} variant="accent" />
        </View>

        {person.birthday && (
          <GlassCard style={styles.section}>
            <Text style={styles.sectionTitle}>Important Dates</Text>
            <Text style={styles.dateText}>Birthday: {person.birthday}</Text>
          </GlassCard>
        )}

        {person.tags && person.tags.length > 0 && (
          <GlassCard style={styles.section}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <View style={styles.tagsRow}>
              {person.tags.map((tag, index) => (
                <PillTag key={index} label={tag} />
              ))}
            </View>
          </GlassCard>
        )}

        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Moments</Text>
          {moments.length === 0 ? (
            <Text style={styles.emptyText}>No moments yet</Text>
          ) : (
            moments.map((moment) => (
              <View key={moment.id} style={styles.momentItem}>
                <Text style={styles.momentText}>{moment.text}</Text>
                <View style={styles.momentMeta}>
                  <PillTag label={moment.category} />
                  <Text style={styles.momentDate}>
                    {new Date(moment.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            ))
          )}
        </GlassCard>

        <SeroButton
          title={`Add moment for ${person.name}`}
          onPress={() => navigation.navigate('AddMoment', { personId: person.id })}
          variant="primary"
          style={styles.button}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  name: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 12,
  },
  dateText: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  momentItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.divider,
  },
  momentText: {
    fontSize: 16,
    color: colors.text.primary,
    marginBottom: 8,
    lineHeight: 24,
  },
  momentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  momentDate: {
    fontSize: 12,
    color: colors.text.muted,
  },
  emptyText: {
    fontSize: 14,
    color: colors.text.muted,
    fontStyle: 'italic',
  },
  button: {
    marginTop: 8,
  },
  errorText: {
    fontSize: 16,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 40,
  },
});

