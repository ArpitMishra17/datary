import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../../shared/hooks/useTheme';
import { fonts } from '../../constants/theme';

import { StatsScreen } from '../../features/stats/StatsScreen';

const Stack = createNativeStackNavigator();

export function StatsStack() {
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
        name="StatsMain"
        component={StatsScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
