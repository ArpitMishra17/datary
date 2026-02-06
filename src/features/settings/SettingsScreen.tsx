import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { fonts, fontSizes, spacing, layout } from '../../constants/theme';

type SettingsNavProp = NativeStackNavigationProp<SettingsStackParamList>;
type RootNavProp = NativeStackNavigationProp<RootStackParamList>;

interface SettingsRowProps {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value?: string;
  onPress: () => void;
  isLast?: boolean;
}

function SettingsRow({ icon, iconBg, label, value, onPress, isLast }: SettingsRowProps) {
  const { colors } = useTheme();
  const haptics = useHaptics();

  const handlePress = () => {
    haptics.light();
    onPress();
  };

  return (
    <TouchableOpacity
      style={[
        styles.row,
        !isLast && { borderBottomColor: colors.borderSubtle, borderBottomWidth: 1, marginLeft: 54 + spacing[4] },
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={[styles.rowIcon, { backgroundColor: iconBg, position: !isLast ? 'absolute' : 'relative', left: !isLast ? -54 - spacing[4] : undefined }]}>
        {icon}
      </View>
      {isLast && <View style={{ width: spacing[3] }} />}
      <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
      <View style={styles.rowRight}>
        {value && (
          <Text style={[styles.rowValue, { color: colors.textMuted, fontFamily: fonts.mono }]}>
            {value}
          </Text>
        )}
        <ChevronRight size={16} color={colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

export function SettingsScreen() {
  const settingsNav = useNavigation<SettingsNavProp>();
  const rootNav = useNavigation<RootNavProp>();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const insets = useSafeAreaInsets();

  const { isAuthenticated, user } = useAuthStore();
  const { theme, setTheme, hapticFeedback, setHapticFeedback } = useSettingsStore();

  const getThemeLabel = () => {
    switch (theme) {
      case 'light': return 'Light';
      case 'dark': return 'Dark';
      case 'system': return 'System';
      default: return 'System';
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
    <ScreenContainer scrollable safeArea={false} headerGradient>
      <View style={[styles.customHeader, { paddingTop: insets.top + spacing[4] }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.textMuted, fontFamily: fonts.mono }]}>
        JOURNAL
      </Text>
      <Card padding="none" style={styles.card}>
        <TouchableOpacity
          style={[styles.row]}
          onPress={() => { haptics.light(); settingsNav.navigate('Dimensions'); }}
          activeOpacity={0.7}
        >
          <View style={[styles.rowIcon, { backgroundColor: colors.accentGradientStart + '18' }]}>
            <Ruler size={18} color={colors.accentGradientStart} />
          </View>
          <View style={{ width: spacing[3] }} />
          <Text style={[styles.rowLabel, { color: colors.text }]}>Scoring Dimensions</Text>
          <View style={styles.rowRight}>
            <ChevronRight size={16} color={colors.textMuted} />
          </View>
        </TouchableOpacity>
        <View style={[styles.rowSeparator, { backgroundColor: colors.borderSubtle }]} />
        <TouchableOpacity
          style={[styles.row]}
          onPress={() => { haptics.light(); settingsNav.navigate('Prompts'); }}
          activeOpacity={0.7}
        >
          <View style={[styles.rowIcon, { backgroundColor: colors.mood5 + '18' }]}>
            <MessageSquare size={18} color={colors.mood5} />
          </View>
          <View style={{ width: spacing[3] }} />
          <Text style={[styles.rowLabel, { color: colors.text }]}>Journal Prompts</Text>
          <View style={styles.rowRight}>
            <ChevronRight size={16} color={colors.textMuted} />
          </View>
        </TouchableOpacity>
      </Card>

      <Text style={[styles.sectionTitle, { color: colors.textMuted, fontFamily: fonts.mono }]}>
        APPEARANCE
      </Text>
      <Card padding="none" style={styles.card}>
        <TouchableOpacity
          style={[styles.row]}
          onPress={cycleTheme}
          activeOpacity={0.7}
        >
          <View style={[styles.rowIcon, { backgroundColor: colors.mood3 + '18' }]}>
            <ThemeIcon size={18} color={colors.mood3} />
          </View>
          <View style={{ width: spacing[3] }} />
          <Text style={[styles.rowLabel, { color: colors.text }]}>Theme</Text>
          <View style={styles.rowRight}>
            <Text style={[styles.rowValue, { color: colors.textMuted, fontFamily: fonts.mono }]}>
              {getThemeLabel()}
            </Text>
            <ChevronRight size={16} color={colors.textMuted} />
          </View>
        </TouchableOpacity>
        <View style={[styles.rowSeparator, { backgroundColor: colors.borderSubtle }]} />
        <View style={styles.toggleRow}>
          <View style={[styles.rowIcon, { backgroundColor: colors.success + '18' }]}>
            <Vibrate size={18} color={colors.success} />
          </View>
          <View style={{ width: spacing[3] }} />
          <Toggle
            value={hapticFeedback}
            onValueChange={setHapticFeedback}
            label="Haptic Feedback"
            style={styles.toggle}
          />
        </View>
      </Card>

      <Text style={[styles.sectionTitle, { color: colors.textMuted, fontFamily: fonts.mono }]}>
        ACCOUNT
      </Text>
      <Card padding="none" style={styles.card}>
        <TouchableOpacity
          style={[styles.row]}
          onPress={() => {
            haptics.light();
            if (isAuthenticated) {
              settingsNav.navigate('Account');
            } else {
              rootNav.navigate('Auth');
            }
          }}
          activeOpacity={0.7}
        >
          <View style={[styles.rowIcon, { backgroundColor: colors.error + '18' }]}>
            <User size={18} color={colors.error} />
          </View>
          <View style={{ width: spacing[3] }} />
          <Text style={[styles.rowLabel, { color: colors.text }]}>
            {isAuthenticated ? 'Account Settings' : 'Sign In'}
          </Text>
          <View style={styles.rowRight}>
            {isAuthenticated && user?.email && (
              <Text style={[styles.rowValue, { color: colors.textMuted, fontFamily: fonts.mono }]}>
                {user.email}
              </Text>
            )}
            <ChevronRight size={16} color={colors.textMuted} />
          </View>
        </TouchableOpacity>
      </Card>

      <View style={styles.appInfo}>
        <Text style={[styles.appInfoText, { color: colors.textMuted, fontFamily: fonts.mono }]}>
          DATARY V1.0.0
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  customHeader: {
    marginBottom: spacing[2],
  },
  headerTitle: {
    fontSize: fontSizes['3xl'],
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  sectionTitle: {
    fontSize: fontSizes['2xs'],
    fontWeight: '600',
    letterSpacing: 3,
    marginBottom: spacing[2],
    marginTop: spacing[6],
  },
  card: {
    marginBottom: spacing[1],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  rowSeparator: {
    height: 1,
    marginLeft: 54 + spacing[4],
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: layout.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    flex: 1,
    fontSize: fontSizes.base,
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowValue: {
    fontSize: fontSizes['2xs'],
    marginRight: spacing[2],
    letterSpacing: 0.5,
  },
  toggle: {
    flex: 1,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: spacing[10],
  },
  appInfoText: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 2,
  },
});
