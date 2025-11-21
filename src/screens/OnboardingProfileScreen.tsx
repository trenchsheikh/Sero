import React, { useState, useEffect } from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
  Easing,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { OnboardingWizard } from '../components/OnboardingWizard';
import { PersonProfileFormResult } from '../components/PersonProfileForm';
import { useAuthStore } from '../store/authStore';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

export const OnboardingProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [showLogo, setShowLogo] = useState(true);
  const [showWizard, setShowWizard] = useState(false);
  const logoOpacity = useSharedValue(1);
  const logoScale = useSharedValue(0.8);
  const saveCurrentUserProfile = useAuthStore((state) => state.saveCurrentUserProfile);

  useEffect(() => {
    // Fade in and scale up logo
    logoOpacity.value = withTiming(1, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });
    logoScale.value = withTiming(1, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });

    // After logo animation, fade it out and show wizard
    const timer = setTimeout(() => {
      logoOpacity.value = withDelay(
        200,
        withTiming(0, {
          duration: 600,
          easing: Easing.in(Easing.ease),
        })
      );
      logoScale.value = withDelay(
        200,
        withTiming(0.95, {
          duration: 600,
          easing: Easing.in(Easing.ease),
        })
      );

      setTimeout(() => {
        setShowLogo(false);
        setShowWizard(true);
      }, 800);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const handleSubmit = (data: PersonProfileFormResult) => {
    saveCurrentUserProfile(data);
    navigation.replace('AppTabs');
  };

  return (
    <View style={styles.container}>
      {showLogo && (
        <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
          <Image
            source={require('../../assets/Sero-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      )}
      {showWizard && (
        <Animated.View
          entering={FadeIn.duration(600).easing(Easing.out(Easing.ease))}
          exiting={FadeOut.duration(300)}
          style={styles.wizardContainer}
        >
          <OnboardingWizard onSubmit={handleSubmit} />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  logoContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: width * 0.5,
    height: width * 0.5,
  },
  wizardContainer: {
    flex: 1,
  },
});

