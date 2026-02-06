import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
  FadeIn,
} from 'react-native-reanimated';
import Svg, {
  Defs,
  LinearGradient as SvgGradient,
  Stop,
  Circle,
} from 'react-native-svg';
import { User, Mail, Cloud, LogOut } from 'lucide-react-native';

import { SettingsStackParamList } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { useSyncStore } from '../../store/useSyncStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import { ScreenContainer, Card, Button } from '../../shared/components';
import { formatRelativeTime } from '../../shared/utils';
import { fonts, fontSizes, spacing, layout } from '../../constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type NavigationProp = NativeStackNavigationProp<SettingsStackParamList>;

function GradientAvatar({ gradientStart, gradientEnd, accent }: { gradientStart: string; gradientEnd: string; accent: string }) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 8000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const ringDashOffset = useSharedValue(0);

  useEffect(() => {
    ringDashOffset.value = withRepeat(
      withTiming(220, { duration: 4000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedRingProps = useAnimatedProps(() => ({
    strokeDashoffset: ringDashOffset.value,
  }));

  const circumference = 2 * Math.PI * 40;

  return (
    <View style={avatarStyles.container}>
      <Svg width={96} height={96} viewBox="0 0 96 96">
        <Defs>
          <SvgGradient id="avatarGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={gradientStart} stopOpacity={1} />
            <Stop offset="1" stopColor={gradientEnd} stopOpacity={1} />
          </SvgGradient>
        </Defs>
        <AnimatedCircle
          cx={48}
          cy={48}
          r={40}
          stroke="url(#avatarGradient)"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference * 0.7} ${circumference * 0.3}`}
          animatedProps={animatedRingProps}
        />
        <Circle
          cx={48}
          cy={48}
          r={34}
          fill={accent + '18'}
        />
      </Svg>
      <View style={avatarStyles.iconContainer}>
        <User size={28} color={accent} strokeWidth={1.5} />
      </View>
    </View>
  );
}

const avatarStyles = StyleSheet.create({
  container: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

function SyncStatusDot({ isSyncing, colors }: { isSyncing: boolean; colors: any }) {
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.6);

  useEffect(() => {
    if (isSyncing) {
      pulseScale.value = withRepeat(
        withTiming(1.8, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
      pulseOpacity.value = withRepeat(
        withTiming(0, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    } else {
      pulseScale.value = withSpring(1);
      pulseOpacity.value = withTiming(0);
    }
  }, [isSyncing]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  return (
    <View style={syncDotStyles.container}>
      <Animated.View
        style={[
          syncDotStyles.pulse,
          { backgroundColor: isSyncing ? colors.accent : colors.success },
          pulseStyle,
        ]}
      />
      <View
        style={[
          syncDotStyles.dot,
          { backgroundColor: isSyncing ? colors.accent : colors.success },
        ]}
      />
    </View>
  );
}

const syncDotStyles = StyleSheet.create({
  container: {
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export function AccountScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useTheme();
  const haptics = useHaptics();

  const { user, signOut, isLoading } = useAuthStore();
  const { lastSyncAt, isSyncing, sync } = useSyncStore();

  const handleSignOut = () => {
    haptics.warning();
    Alert.alert(
      'Sign Out',
      'Your local data will remain on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            const result = await signOut();
            if (result.success) {
              haptics.success();
              navigation.goBack();
            } else {
              haptics.error();
              Alert.alert('Error', result.error || 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  const handleSync = async () => {
    haptics.light();
    await sync();
    haptics.success();
  };

  if (!user) {
    return (
      <ScreenContainer>
        <View style={styles.notSignedIn}>
          <Text style={[styles.notSignedInText, { color: colors.textSecondary }]}>
            You are not signed in.
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <Animated.View entering={FadeIn.duration(400)}>
        <Card variant="glass" style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <GradientAvatar
              gradientStart={colors.accentGradientStart}
              gradientEnd={colors.accentGradientEnd}
              accent={colors.accent}
            />
          </View>
          <Text style={[styles.displayName, { color: colors.text }]}>
            {user.displayName || 'User'}
          </Text>
          <View style={styles.emailRow}>
            <Mail size={13} color={colors.textMuted} />
            <Text style={[styles.email, { color: colors.textSecondary, fontFamily: fonts.mono }]}>
              {user.email}
            </Text>
          </View>
        </Card>
      </Animated.View>

      <Text style={[styles.sectionTitle, { color: colors.textMuted, fontFamily: fonts.mono }]}>
        CLOUD SYNC
      </Text>
      <Card variant="glass" style={styles.syncCard}>
        <View style={styles.syncRow}>
          <View style={[styles.syncIconContainer, { backgroundColor: colors.accentSubtle }]}>
            <Cloud size={18} color={colors.accent} strokeWidth={1.5} />
          </View>
          <View style={styles.syncInfo}>
            <View style={styles.syncLabelRow}>
              <Text style={[styles.syncLabel, { color: colors.text }]}>
                Status
              </Text>
              <SyncStatusDot isSyncing={isSyncing} colors={colors} />
            </View>
            <Text style={[styles.syncValue, { color: colors.textMuted, fontFamily: fonts.mono }]}>
              {isSyncing
                ? 'Syncing...'
                : lastSyncAt
                ? `Last synced ${formatRelativeTime(lastSyncAt)}`
                : 'Never synced'}
            </Text>
          </View>
        </View>
        <Button
          title={isSyncing ? 'Syncing...' : 'Sync Now'}
          variant="secondary"
          onPress={handleSync}
          loading={isSyncing}
          disabled={isSyncing}
          style={styles.syncButton}
        />
      </Card>

      <View style={styles.signOutContainer}>
        <Button
          title="Sign Out"
          variant="destructive"
          onPress={handleSignOut}
          loading={isLoading}
          icon={<LogOut size={16} color="#FFFFFF" />}
          fullWidth
        />
      </View>

      <View style={styles.accountInfo}>
        <Text style={[styles.accountInfoText, { color: colors.textMuted, fontFamily: fonts.mono }]}>
          MEMBER SINCE {new Date(user.createdAt).toLocaleDateString().toUpperCase()}
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  notSignedIn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notSignedInText: {
    fontSize: fontSizes.base,
    letterSpacing: 0.1,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: spacing[8],
  },
  avatarContainer: {
    marginBottom: spacing[4],
  },
  displayName: {
    fontSize: fontSizes.xl,
    fontWeight: '600',
    marginBottom: spacing[2],
    letterSpacing: -0.3,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  email: {
    fontSize: fontSizes['2xs'],
    marginLeft: spacing[2],
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: fontSizes['2xs'],
    fontWeight: '600',
    letterSpacing: 3,
    marginTop: spacing[6],
    marginBottom: spacing[3],
  },
  syncCard: {
    marginBottom: spacing[6],
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[4],
  },
  syncIconContainer: {
    width: 38,
    height: 38,
    borderRadius: layout.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncInfo: {
    marginLeft: spacing[3],
    flex: 1,
  },
  syncLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  syncLabel: {
    fontSize: fontSizes.base,
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  syncValue: {
    fontSize: fontSizes['2xs'],
    marginTop: spacing[0.5],
    letterSpacing: 0.5,
  },
  syncButton: {
    marginTop: spacing[2],
  },
  signOutContainer: {
    marginTop: spacing[4],
  },
  accountInfo: {
    alignItems: 'center',
    paddingVertical: spacing[8],
  },
  accountInfoText: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 2,
  },
});
