import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMomentsStore } from '../store/momentsStore';
import { usePeopleStore } from '../store/peopleStore';
import { SeroButton } from '../components/SeroButton';
import { SeroTextInput } from '../components/SeroTextInput';
import { PillTag } from '../components/PillTag';
import { MomentCategory } from '../types';
import { colors } from '../theme/colors';

export const AddMomentScreen: React.FC = ({ route, navigation }: any) => {
  const addMoment = useMomentsStore((state) => state.addMoment);
  const people = usePeopleStore((state) => state.people);
  const preSelectedPersonId = route.params?.personId;

  const [personId, setPersonId] = useState(preSelectedPersonId || '');
  const [text, setText] = useState('');
  const [category, setCategory] = useState<MomentCategory>('conversation');
  const [error, setError] = useState('');

  const categories: MomentCategory[] = ['gift', 'food', 'trip', 'conversation', 'other'];

  const handleSave = () => {
    if (!personId) {
      setError('Please select a person');
      return;
    }
    if (!text.trim()) {
      setError('Please enter a description');
      return;
    }

    addMoment({
      personId,
      category,
      text: text.trim(),
    });

    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Add Moment</Text>

        <View style={styles.section}>
          <Text style={styles.label}>Person *</Text>
          {people.length === 0 ? (
            <Text style={styles.hint}>No people yet. Add a person first.</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.peopleRow}>
              {people.map((person) => (
                <TouchableOpacity
                  key={person.id}
                  onPress={() => {
                    setPersonId(person.id);
                    setError('');
                  }}
                >
                  <PillTag
                    label={`${person.emoji || '👤'} ${person.name}`}
                    variant={personId === person.id ? 'accent' : 'default'}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        <SeroTextInput
          label="Description *"
          value={text}
          onChangeText={(t) => {
            setText(t);
            setError('');
          }}
          placeholder="What happened?"
          multiline
          numberOfLines={4}
          error={error}
        />

        <View style={styles.section}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.chipRow}>
            {categories.map((cat) => (
              <TouchableOpacity key={cat} onPress={() => setCategory(cat)}>
                <PillTag
                  label={cat}
                  variant={category === cat ? 'accent' : 'default'}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <SeroButton
          title="Save"
          onPress={handleSave}
          variant="primary"
          style={styles.button}
        />
      </ScrollView>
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
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 24,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.secondary,
    marginBottom: 8,
  },
  hint: {
    fontSize: 14,
    color: colors.text.muted,
    fontStyle: 'italic',
  },
  peopleRow: {
    flexDirection: 'row',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  button: {
    marginTop: 8,
  },
});

