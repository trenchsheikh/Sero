import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { SeroButton } from './SeroButton';
import { GlassCard } from './GlassCard';
import { AvatarEmoji } from './AvatarEmoji';
import { RelationshipType } from '../types';
import { colors } from '../theme/colors';

const COMMON_EMOJIS = ['👤', '👨', '👩', '👧', '👦', '👴', '👵', '👶', '🧑', '👱', '💑', '👨‍👩‍👧', '👫', '👭', '👬'];

export type PersonProfileMode = 'self' | 'other';

export interface PersonProfileFormResult {
  name: string;
  username?: string;
  emoji: string;
  imageUri?: string;
  relationshipType?: RelationshipType;
  birthday?: string;
  tags?: string[];
}

interface PersonProfileFormProps {
  mode?: PersonProfileMode;
  initialName?: string;
  initialEmoji?: string;
  initialRelationshipType?: RelationshipType;
  initialBirthday?: string;
  initialInterests?: string;
  initialPreferences?: string;
  initialNotes?: string;
  submitLabel?: string;
  onSubmit: (data: PersonProfileFormResult) => void;
}

export const PersonProfileForm: React.FC<PersonProfileFormProps> = ({
  mode = 'other',
  initialName = '',
  initialEmoji = '👤',
  initialRelationshipType = 'friend',
  initialBirthday = '',
  initialInterests = '',
  initialPreferences = '',
  initialNotes = '',
  submitLabel = 'Save',
  onSubmit,
}) => {
  const [name, setName] = useState(initialName);
  const [emoji, setEmoji] = useState(initialEmoji);
  const [relationshipType, setRelationshipType] =
    useState<RelationshipType>(initialRelationshipType);
  const [birthday, setBirthday] = useState(initialBirthday);
  const [interests, setInterests] = useState(initialInterests);
  const [preferences, setPreferences] = useState(initialPreferences);
  const [notes, setNotes] = useState(initialNotes);
  const [error, setError] = useState('');

  // Structured fields (shared between self and other)
  const [ageRange, setAgeRange] = useState<string | null>(null);
  const [personality, setPersonality] = useState<string | null>(null);
  const [budget, setBudget] = useState<string | null>(null);

  const relationshipTypes: RelationshipType[] = ['family', 'friend', 'partner', 'work', 'other'];

  const isSelf = mode === 'self';

  const handleSave = () => {
    if (!name.trim()) {
      setError(isSelf ? 'Your name is required' : 'Name is required');
      return;
    }

    const allTags: string[] = [];

    if (interests.trim()) {
      allTags.push(
        ...interests
          .split(',')
          .map((t) => t.trim())
          .filter((t) => t),
      );
    }

    if (preferences.trim()) {
      allTags.push(
        ...preferences
          .split(',')
          .map((t) => t.trim())
          .filter((t) => t),
      );
    }

    if (notes.trim()) {
      allTags.push(`notes:${notes.trim()}`);
    }

    if (ageRange) {
      allTags.push(`age:${ageRange}`);
    }

    if (personality) {
      allTags.push(`personality:${personality}`);
    }

    if (budget) {
      allTags.push(`budget:${budget}`);
    }

    onSubmit({
      name: name.trim(),
      emoji: emoji.trim() || '👤',
      relationshipType: isSelf ? undefined : relationshipType,
      birthday: birthday.trim() || undefined,
      tags: allTags.length > 0 ? allTags : undefined,
    });
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{isSelf ? 'Tell us about you' : 'Add Person'}</Text>
      <Text style={styles.subtitle}>
        {isSelf
          ? 'A few details about you so we can tailor reminders and suggestions.'
          : 'Help us understand them better so we can make thoughtful, personalized suggestions.'}
      </Text>

      {/* Name */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardLabel}>{isSelf ? 'Your Name *' : 'Name *'}</Text>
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
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  setError('');
                }}
                placeholder={isSelf ? 'What should we call you?' : 'What do you call them?'}
                placeholderTextColor={colors.text.muted}
              />
            </BlurView>
          </LinearGradient>
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </GlassCard>

      {/* Emoji */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardLabel}>{isSelf ? 'Your Emoji' : 'Choose Emoji'}</Text>
        <Text style={styles.cardHint}>
          {isSelf ? 'Pick something that feels like you.' : 'Pick something that feels like them.'}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiRow}>
          {COMMON_EMOJIS.map((emo) => (
            <TouchableOpacity
              key={emo}
              onPress={() => setEmoji(emo)}
              style={[styles.emojiButton, emoji === emo && styles.emojiButtonSelected]}
            >
              <Text style={styles.emojiText}>{emo}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.emojiPreview}>
          <AvatarEmoji emoji={emoji} size={60} />
        </View>
      </GlassCard>

      {/* Relationship Type (only for "other") */}
      {!isSelf && (
        <GlassCard style={styles.card}>
          <Text style={styles.cardLabel}>Relationship</Text>
          <Text style={styles.cardHint}>This helps us choose the right tone and type of ideas</Text>
          <View style={styles.buttonRow}>
            {relationshipTypes.map((type) => (
              <SeroButton
                key={type}
                title={type.charAt(0).toUpperCase() + type.slice(1)}
                onPress={() => setRelationshipType(type)}
                variant={relationshipType === type ? 'primary' : 'secondary'}
                style={styles.relationshipButton}
              />
            ))}
          </View>
        </GlassCard>
      )}

      {/* Age Range */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardLabel}>Age Range (Optional)</Text>
        <Text style={styles.cardHint}>
          Helps us suggest age-appropriate gifts and experiences
        </Text>
        <View style={styles.buttonRow}>
          {['Child', 'Teen', '20s', '30s', '40s', '50s', '60+'].map((age) => (
            <SeroButton
              key={age}
              title={age}
              onPress={() => setAgeRange(age)}
              variant={ageRange === age ? 'primary' : 'secondary'}
              style={styles.relationshipButton}
            />
          ))}
        </View>
      </GlassCard>

      {/* Personality */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardLabel}>Personality Style</Text>
        <Text style={styles.cardHint}>
          Just the vibe that feels closest to them (or you)
        </Text>
        <View style={styles.buttonRow}>
          {[
            'Chill',
            'Creative',
            'Adventurous',
            'Thoughtful',
            'Funny',
            'Organized',
            'Introverted',
            'Extroverted',
          ].map((p) => (
            <SeroButton
              key={p}
              title={p}
              onPress={() => setPersonality(p)}
              variant={personality === p ? 'primary' : 'secondary'}
              style={styles.relationshipButton}
            />
          ))}
        </View>
      </GlassCard>

      {/* Budget */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardLabel}>Typical Gift Budget</Text>
        <Text style={styles.cardHint}>
          We’ll try to keep suggestions roughly within this range
        </Text>
        <View style={styles.buttonRow}>
          {['£0-20', '£20-50', '£50-100', '£100-250', '£250+'].map((b) => (
            <SeroButton
              key={b}
              title={b}
              onPress={() => setBudget(b)}
              variant={budget === b ? 'primary' : 'secondary'}
              style={styles.relationshipButton}
            />
          ))}
        </View>
      </GlassCard>

      {/* Birthday */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardLabel}>{isSelf ? 'Your Birthday' : 'Birthday'}</Text>
        <Text style={styles.cardHint}>We’ll use this to remind you and plan ahead</Text>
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
                value={birthday}
                onChangeText={setBirthday}
                placeholder="YYYY-MM-DD (optional)"
                placeholderTextColor={colors.text.muted}
              />
            </BlurView>
          </LinearGradient>
        </View>
      </GlassCard>

      {/* Interests */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardLabel}>
          {isSelf ? 'Your Interests & Hobbies' : 'Interests & Hobbies'}
        </Text>
        <Text style={styles.cardHint}>
          {isSelf
            ? 'What do you genuinely enjoy? (e.g., football, skincare, sci-fi)'
            : 'What do they genuinely enjoy? (e.g., reading, hiking, cooking)'}
        </Text>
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
                value={interests}
                onChangeText={setInterests}
                placeholder="Separate with commas (e.g., football, skincare, sci-fi)"
                placeholderTextColor={colors.text.muted}
                multiline
                numberOfLines={3}
              />
            </BlurView>
          </LinearGradient>
        </View>
      </GlassCard>

      {/* Preferences */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardLabel}>
          {isSelf ? 'Your Preferences & Likes' : 'Preferences & Likes'}
        </Text>
        <Text style={styles.cardHint}>
          {isSelf
            ? 'Anything you’re particularly into? (e.g., coffee, minimal style, cozy nights in)'
            : 'Anything they’re particularly into? (e.g., coffee, minimal style, cozy nights in)'}
        </Text>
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
                value={preferences}
                onChangeText={setPreferences}
                placeholder="Separate with commas"
                placeholderTextColor={colors.text.muted}
                multiline
                numberOfLines={3}
              />
            </BlurView>
          </LinearGradient>
        </View>
      </GlassCard>

      {/* Notes */}
      <GlassCard style={styles.card}>
        <Text style={styles.cardLabel}>
          {isSelf ? 'Anything else about you' : 'Additional Notes'}
        </Text>
        <Text style={styles.cardHint}>
          {isSelf
            ? 'Anything else that would help us get your recommendations right.'
            : 'Personality traits, things they dislike, inside jokes, traditions...'}
        </Text>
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
                value={notes}
                onChangeText={setNotes}
                placeholder={
                  isSelf
                    ? 'Anything else you want us to know...'
                    : 'Personality traits, things they dislike, inside jokes, traditions...'
                }
                placeholderTextColor={colors.text.muted}
                multiline
                numberOfLines={4}
              />
            </BlurView>
          </LinearGradient>
        </View>
      </GlassCard>

      <SeroButton
        title={submitLabel}
        onPress={handleSave}
        variant="primary"
        style={styles.saveButton}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 24,
    lineHeight: 20,
  },
  card: {
    marginBottom: 16,
    padding: 16,
  },
  cardLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  cardHint: {
    fontSize: 12,
    color: colors.text.muted,
    marginBottom: 12,
    lineHeight: 16,
  },
  inputWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.8,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  input: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: colors.text.primary,
    backgroundColor: 'transparent',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  textAreaWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.8,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  emojiRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  emojiButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1.5,
    borderColor: colors.glass.border,
  },
  emojiButtonSelected: {
    backgroundColor: 'rgba(249, 201, 167, 0.3)',
    borderColor: colors.accent.primary,
    borderWidth: 2,
  },
  emojiText: {
    fontSize: 24,
  },
  emojiPreview: {
    alignItems: 'center',
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  relationshipButton: {
    flex: 1,
    minWidth: '30%',
  },
  saveButton: {
    marginTop: 8,
  },
  errorText: {
    fontSize: 12,
    color: colors.status.error,
    marginTop: 8,
    marginLeft: 4,
  },
  glassBlur: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
});
