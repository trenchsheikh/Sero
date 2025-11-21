import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  Easing,
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
  SlideInLeft,
  SlideOutRight,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AvatarEmoji } from './AvatarEmoji';
import { SeroButton } from './SeroButton';
import { GlassCard } from './GlassCard';
import { PersonProfileFormResult } from './PersonProfileForm';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

const COMMON_EMOJIS = ['👤', '👨', '👩', '👧', '👦', '👴', '👵', '👶', '🧑', '👱', '💑', '👨‍👩‍👧', '👫', '👭', '👬'];

interface OnboardingWizardProps {
  onSubmit: (data: PersonProfileFormResult) => void;
}

type StepData = {
  name: string;
  username: string;
  emoji: string;
  imageUri: string | null;
  ageRange: string | null;
  personality: string[];
  customPersonality: string;
  budget: string | null;
  birthday: string;
  interests: string;
  preferences: string;
  notes: string;
};

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onSubmit }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [data, setData] = useState<StepData>({
    name: '',
    username: '',
    emoji: '👤',
    imageUri: null,
    ageRange: null,
    personality: [],
    customPersonality: '',
    budget: null,
    birthday: '',
    interests: '',
    preferences: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [nameFocused, setNameFocused] = useState(false);
  const [birthdayFocused, setBirthdayFocused] = useState(false);
  const nameUnderlineOpacity = useSharedValue(0.4);
  const nameUnderlineHeight = useSharedValue(2);
  const birthdayUnderlineOpacity = useSharedValue(0.4);
  const birthdayUnderlineHeight = useSharedValue(2);

  const totalSteps = 10;

  const handleNext = () => {
    // Validate current step
    if (currentStep === 0 && !data.name.trim()) {
      setError('Your name is required');
      return;
    }
    // Step 1 (emoji/photo) - no validation needed, always has default emoji
    if (currentStep === 2 && !data.username.trim()) {
      setError('Username is required');
      return;
    }
    if (currentStep === 3 && !data.ageRange) {
      setError('Age range is required');
      return;
    }
    if (currentStep === 4 && data.personality.length === 0 && !data.customPersonality.trim()) {
      setError('Please select at least one personality style or add your own');
      return;
    }
    if (currentStep === 5 && !data.budget) {
      setError('Budget is required');
      return;
    }
    if (currentStep === 6 && !data.birthday.trim()) {
      setError('Birthday is required');
      return;
    }
    if (currentStep === 7 && !data.interests.trim()) {
      setError('Interests are required');
      return;
    }
    if (currentStep === 8 && !data.preferences.trim()) {
      setError('Preferences are required');
      return;
    }
    setError('');

    if (currentStep < totalSteps - 1) {
      setDirection('next');
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setDirection('prev');
      setCurrentStep(currentStep - 1);
      setError('');
    }
  };

  const handleSubmit = () => {
    const allTags: string[] = [];

    if (data.interests.trim()) {
      allTags.push(
        ...data.interests
          .split(',')
          .map((t) => `interest:${t.trim()}`)
          .filter((t) => t && !t.includes('interest:')),
      );
    }

    if (data.preferences.trim()) {
      allTags.push(
        ...data.preferences
          .split(',')
          .map((t) => `preference:${t.trim()}`)
          .filter((t) => t && !t.includes('preference:')),
      );
    }

    if (data.notes.trim()) {
      allTags.push(`notes:${data.notes.trim()}`);
    }

    if (data.ageRange) {
      allTags.push(`age:${data.ageRange}`);
    }

    // Add personality styles
    data.personality.forEach((p) => {
      allTags.push(`personality:${p}`);
    });
    if (data.customPersonality.trim()) {
      allTags.push(`personality:${data.customPersonality.trim()}`);
    }

    if (data.budget) {
      allTags.push(`budget:${data.budget}`);
    }

    onSubmit({
      name: data.name.trim(),
      username: data.username.trim(),
      emoji: data.emoji.trim() || '👤',
      imageUri: data.imageUri || undefined,
      birthday: data.birthday.trim(),
      tags: allTags.length > 0 ? allTags : undefined,
    });
  };

  const updateData = (key: keyof StepData, value: any) => {
    setData((prev) => ({ ...prev, [key]: value }));
    setError('');
  };

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required to take a photo.');
      return false;
    }
    return true;
  };

  const requestMediaLibraryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Media library permission is required to select a photo.');
      return false;
    }
    return true;
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        updateData('imageUri', result.assets[0].uri);
        updateData('emoji', ''); // Clear emoji when image is selected
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handlePickImage = async () => {
    const hasPermission = await requestMediaLibraryPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        updateData('imageUri', result.assets[0].uri);
        updateData('emoji', ''); // Clear emoji when image is selected
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleRemoveImage = () => {
    updateData('imageUri', null);
    if (!data.emoji) {
      updateData('emoji', '👤');
    }
  };

  React.useEffect(() => {
    if (nameFocused) {
      nameUnderlineOpacity.value = withTiming(1, { duration: 200 });
      nameUnderlineHeight.value = withTiming(3, { duration: 200 });
    } else {
      nameUnderlineOpacity.value = withTiming(0.4, { duration: 200 });
      nameUnderlineHeight.value = withTiming(2, { duration: 200 });
    }
  }, [nameFocused]);

  React.useEffect(() => {
    if (birthdayFocused) {
      birthdayUnderlineOpacity.value = withTiming(1, { duration: 200 });
      birthdayUnderlineHeight.value = withTiming(3, { duration: 200 });
    } else {
      birthdayUnderlineOpacity.value = withTiming(0.4, { duration: 200 });
      birthdayUnderlineHeight.value = withTiming(2, { duration: 200 });
    }
  }, [birthdayFocused]);

  const nameUnderlineStyle = useAnimatedStyle(() => ({
    opacity: nameUnderlineOpacity.value,
    height: nameUnderlineHeight.value,
  }));

  const birthdayUnderlineStyle = useAnimatedStyle(() => ({
    opacity: birthdayUnderlineOpacity.value,
    height: birthdayUnderlineHeight.value,
  }));

  const renderStep = () => {
    const slideIn = direction === 'next' ? SlideInRight : SlideInLeft;
    const slideOut = direction === 'next' ? SlideOutLeft : SlideOutRight;

    switch (currentStep) {
      case 0:
        return (
          <Animated.View
            key="name"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>What should we call you?</Text>
            <Text style={styles.stepSubtitle}>Let's start with your name</Text>
            <View style={styles.textInputLineContainer}>
              <TextInput
                style={styles.textInputLine}
                value={data.name}
                onChangeText={(text) => updateData('name', text)}
                placeholder="Enter your name"
                placeholderTextColor={colors.text.muted}
                autoFocus
                onFocus={() => setNameFocused(true)}
                onBlur={() => setNameFocused(false)}
              />
              <Animated.View style={[styles.textInputUnderline, nameUnderlineStyle]} />
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </Animated.View>
        );

      case 1:
        return (
          <Animated.View
            key="emoji"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>Pick an emoji or photo</Text>
            <Text style={styles.stepSubtitle}>Choose something that feels like you</Text>
            <View style={styles.avatarPreview}>
              {data.imageUri ? (
                <View style={styles.imageContainer}>
                  <Image source={{ uri: data.imageUri }} style={styles.previewImage} />
                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={handleRemoveImage}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close-circle" size={28} color={colors.text.primary} />
                  </TouchableOpacity>
                </View>
              ) : (
                <AvatarEmoji emoji={data.emoji} size={100} />
              )}
            </View>
            <View style={styles.imageButtonsContainer}>
              <TouchableOpacity
                style={styles.imageButton}
                onPress={handleTakePhoto}
                activeOpacity={0.7}
              >
                <Ionicons name="camera" size={24} color={colors.text.primary} />
                <Text style={styles.imageButtonText}>Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.imageButton}
                onPress={handlePickImage}
                activeOpacity={0.7}
              >
                <Ionicons name="image" size={24} color={colors.text.primary} />
                <Text style={styles.imageButtonText}>Upload</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.orText}>or</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.emojiRow}
              contentContainerStyle={styles.emojiRowContent}
            >
              {COMMON_EMOJIS.map((emo, index) => (
                <Animated.View
                  key={emo}
                  entering={FadeIn.delay(index * 50).duration(300)}
                >
                  <TouchableOpacity
                    onPress={() => {
                      updateData('emoji', emo);
                      updateData('imageUri', null); // Clear image when emoji is selected
                    }}
                    style={[
                      styles.emojiButton,
                      data.emoji === emo && styles.emojiButtonSelected,
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.emojiText}>{emo}</Text>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </ScrollView>
          </Animated.View>
        );

      case 2:
        return (
          <Animated.View
            key="username"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>Choose your username</Text>
            <Text style={styles.stepSubtitle}>This will be your unique identifier</Text>
            <View style={styles.textInputLineContainer}>
              <TextInput
                style={styles.textInputLine}
                value={data.username}
                onChangeText={(text) => updateData('username', text)}
                placeholder="Enter username"
                placeholderTextColor={colors.text.muted}
                autoFocus
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Animated.View style={[styles.textInputUnderline, nameUnderlineStyle]} />
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </Animated.View>
        );

      case 3:
        return (
          <Animated.View
            key="age"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>What's your age range?</Text>
            <Text style={styles.stepSubtitle}>This helps us suggest age-appropriate ideas</Text>
            <View style={styles.buttonGrid}>
              {['Child', 'Teen', '20s', '30s', '40s', '50s', '60+'].map((age, index) => (
                <Animated.View
                  key={age}
                  entering={FadeIn.delay(index * 80).duration(400)}
                  style={styles.optionButtonWrapper}
                >
                  <SeroButton
                    title={age}
                    onPress={() => updateData('ageRange', age)}
                    variant={data.ageRange === age ? 'primary' : 'secondary'}
                    style={styles.optionButton}
                  />
                </Animated.View>
              ))}
            </View>
          </Animated.View>
        );

      case 4:
        return (
          <Animated.View
            key="personality"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>What's your personality style?</Text>
            <Text style={styles.stepSubtitle}>
              Select as many as you like, or add your own
            </Text>
            <View style={styles.buttonGrid}>
              {[
                'Chill',
                'Creative',
                'Adventurous',
                'Thoughtful',
                'Funny',
                'Organized',
                'Introverted',
                'Extroverted',
              ].map((p, index) => (
                <Animated.View
                  key={p}
                  entering={FadeIn.delay(index * 60).duration(400)}
                  style={styles.optionButtonWrapper}
                >
                  <SeroButton
                    title={p}
                    onPress={() => {
                      const current = data.personality;
                      if (current.includes(p)) {
                        updateData(
                          'personality',
                          current.filter((item) => item !== p),
                        );
                      } else {
                        updateData('personality', [...current, p]);
                      }
                    }}
                    variant={data.personality.includes(p) ? 'primary' : 'secondary'}
                    style={styles.optionButton}
                  />
                </Animated.View>
              ))}
            </View>
            <View style={styles.customPersonalityContainer}>
              <Text style={styles.customPersonalityLabel}>Or add your own:</Text>
              <GlassCard style={styles.inputCard}>
                <View style={styles.inputWrapper}>
                  <LinearGradient
                    colors={[
                      'rgba(215, 169, 140, 0.35)',
                      'rgba(184, 160, 130, 0.25)',
                      'rgba(107, 95, 85, 0.2)',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  >
                    <BlurView intensity={80} tint="light" style={styles.glassBlur}>
                      <TextInput
                        style={styles.input}
                        value={data.customPersonality}
                        onChangeText={(text) => updateData('customPersonality', text)}
                        placeholder="Type your personality style"
                        placeholderTextColor={colors.text.muted}
                      />
                    </BlurView>
                  </LinearGradient>
                </View>
              </GlassCard>
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </Animated.View>
        );

      case 5:
        return (
          <Animated.View
            key="budget"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>Typical budget</Text>
            <Text style={styles.stepSubtitle}>
              We'll try to keep suggestions roughly within this range
            </Text>
            {error && <Text style={styles.errorText}>{error}</Text>}
            <View style={styles.buttonGrid}>
              {['£0-20', '£20-50', '£50-100', '£100-250', '£250+'].map((b, index) => (
                <Animated.View
                  key={b}
                  entering={FadeIn.delay(index * 80).duration(400)}
                  style={styles.optionButtonWrapper}
                >
                  <SeroButton
                    title={b}
                    onPress={() => updateData('budget', b)}
                    variant={data.budget === b ? 'primary' : 'secondary'}
                    style={styles.optionButton}
                  />
                </Animated.View>
              ))}
            </View>
          </Animated.View>
        );

      case 6:
        return (
          <Animated.View
            key="birthday"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>When's your birthday?</Text>
            <Text style={styles.stepSubtitle}>We'll use this to remind you and plan ahead</Text>
            <View style={styles.textInputLineContainer}>
              <TextInput
                style={styles.textInputLine}
                value={data.birthday}
                onChangeText={(text) => updateData('birthday', text)}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.text.muted}
                onFocus={() => setBirthdayFocused(true)}
                onBlur={() => setBirthdayFocused(false)}
              />
              <Animated.View style={[styles.textInputUnderline, birthdayUnderlineStyle]} />
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </Animated.View>
        );

      case 7:
        return (
          <Animated.View
            key="interests"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>What are your interests?</Text>
            <Text style={styles.stepSubtitle}>
              What do you genuinely enjoy? (e.g., football, skincare, sci-fi)
            </Text>
            <GlassCard style={styles.inputCard}>
              <View style={styles.textAreaWrapper}>
                <LinearGradient
                  colors={[
                    'rgba(215, 169, 140, 0.35)',
                    'rgba(184, 160, 130, 0.25)',
                    'rgba(107, 95, 85, 0.2)',
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFill}
                >
                  <BlurView intensity={80} tint="light" style={styles.glassBlur}>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={data.interests}
                      onChangeText={(text) => updateData('interests', text)}
                      placeholder="Separate with commas (e.g., football, skincare, sci-fi)"
                      placeholderTextColor={colors.text.muted}
                      multiline
                      numberOfLines={4}
                    />
                  </BlurView>
                </LinearGradient>
              </View>
            </GlassCard>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </Animated.View>
        );

      case 8:
        return (
          <Animated.View
            key="preferences"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>Your preferences & likes</Text>
            <Text style={styles.stepSubtitle}>
              Anything you're particularly into? (e.g., coffee, minimal style, cozy nights in)
            </Text>
            <GlassCard style={styles.inputCard}>
              <View style={styles.textAreaWrapper}>
                <LinearGradient
                  colors={[
                    'rgba(215, 169, 140, 0.35)',
                    'rgba(184, 160, 130, 0.25)',
                    'rgba(107, 95, 85, 0.2)',
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFill}
                >
                  <BlurView intensity={80} tint="light" style={styles.glassBlur}>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={data.preferences}
                      onChangeText={(text) => updateData('preferences', text)}
                      placeholder="Separate with commas"
                      placeholderTextColor={colors.text.muted}
                      multiline
                      numberOfLines={4}
                    />
                  </BlurView>
                </LinearGradient>
              </View>
            </GlassCard>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </Animated.View>
        );

      case 9:
        return (
          <Animated.View
            key="notes"
            entering={slideIn.duration(400).easing(Easing.out(Easing.cubic))}
            exiting={slideOut.duration(300)}
            style={styles.stepContainer}
          >
            <Text style={styles.stepTitle}>Anything else about you?</Text>
            <Text style={styles.stepSubtitle}>
              Anything else that would help us get your recommendations right
            </Text>
            <GlassCard style={styles.inputCard}>
              <View style={styles.textAreaWrapper}>
                <LinearGradient
                  colors={[
                    'rgba(215, 169, 140, 0.35)',
                    'rgba(184, 160, 130, 0.25)',
                    'rgba(107, 95, 85, 0.2)',
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFill}
                >
                  <BlurView intensity={80} tint="light" style={styles.glassBlur}>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={data.notes}
                      onChangeText={(text) => updateData('notes', text)}
                      placeholder="Anything else you want us to know..."
                      placeholderTextColor={colors.text.muted}
                      multiline
                      numberOfLines={5}
                    />
                  </BlurView>
                </LinearGradient>
              </View>
            </GlassCard>
          </Animated.View>
        );

      default:
        return null;
    }
  };

  const progress = useSharedValue(((currentStep + 1) / totalSteps) * 100);
  const prevButtonScale = useSharedValue(1);
  const nextButtonScale = useSharedValue(1);

  React.useEffect(() => {
    progress.value = withSpring(((currentStep + 1) / totalSteps) * 100, {
      damping: 15,
      stiffness: 90,
    });
  }, [currentStep]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const prevButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: prevButtonScale.value }],
  }));

  const nextButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: nextButtonScale.value }],
  }));

  const handlePrevPress = () => {
    prevButtonScale.value = withSpring(0.9, { damping: 10, stiffness: 300 });
    setTimeout(() => {
      prevButtonScale.value = withSpring(1, { damping: 10, stiffness: 300 });
      handlePrev();
    }, 100);
  };

  const handleNextPress = () => {
    nextButtonScale.value = withSpring(0.9, { damping: 10, stiffness: 300 });
    setTimeout(() => {
      nextButtonScale.value = withSpring(1, { damping: 10, stiffness: 300 });
      handleNext();
    }, 100);
  };

  const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <Animated.View style={[styles.progressFill, progressStyle]} />
          </View>
          <Text style={styles.progressText}>
            {currentStep + 1} of {totalSteps}
          </Text>
        </View>

        {/* Step Content */}
        <View style={styles.contentContainer}>{renderStep()}</View>

        {/* Navigation */}
        <View style={styles.navigationContainer}>
          {currentStep > 0 && (
            <AnimatedTouchable
              onPress={handlePrevPress}
              style={[styles.navButton, prevButtonStyle]}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </AnimatedTouchable>
          )}
          <View style={styles.spacer} />
          <AnimatedTouchable
            onPress={handleNextPress}
            style={[styles.navButton, styles.navButtonNext, nextButtonStyle]}
            activeOpacity={0.8}
          >
            <Text style={styles.navButtonText}>
              {currentStep === totalSteps - 1 ? 'Complete' : 'Next'}
            </Text>
            <Ionicons
              name={currentStep === totalSteps - 1 ? 'checkmark' : 'arrow-forward'}
              size={24}
              color={colors.text.primary}
            />
          </AnimatedTouchable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.background.secondary,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: colors.text.muted,
    textAlign: 'center',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
    minHeight: 400,
  },
  stepTitle: {
    fontSize: 32,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  stepSubtitle: {
    fontSize: 16,
    color: colors.text.secondary,
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  inputCard: {
    marginBottom: 16,
  },
  inputWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.8,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  textAreaWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.8,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    minHeight: 120,
  },
  glassBlur: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  input: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    color: colors.text.primary,
    backgroundColor: 'transparent',
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
    paddingTop: 16,
  },
  avatarPreview: {
    alignItems: 'center',
    marginBottom: 24,
  },
  imageContainer: {
    position: 'relative',
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.accent.primary,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: colors.background.primary,
    borderRadius: 14,
    padding: 2,
  },
  imageButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 16,
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: colors.glass.border,
  },
  imageButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text.primary,
  },
  orText: {
    fontSize: 14,
    color: colors.text.muted,
    textAlign: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  emojiRow: {
    marginBottom: 16,
  },
  emojiRowContent: {
    paddingHorizontal: 4,
  },
  emojiButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1.5,
    borderColor: colors.glass.border,
  },
  emojiButtonSelected: {
    backgroundColor: 'rgba(249, 201, 167, 0.3)',
    borderColor: colors.accent.primary,
    borderWidth: 2,
    transform: [{ scale: 0.9 }],
  },
  emojiText: {
    fontSize: 28,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  optionButtonWrapper: {
    minWidth: '30%',
    flex: 1,
    maxWidth: '45%',
  },
  optionButton: {
    width: '100%',
  },
  navigationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 16,
  },
  navButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.glass.border,
  },
  navButtonNext: {
    width: 'auto',
    paddingHorizontal: 24,
    flexDirection: 'row',
    gap: 8,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  spacer: {
    flex: 1,
  },
  errorText: {
    fontSize: 14,
    color: colors.status.error,
    marginTop: 12,
    textAlign: 'center',
  },
  customPersonalityContainer: {
    marginTop: 24,
  },
  customPersonalityLabel: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 12,
    textAlign: 'center',
  },
  textInputLineContainer: {
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  textInputLine: {
    fontSize: 28,
    color: colors.text.primary,
    paddingVertical: 20,
    paddingHorizontal: 4,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.5,
    minHeight: 70,
  },
  textInputUnderline: {
    backgroundColor: colors.accent.primary,
    marginTop: 8,
    borderRadius: 1,
  },
});

