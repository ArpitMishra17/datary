import React from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { BookOpen, BarChart3, Settings } from 'lucide-react-native';
import { MainTabParamList } from '../../types';
import { useTheme } from '../../shared/hooks/useTheme';
import { fonts, fontSizes, spacing, layout, animations } from '../../constants/theme';

import { JournalStack } from './JournalStack';
import { SettingsStack } from './SettingsStack';
import { StatsStack } from './StatsStack';

const Tab = createBottomTabNavigator<MainTabParamList>();

function FloatingTabBar({ state, descriptors, navigation }: any) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBarOuter, { bottom: Math.max(insets.bottom, 12) + 12 }]}>
      <BlurView
        intensity={isDark ? 40 : 80}
        tint={isDark ? 'dark' : 'light'}
        style={styles.tabBarBlur}
      >
        <View style={[styles.tabBarInner, {
          backgroundColor: colors.surfaceGlass,
          borderColor: colors.surfaceGlassBorder,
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
                {isFocused && <View style={[styles.activeDot, { backgroundColor: colors.accent }]} />}
                <Text style={[
                  styles.tabLabel,
                  { color: iconColor, fontFamily: fonts.mono },
                ]}>
                  {(typeof label === 'string' ? label : route.name).toUpperCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </BlurView>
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
  tabBarBlur: {
    borderRadius: 32,
    overflow: 'hidden',
    width: '100%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tabBarInner: {
    flexDirection: 'row',
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: spacing[4],
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[2],
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 4,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 9,
    letterSpacing: 1.2,
    marginTop: 2,
  },
});
