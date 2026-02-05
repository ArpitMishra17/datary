import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { JournalStackParamList } from '../../types';
import { useTheme } from '../../shared/hooks/useTheme';

// Screens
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
        name="JournalList"
        component={JournalListScreen}
        options={{
          title: 'Journal',
          headerLargeTitle: true,
        }}
      />
      <Stack.Screen
        name="EntryDetail"
        component={EntryDetailScreen}
        options={{
          title: 'Entry',
        }}
      />
      <Stack.Screen
        name="NewEntry"
        component={NewEntryScreen}
        options={{
          title: 'New Entry',
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
}
