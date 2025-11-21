import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { useAuthStore } from '../store/authStore';
import { usePeopleStore } from '../store/peopleStore';
import { GlassCard } from '../components/GlassCard';
import { SeroButton } from '../components/SeroButton';
import { EventCalendar, CalendarEvent } from '../components/EventCalendar';
import { EventModal } from '../components/EventModal';
import { ProfileCarousel } from '../components/ProfileCarousel';
import { colors } from '../theme/colors';

export const HomeScreen: React.FC = ({ navigation }: any) => {
  const user = useAuthStore((state) => state.user);
  const people = usePeopleStore((state) => state.people);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    opacity.value = withDelay(100, withTiming(1, { duration: 500 }));
    translateY.value = withDelay(100, withTiming(0, { duration: 500 }));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  // Mock calendar events
  const getMockEvents = (): CalendarEvent[] => {
    const today = new Date();
    const events: CalendarEvent[] = [];
    
    // Add events for the next 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Add some mock events
      if (i === 5) {
        const matchingPerson = people[0] || null;
        events.push({
          date: date.toISOString().split('T')[0],
          personName: matchingPerson?.name || 'Mum',
          personId: matchingPerson?.id,
          eventType: 'birthday',
          emoji: matchingPerson?.emoji || '👩',
        });
      }
      if (i === 12) {
        const matchingPerson = people[1] || null;
        events.push({
          date: date.toISOString().split('T')[0],
          personName: matchingPerson?.name || 'Ali',
          personId: matchingPerson?.id,
          eventType: 'anniversary',
          emoji: matchingPerson?.emoji || '👨',
        });
      }
      if (i === 20) {
        const matchingPerson = people[2] || null;
        events.push({
          date: date.toISOString().split('T')[0],
          personName: matchingPerson?.name || 'Sarah',
          personId: matchingPerson?.id,
          eventType: 'birthday',
          emoji: matchingPerson?.emoji || '👧',
        });
      }
      if (i === 25) {
        const matchingPerson = people[3] || null;
        events.push({
          date: date.toISOString().split('T')[0],
          personName: matchingPerson?.name || 'Dad',
          personId: matchingPerson?.id,
          eventType: 'special',
          emoji: matchingPerson?.emoji || '👨',
        });
      }
    }
    
    return events;
  };

  const calendarEvents = getMockEvents();

  const handleDatePress = (event: CalendarEvent | null, date: string) => {
    if (event) {
      setSelectedEvent(event);
      setModalVisible(true);
    } else {
      // For dates without events, you could show a different modal or do nothing
      // For now, we'll just not show anything
    }
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setTimeout(() => setSelectedEvent(null), 200);
  };

  // Mock highlights for MVP
  const highlights = [
    { id: '1', text: "Mum's birthday in 5 days 🎂", emoji: '🎂' },
    { id: '2', text: "You haven't checked in with Ali for 2 weeks 💬", emoji: '💬' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Animated.View style={animatedStyle}>
          <View style={styles.headerSection}>
            <Image
              source={require('../../assets/Sero-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.section}>
            <EventCalendar
              events={calendarEvents}
              onDatePress={handleDatePress}
            />
          </View>

          <View style={styles.highlightsSection}>
            <Text style={styles.sectionTitle}>Today's Highlights</Text>
            {highlights.map((highlight, index) => (
              <View key={highlight.id}>
                <GlassCard style={styles.highlightCard}>
                  <Text style={styles.highlightText}>{highlight.text}</Text>
                </GlassCard>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <ProfileCarousel
              people={people}
              onPersonSelect={(person) => {
                navigation.navigate('PersonDetail', { personId: person.id });
              }}
              onAddPerson={() => navigation.navigate('AddPerson')}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsGrid}>
              <SeroButton
                title="Person"
                onPress={() => navigation.navigate('AddPerson')}
                variant="secondary"
                style={styles.actionButton}
              />
              <SeroButton
                title="Moment"
                onPress={() => navigation.navigate('AddMoment')}
                variant="secondary"
                style={styles.actionButton}
              />
              <SeroButton
                title="Note"
                onPress={() => {}}
                variant="secondary"
                style={styles.actionButton}
              />
            </View>
          </View>
        </Animated.View>
      </View>
      
      <EventModal
        visible={modalVisible}
        event={selectedEvent}
        onClose={handleCloseModal}
        onAISuggestions={() => {
          if (selectedEvent) {
            navigation.navigate('AISuggestions', {
              personName: selectedEvent.personName,
              personId: selectedEvent.personId,
              eventType: selectedEvent.eventType,
            });
          }
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 8,
    paddingBottom: 100,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 4,
  },
  logo: {
    width: 40,
    height: 40,
  },
  section: {
    marginBottom: 16,
  },
  highlightsSection: {
    marginBottom: 16,
    marginTop: -8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  highlightCard: {
    marginBottom: 8,
  },
  highlightText: {
    fontSize: 14,
    color: colors.text.primary,
    lineHeight: 20,
    fontWeight: '400',
    letterSpacing: 0.1,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    minWidth: '31%',
    maxWidth: '31%',
  },
});

