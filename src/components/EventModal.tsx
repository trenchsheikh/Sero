import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { CalendarEvent } from './EventCalendar';
import { AvatarEmoji } from './AvatarEmoji';
import { colors } from '../theme/colors';

interface EventModalProps {
  visible: boolean;
  event: CalendarEvent | null;
  onClose: () => void;
  onAISuggestions?: () => void;
}

export const EventModal: React.FC<EventModalProps> = ({ visible, event, onClose, onAISuggestions }) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    if (visible) {
      // Smooth, calm entrance - start from slightly smaller and fade in
      scale.value = withTiming(1, {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      });
      opacity.value = withTiming(1, {
        duration: 350,
        easing: Easing.out(Easing.ease),
      });
    } else {
      // Smooth exit
      scale.value = withTiming(0.95, {
        duration: 250,
        easing: Easing.in(Easing.ease),
      });
      opacity.value = withTiming(0, {
        duration: 250,
        easing: Easing.in(Easing.ease),
      });
    }
  }, [visible]);

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value, // Full opacity backdrop
  }));

  if (!event) return null;

  const getEventTitle = () => {
    switch (event.eventType) {
      case 'birthday':
        return `${event.personName}'s Birthday`;
      case 'anniversary':
        return `Anniversary with ${event.personName}`;
      default:
        return `Special Day: ${event.personName}`;
    }
  };

  const getEventEmoji = () => {
    if (event.emoji) return event.emoji;
    switch (event.eventType) {
      case 'birthday':
        return '🎂';
      case 'anniversary':
        return '💕';
      default:
        return '✨';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <TouchableWithoutFeedback>
            <Animated.View style={[styles.modalContainer, modalStyle]}>
              <View style={styles.gradient}>
                <View style={styles.modalContent}>
                  <View style={styles.innerGradient}>
                    <View style={styles.header}>
                      <AvatarEmoji emoji={getEventEmoji()} size={56} />
                      <Text style={styles.title}>{getEventTitle()}</Text>
                      <Text style={styles.date}>{formatDate(event.date)}</Text>
                    </View>

                    <View style={styles.body}>
                      <Text style={styles.message}>
                        Don't forget to reach out and make this day special! 💝
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={onClose}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.closeButtonText}>Got it</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.aiButton}
                      onPress={() => {
                        onClose();
                        if (onAISuggestions) {
                          onAISuggestions();
                        }
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.aiButtonText}>✨ AI Suggestions</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 360,
  },
  gradient: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#4A3A2A',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 10,
  },
  modalContent: {
    borderRadius: 20,
    backgroundColor: '#4A3A2A',
    overflow: 'hidden',
  },
  innerGradient: {
    borderRadius: 20,
    padding: 22,
    backgroundColor: '#4A3A2A',
  },
  header: {
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 20,
    fontWeight: '500',
    color: colors.background.primary,
    marginTop: 12,
    textAlign: 'center',
    letterSpacing: 0.2,
    lineHeight: 26,
  },
  date: {
    fontSize: 13,
    color: colors.background.secondary,
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '400',
    letterSpacing: 0.1,
  },
  body: {
    marginBottom: 20,
  },
  message: {
    fontSize: 15,
    color: colors.background.secondary,
    lineHeight: 22,
    textAlign: 'center',
    fontWeight: '400',
    letterSpacing: 0.1,
  },
  closeButton: {
    backgroundColor: colors.accent.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.accent.primary,
  },
  closeButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text.primary,
    letterSpacing: 0.3,
  },
  aiButton: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1.5,
    borderColor: colors.background.secondary + '80',
  },
  aiButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.background.primary,
    letterSpacing: 0.3,
  },
});

