import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ChevronRight,
  Ruler,
  MessageSquare,
  User,
  Moon,
  Sun,
  Smartphone,
  Vibrate,
} from 'lucide-react-native';

import { SettingsStackParamList, RootStackParamList } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import { ScreenContainer, Card, Toggle } from '../../shared/components';
import { fontSizes, spacing, layout } from '../../constants/theme';

type SettingsNavProp = NativeStackNavigationProp<SettingsStackParamList>;
type RootNavProp = NativeStackNavigationProp<RootStackParamList>;

interface SettingsRowProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  onPress: () => void;
}

function SettingsRow({ icon, label, value, onPress }: SettingsRowProps) {
  const { colors } = useTheme();
  const haptics = useHaptics();

  const handlePress = () => {
    haptics.light();
    onPress();
  };

  return (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.borderSubtle }]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={[styles.rowIcon, { backgroundColor: colors.accentSubtle }]}>
        {icon}
      </View>
      <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
      <View style={styles.rowRight}>
        {value && (
          <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
            {value}
          </Text>
        )}
        <ChevronRight size={20} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

export function SettingsScreen() {
  const settingsNav = useNavigation<SettingsNavProp>();
  const rootNav = useNavigation<RootNavProp>();
  const { colors } = useTheme();
  const haptics = useHaptics();

  const { isAuthenticated, user } = useAuthStore();
  const { theme, setTheme, hapticFeedback, setHapticFeedback } = useSettingsStore();

  const getThemeLabel = () => {
    switch (theme) {
      case 'light':
        return 'Light';
      case 'dark':
        return 'Dark';
      case 'system':
        return 'System';
      default:
        return 'System';
    }
  };

  const cycleTheme = () => {
    haptics.selection();
    const themes: ('light' | 'dark' | 'system')[] = ['system', 'light', 'dark'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const ThemeIcon =
    theme === 'dark' ? Moon : theme === 'light' ? Sun : Smartphone;

  return (
    <ScreenContainer scrollable>
      {/* Journal Configuration */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Journal Configuration
      </Text>
      <Card padding="none" style={styles.card}>
        <SettingsRow
          icon={<Ruler size={20} color={colors.accent} />}
          label="Scoring Dimensions"
          onPress={() => settingsNav.navigate('Dimensions')}
        />
        <SettingsRow
          icon={<MessageSquare size={20} color={colors.accent} />}
          label="Journal Prompts"
          onPress={() => settingsNav.navigate('Prompts')}
        />
      </Card>

      {/* Appearance */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Appearance
      </Text>
      <Card padding="none" style={styles.card}>
        <TouchableOpacity
          style={[styles.row, { borderBottomColor: colors.borderSubtle }]}
          onPress={cycleTheme}
          activeOpacity={0.7}
        >
          <View style={[styles.rowIcon, { backgroundColor: colors.accentSubtle }]}>
            <ThemeIcon size={20} color={colors.accent} />
          </View>
          <Text style={[styles.rowLabel, { color: colors.text }]}>Theme</Text>
          <View style={styles.rowRight}>
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
              {getThemeLabel()}
            </Text>
            <ChevronRight size={20} color={colors.textMuted} />
          </View>
        </TouchableOpacity>
        <View style={[styles.toggleRow, { borderBottomColor: colors.borderSubtle }]}>
          <View style={[styles.rowIcon, { backgroundColor: colors.accentSubtle }]}>
            <Vibrate size={20} color={colors.accent} />
          </View>
          <Toggle
            value={hapticFeedback}
            onValueChange={setHapticFeedback}
            label="Haptic Feedback"
            style={styles.toggle}
          />
        </View>
      </Card>

      {/* Account */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
      <Card padding="none" style={styles.card}>
        <SettingsRow
          icon={<User size={20} color={colors.accent} />}
          label={isAuthenticated ? 'Account Settings' : 'Sign In'}
          value={isAuthenticated ? user?.email || '' : undefined}
          onPress={() => {
            if (isAuthenticated) {
              settingsNav.navigate('Account');
            } else {
              rootNav.navigate('Auth');
            }
          }}
        />
      </Card>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={[styles.appInfoText, { color: colors.textMuted }]}>
          Datary v1.0.0
        </Text>
        <Text style={[styles.appInfoText, { color: colors.textMuted }]}>
          AI-Augmented Journaling
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing[2],
    marginTop: spacing[4],
  },
  card: {
    marginBottom: spacing[2],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: layout.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  rowLabel: {
    flex: 1,
    fontSize: fontSizes.base,
    fontWeight: '500',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowValue: {
    fontSize: fontSizes.sm,
    marginRight: spacing[2],
  },
  toggle: {
    flex: 1,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: spacing[8],
  },
  appInfoText: {
    fontSize: fontSizes.xs,
    marginBottom: spacing[1],
  },
});
