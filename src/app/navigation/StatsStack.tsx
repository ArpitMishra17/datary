import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../../shared/hooks/useTheme';

// Screens
import { StatsScreen } from '../../features/stats/StatsScreen';

const Stack = createNativeStackNavigator();

export function StatsStack() {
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
        name="StatsMain"
        component={StatsScreen}
        options={{
          title: 'Statistics',
          headerLargeTitle: true,
        }}
      />
    </Stack.Navigator>
  );
}
