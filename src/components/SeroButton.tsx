import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

interface SeroButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const SeroButton: React.FC<SeroButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97);
    opacity.value = withTiming(0.8);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
    opacity.value = withTiming(1);
  };

  const isPrimary = variant === 'primary';

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      activeOpacity={1}
      style={[styles.container, animatedStyle, style]}
    >
      {isPrimary ? (
        <LinearGradient
          colors={[colors.accent.primary, colors.accent.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <BlurView intensity={20} style={styles.blur}>
            {loading ? (
              <ActivityIndicator color={colors.text.primary} />
            ) : (
              <Text style={[styles.text, styles.primaryText]}>{title}</Text>
            )}
          </BlurView>
        </LinearGradient>
      ) : (
        <View style={styles.glassContainer}>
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
                <LinearGradient
                  colors={[
                    'rgba(249, 201, 167, 0.25)',
                    'rgba(215, 169, 140, 0.15)',
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={styles.glassHighlight}
                />
                <Text style={[styles.text, styles.secondaryText]}>{title}</Text>
              </View>
            </BlurView>
          </LinearGradient>
        </View>
      )}
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },

  gradient: {
    borderRadius: 20,
    overflow: 'hidden',
  },

  blur: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },

  /* --- LIQUID GLASS EFFECT STARTS HERE --- */
  glassContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 0.8,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },

  glassGradient: {
    borderRadius: 20,
    overflow: 'hidden',
  },

  glassBlur: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  glassInner: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    position: 'relative',
  },

  /* Liquid reflective highlight (Apple style) */
  glassHighlight: {
    position: 'absolute',
    top: -6,
    left: -8,
    right: -8,
    height: '55%',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    opacity: 0.22,
    blurRadius: 24,
  },
  /* --- LIQUID GLASS EFFECT ENDS HERE --- */

  text: {
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.2,
  },

  primaryText: {
    color: colors.text.primary,
  },

  secondaryText: {
    color: colors.text.secondary,
  },
});

