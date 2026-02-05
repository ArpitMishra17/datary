import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, BarChart3, Settings } from 'lucide-react-native';
import { MainTabParamList } from '../../types';
import { useTheme } from '../../shared/hooks/useTheme';
import { spacing } from '../../constants/theme';

// Stacks
import { JournalStack } from './JournalStack';
import { SettingsStack } from './SettingsStack';
import { StatsStack } from './StatsStack';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function TabNavigator() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // Standard Material 3 Navigation Bar height is ~80dp
  const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 54 : 80;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 1,
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingBottom: Platform.OS === 'ios' ? insets.bottom : insets.bottom + spacing[2],
          paddingTop: spacing[3],
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: spacing[1],
        },
      }}
    >
      <Tab.Screen
        name="Journal"
        component={JournalStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <BookOpen color={color} size={26} strokeWidth={2} />
          ),
        }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <BarChart3 color={color} size={26} strokeWidth={2} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Settings color={color} size={26} strokeWidth={2} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
