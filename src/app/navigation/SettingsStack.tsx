import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SettingsStackParamList } from '../../types';
import { useTheme } from '../../shared/hooks/useTheme';
import { fonts } from '../../constants/theme';

import { SettingsScreen } from '../../features/settings/SettingsScreen';
import { DimensionsScreen } from '../../features/settings/DimensionsScreen';
import { PromptsScreen } from '../../features/settings/PromptsScreen';
import { AccountScreen } from '../../features/settings/AccountScreen';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsStack() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: 'transparent',
        },
        headerTransparent: true,
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontFamily: fonts.heading,
          fontSize: 17,
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: colors.background,
        },
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen
        name="SettingsMain"
        component={SettingsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Dimensions"
        component={DimensionsScreen}
        options={{ title: 'Dimensions' }}
      />
      <Stack.Screen
        name="Prompts"
        component={PromptsScreen}
        options={{ title: 'Prompts' }}
      />
      <Stack.Screen
        name="Account"
        component={AccountScreen}
        options={{ title: 'Account' }}
      />
    </Stack.Navigator>
  );
}
