import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMomentsStore } from '../store/momentsStore';
import { usePeopleStore } from '../store/peopleStore';
import { GlassCard } from '../components/GlassCard';
import { GlassFAB } from '../components/GlassFAB';
import { AvatarEmoji } from '../components/AvatarEmoji';
import { PillTag } from '../components/PillTag';
import { colors } from '../theme/colors';

export const MomentsScreen: React.FC = ({ navigation }: any) => {
  const moments = useMomentsStore((state) => state.moments);
  const getPerson = usePeopleStore((state) => state.getPerson);

  // Sort by createdAt descending
  const sortedMoments = [...moments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {sortedMoments.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No moments yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add a moment</Text>
          </View>
        ) : (
          sortedMoments.map((moment) => {
            const person = getPerson(moment.personId);
            return (
              <TouchableOpacity
                key={moment.id}
                onPress={() => navigation.navigate('PersonDetail', { personId: moment.personId })}
              >
                <GlassCard>
                  <View style={styles.momentHeader}>
                    <AvatarEmoji emoji={person?.emoji} size={40} />
                    <View style={styles.momentHeaderText}>
                      <Text style={styles.personName}>{person?.name || 'Unknown'}</Text>
                      <Text style={styles.momentDate}>
                        {new Date(moment.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.momentText}>{moment.text}</Text>
                  <View style={styles.momentFooter}>
                    <PillTag label={moment.category} variant="accent" />
                  </View>
                </GlassCard>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <GlassFAB
        onPress={() => navigation.navigate('AddMoment')}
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  momentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  momentHeaderText: {
    marginLeft: 12,
    flex: 1,
  },
  personName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  momentDate: {
    fontSize: 12,
    color: colors.text.muted,
  },
  momentText: {
    fontSize: 16,
    color: colors.text.primary,
    lineHeight: 24,
    marginBottom: 12,
  },
  momentFooter: {
    flexDirection: 'row',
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

