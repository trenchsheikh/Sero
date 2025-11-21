import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../store/authStore';
import { SplashScreen } from '../screens/SplashScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { OnboardingProfileScreen } from '../screens/OnboardingProfileScreen';
import { AppTabs } from './AppTabs';
import { AddPersonScreen } from '../screens/AddPersonScreen';
import { PersonDetailScreen } from '../screens/PersonDetailScreen';
import { AddMomentScreen } from '../screens/AddMomentScreen';
import { AISuggestionsScreen } from '../screens/AISuggestionsScreen';
import { colors } from '../theme/colors';

const Stack = createStackNavigator();

export const RootNavigator = () => {
  const [showSplash, setShowSplash] = useState(true);
  const user = useAuthStore((state) => state.user);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background.primary,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: colors.background.divider,
          },
          headerTitleStyle: {
            color: colors.text.primary,
            fontWeight: '600',
          },
          headerTintColor: colors.text.primary,
          cardStyle: { backgroundColor: colors.background.primary },
        }}
      >
        {!user ? (
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
        ) : !user.profile ? (
          <Stack.Screen
            name="OnboardingProfile"
            component={OnboardingProfileScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="AppTabs"
              component={AppTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="AddPerson"
              component={AddPersonScreen}
              options={{ title: 'Add Person' }}
            />
            <Stack.Screen
              name="PersonDetail"
              component={PersonDetailScreen}
              options={{ title: 'Person Details' }}
            />
            <Stack.Screen
              name="AddMoment"
              component={AddMomentScreen}
              options={{ title: 'Add Moment' }}
            />
            <Stack.Screen
              name="AISuggestions"
              component={AISuggestionsScreen}
              options={{ title: 'AI Suggestions', headerShown: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

