import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SettingsStackParamList } from '../../types';
import { useTheme } from '../../shared/hooks/useTheme';

// Screens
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
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen
        name="SettingsMain"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          headerLargeTitle: true,
        }}
      />
      <Stack.Screen
        name="Dimensions"
        component={DimensionsScreen}
        options={{
          title: 'Scoring Dimensions',
        }}
      />
      <Stack.Screen
        name="Prompts"
        component={PromptsScreen}
        options={{
          title: 'Journal Prompts',
        }}
      />
      <Stack.Screen
        name="Account"
        component={AccountScreen}
        options={{
          title: 'Account',
        }}
      />
    </Stack.Navigator>
  );
}
