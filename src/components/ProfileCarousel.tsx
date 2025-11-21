import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  SharedValue,
  interpolate,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AvatarEmoji } from './AvatarEmoji';
import { Person } from '../types';
import { colors } from '../theme/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const AVATAR_SIZE = 60;
const AVATAR_SPACING = 16;
const AVATAR_CONTAINER_WIDTH = AVATAR_SIZE + AVATAR_SPACING * 2;

interface ProfileCarouselProps {
  people: Person[];
  onPersonSelect?: (person: Person) => void;
  onAddPerson?: () => void;
}

interface AvatarItemProps {
  person: Person;
  index: number;
  scrollX: SharedValue<number>;
  onPress: () => void;
}

const AvatarItem: React.FC<AvatarItemProps> = ({ person, index, scrollX, onPress }) => {
  const inputRange = [
    (index - 1) * AVATAR_CONTAINER_WIDTH,
    index * AVATAR_CONTAINER_WIDTH,
    (index + 1) * AVATAR_CONTAINER_WIDTH,
  ];

  const animatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.85, 1.05, 0.85],
      'clamp'
    );
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.7, 1, 0.7],
      'clamp'
    );
    return {
      transform: [{ scale }],
      opacity,
    };
  });

  return (
    <Animated.View style={[styles.avatarContainer, animatedStyle]}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <View style={styles.avatarWrapper}>
          <LinearGradient
            colors={[
              'rgba(215, 169, 140, 0.35)',
              'rgba(184, 160, 130, 0.25)',
              'rgba(107, 95, 85, 0.2)',
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.glassGradient}
          >
            <BlurView intensity={80} tint="light" style={styles.glassBlur}>
              <View style={styles.glassInner}>
                <AvatarEmoji emoji={person.emoji || '👤'} size={AVATAR_SIZE} />
              </View>
            </BlurView>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export const ProfileCarousel: React.FC<ProfileCarouselProps> = ({
  people,
  onPersonSelect,
  onAddPerson,
}) => {
  const scrollX = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const renderAddButton = () => {
    return (
      <View style={styles.avatarContainer}>
        <TouchableOpacity
          onPress={onAddPerson}
          activeOpacity={0.8}
          style={styles.addButtonContainer}
        >
          <View style={styles.addButtonWrapper}>
            <LinearGradient
              colors={[
                'rgba(215, 169, 140, 0.35)',
                'rgba(184, 160, 130, 0.25)',
                'rgba(107, 95, 85, 0.2)',
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.glassGradient}
            >
              <BlurView intensity={80} tint="light" style={styles.glassBlur}>
                <View style={styles.glassInner}>
                  <View style={styles.addButtonCircle}>
                    <Ionicons name="add" size={32} color={colors.text.secondary} />
                  </View>
                </View>
              </BlurView>
            </LinearGradient>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  if (people.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyStateContainer}>
          {renderAddButton()}
          <Text style={styles.emptyStateText}>Add your first person</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        snapToInterval={AVATAR_CONTAINER_WIDTH}
        decelerationRate="fast"
        pagingEnabled={false}
      >
        {people.map((person, index) => (
          <AvatarItem
            key={person.id}
            person={person}
            index={index}
            scrollX={scrollX}
            onPress={() => onPersonSelect?.(person)}
          />
        ))}
        {renderAddButton()}
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    height: AVATAR_SIZE + 30,
  },
  scrollContent: {
    paddingHorizontal: (SCREEN_WIDTH - AVATAR_CONTAINER_WIDTH) / 2,
    alignItems: 'center',
  },
  avatarContainer: {
    width: AVATAR_CONTAINER_WIDTH,
    height: AVATAR_SIZE + 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrapper: {
    width: AVATAR_SIZE + 8,
    height: AVATAR_SIZE + 8,
    borderRadius: (AVATAR_SIZE + 8) / 2,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  glassGradient: {
    width: '100%',
    height: '100%',
    borderRadius: (AVATAR_SIZE + 8) / 2,
    overflow: 'hidden',
  },
  glassBlur: {
    width: '100%',
    height: '100%',
    borderRadius: (AVATAR_SIZE + 8) / 2,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  glassInner: {
    width: '100%',
    height: '100%',
    borderRadius: (AVATAR_SIZE + 8) / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  addButtonContainer: {
    width: AVATAR_SIZE + 8,
    height: AVATAR_SIZE + 8,
  },
  addButtonWrapper: {
    width: AVATAR_SIZE + 8,
    height: AVATAR_SIZE + 8,
    borderRadius: (AVATAR_SIZE + 8) / 2,
    overflow: 'hidden',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(107, 95, 85, 0.4)',
  },
  addButtonCircle: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '500',
  },
});

