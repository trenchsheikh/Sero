import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePeopleStore } from '../store/peopleStore';
import { PersonProfileForm, PersonProfileFormResult } from '../components/PersonProfileForm';
import { colors } from '../theme/colors';

export const AddPersonScreen: React.FC = ({ navigation }: any) => {
  const addPerson = usePeopleStore((state) => state.addPerson);

  const handleSubmit = (data: PersonProfileFormResult) => {
    addPerson({
      name: data.name,
      emoji: data.emoji,
      relationshipType: data.relationshipType || 'friend',
      birthday: data.birthday,
      tags: data.tags,
    });

    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <PersonProfileForm
        mode="other"
        submitLabel="Save Person"
        onSubmit={handleSubmit}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
});
