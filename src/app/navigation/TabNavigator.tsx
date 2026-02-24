import React from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, BarChart3, Settings } from 'lucide-react-native';
import { MainTabParamList } from '../../types';
import { useTheme } from '../../shared/hooks/useTheme';
import { fonts, fontSizes, spacing, layout, shadows } from '../../constants/theme';

import { JournalStack } from './JournalStack';
import { SettingsStack } from './SettingsStack';
import { StatsStack } from './StatsStack';

const Tab = createBottomTabNavigator<MainTabParamList>();

function FloatingTabBar({ state, descriptors, navigation }: any) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBarOuter, { bottom: Math.max(insets.bottom, 12) + 12 }]}>
      <View style={[styles.tabBarInner, {
        backgroundColor: colors.surface,
        borderColor: colors.borderSubtle,
      }]}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel ?? options.title ?? route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const iconColor = isFocused ? colors.accent : colors.textMuted;
          const Icon = route.name === 'Journal' ? BookOpen :
                       route.name === 'Stats' ? BarChart3 : Settings;

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={styles.tab}
              activeOpacity={0.7}
            >
              <Icon color={iconColor} size={22} strokeWidth={isFocused ? 2 : 1.8} />
              <Text style={[
                styles.tabLabel,
                {
                  color: iconColor,
                  fontFamily: fonts.body,
                  fontWeight: isFocused ? '500' : '400',
                },
              ]}>
                {typeof label === 'string' ? label : route.name}
              </Text>
              {isFocused && (
                <View style={[styles.tabDot, { backgroundColor: colors.accent }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Journal" component={JournalStack} />
      <Tab.Screen
        name="Stats"
        component={StatsStack}
        options={{ tabBarLabel: 'Insights' }}
      />
      <Tab.Screen name="Settings" component={SettingsStack} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarOuter: {
    position: 'absolute',
    left: spacing[6],
    right: spacing[6],
    alignItems: 'center',
  },
  tabBarInner: {
    flexDirection: 'row',
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: spacing[4],
    width: '100%',
    ...Platform.select({
      ios: {
        shadowColor: '#3A2F1E',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 24,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[2],
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
    marginTop: 3,
  },
  tabDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
});
