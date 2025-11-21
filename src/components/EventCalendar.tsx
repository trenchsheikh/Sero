import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { GlassCard } from './GlassCard';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Calculate cell width accounting for container padding
const CONTAINER_PADDING = 16;

export interface CalendarEvent {
  date: string; // YYYY-MM-DD format
  personName: string;
  personId?: string;
  eventType: 'birthday' | 'anniversary' | 'special';
  emoji?: string;
}

interface EventCalendarProps {
  events: CalendarEvent[];
  onDatePress: (event: CalendarEvent | null, date: string) => void;
}

export const EventCalendar: React.FC<EventCalendarProps> = ({ events, onDatePress }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  // Convert from Sunday-based (0=Sun, 1=Mon, ...) to Monday-based (0=Mon, 1=Tue, ..., 6=Sun)
  const startingDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7;
  
  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };
  
  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };
  
  const getEventForDate = (day: number): CalendarEvent | null => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.find(e => e.date === dateStr) || null;
  };
  
  const renderCalendarDays = () => {
    const days = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<View key={`empty-${i}`} style={styles.dayCell} />);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const event = getEventForDate(day);
      const isToday = 
        day === new Date().getDate() &&
        month === new Date().getMonth() &&
        year === new Date().getFullYear();
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      days.push(
        <TouchableOpacity
          key={day}
          style={styles.dayCell}
          onPress={() => onDatePress(event, dateStr)}
          activeOpacity={0.7}
        >
          <View style={[
            styles.dayCircle,
            isToday && styles.todayCircle,
            event && styles.eventCircle,
            !event && !isToday && styles.defaultCircle
          ]}>
            <Text style={[
              styles.dayText,
              isToday && styles.todayText,
              event && styles.eventText
            ]}>
              {day}
            </Text>
          </View>
        </TouchableOpacity>
      );
    }
    
    return days;
  };
  
  return (
    <GlassCard style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={previousMonth} style={styles.navButton}>
            <Text style={styles.navText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthYear}>
            {MONTHS[month]} {year}
          </Text>
          <TouchableOpacity onPress={nextMonth} style={styles.navButton}>
            <Text style={styles.navText}>›</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.daysHeader}>
          {DAYS.map(day => (
            <View key={day} style={styles.dayHeader}>
              <Text style={styles.dayHeaderText}>{day}</Text>
            </View>
          ))}
        </View>
        
        <View style={styles.calendarGrid}>
          {renderCalendarDays()}
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  content: {
    padding: CONTAINER_PADDING,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 24,
    color: colors.text.primary,
    fontWeight: '300',
  },
  monthYear: {
    fontSize: 17,
    fontWeight: '500',
    color: colors.text.primary,
    letterSpacing: 0.2,
  },
  daysHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayHeader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    marginHorizontal: -3,
  },
  dayHeaderText: {
    fontSize: 9,
    fontWeight: '500',
    color: colors.text.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285714%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  },
  dayCircle: {
    width: '85%',
    aspectRatio: 1,
    maxWidth: 40,
    maxHeight: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  defaultCircle: {
    backgroundColor: colors.background.secondary + 'CC',
    borderWidth: 1,
    borderColor: colors.background.divider + 'AA',
  },
  todayCircle: {
    backgroundColor: colors.accent.primary + '40',
    borderWidth: 1.5,
    borderColor: colors.accent.primary,
  },
  eventCircle: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1.5,
    borderColor: colors.accent.primary,
  },
  dayText: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '400',
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  todayText: {
    color: colors.text.primary,
    fontWeight: '500',
  },
  eventText: {
    color: colors.text.primary,
    fontWeight: '500',
  },
});

