import React from 'react';
import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { JournalStackParamList } from '../../types';
import { useTheme } from '../../shared/hooks/useTheme';
import { fonts } from '../../constants/theme';

import { JournalListScreen } from '../../features/journal/JournalListScreen';
import { EntryDetailScreen } from '../../features/journal/EntryDetailScreen';
import { NewEntryScreen } from '../../features/journal/NewEntryScreen';

const Stack = createNativeStackNavigator<JournalStackParamList>();

export function JournalStack() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: 'transparent',
        },
        headerTransparent: true,
        headerBlurEffect: undefined,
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
        name="JournalList"
        component={JournalListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EntryDetail"
        component={EntryDetailScreen}
        options={{ title: '' }}
      />
      <Stack.Screen
        name="NewEntry"
        component={NewEntryScreen}
        options={{
          title: 'New Entry',
          presentation: Platform.OS === 'ios' ? 'formSheet' : 'modal',
          headerTransparent: false,
          headerStyle: {
            backgroundColor: colors.background,
          },
        }}
      />
    </Stack.Navigator>
  );
}
