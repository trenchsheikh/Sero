import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Login: undefined;
  OnboardingProfile: undefined;
  AppTabs: NavigatorScreenParams<AppTabParamList>;
  AddPerson: undefined;
  PersonDetail: { personId: string };
  AddMoment: { personId?: string };
};

export type AppTabParamList = {
  Home: undefined;
  People: undefined;
  Moments: undefined;
  Profile: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

