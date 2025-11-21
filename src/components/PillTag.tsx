import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '../theme/colors';

interface PillTagProps {
  label: string;
  variant?: 'default' | 'accent';
}

export const PillTag: React.FC<PillTagProps> = ({ label, variant = 'default' }) => {
  return (
    <View style={styles.container}>
      <BlurView
        intensity={variant === 'accent' ? 20 : 15}
        style={[
          styles.pill,
          variant === 'accent' && styles.pillAccent,
        ]}
      >
        <Text
          style={[
            styles.text,
            variant === 'accent' && styles.textAccent,
          ]}
        >
          {label}
        </Text>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 8,
    marginBottom: 8,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.glass.border,
    backgroundColor: colors.glass.overlay,
  },
  pillAccent: {
    borderColor: colors.accent.primary,
    backgroundColor: `${colors.accent.primary}20`,
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  textAccent: {
    color: colors.text.primary,
  },
});

