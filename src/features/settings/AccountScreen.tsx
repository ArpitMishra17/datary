import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { User, Mail, Cloud, LogOut } from 'lucide-react-native';

import { SettingsStackParamList } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { useSyncStore } from '../../store/useSyncStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import { ScreenContainer, Card, Button } from '../../shared/components';
import { formatRelativeTime } from '../../shared/utils';
import { fontSizes, spacing, layout } from '../../constants/theme';

type NavigationProp = NativeStackNavigationProp<SettingsStackParamList>;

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
      'Are you sure you want to sign out? Your local data will remain on this device.',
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
      {/* Profile Info */}
      <Card style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, { backgroundColor: colors.accentSubtle }]}>
            <User size={32} color={colors.accent} />
          </View>
        </View>
        <Text style={[styles.displayName, { color: colors.text }]}>
          {user.displayName || 'User'}
        </Text>
        <View style={styles.emailRow}>
          <Mail size={14} color={colors.textMuted} />
          <Text style={[styles.email, { color: colors.textSecondary }]}>
            {user.email}
          </Text>
        </View>
      </Card>

      {/* Sync Status */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Cloud Sync
      </Text>
      <Card style={styles.syncCard}>
        <View style={styles.syncRow}>
          <Cloud size={20} color={colors.accent} />
          <View style={styles.syncInfo}>
            <Text style={[styles.syncLabel, { color: colors.text }]}>
              Sync Status
            </Text>
            <Text style={[styles.syncValue, { color: colors.textSecondary }]}>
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

      {/* Sign Out */}
      <View style={styles.signOutContainer}>
        <Button
          title="Sign Out"
          variant="destructive"
          onPress={handleSignOut}
          loading={isLoading}
          icon={<LogOut size={18} color="#FFFFFF" />}
          fullWidth
        />
      </View>

      {/* Account Info */}
      <View style={styles.accountInfo}>
        <Text style={[styles.accountInfoText, { color: colors.textMuted }]}>
          Member since {new Date(user.createdAt).toLocaleDateString()}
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
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: spacing[6],
  },
  avatarContainer: {
    marginBottom: spacing[4],
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayName: {
    fontSize: fontSizes.xl,
    fontWeight: '600',
    marginBottom: spacing[2],
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  email: {
    fontSize: fontSizes.sm,
    marginLeft: spacing[2],
  },
  sectionTitle: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
  syncInfo: {
    marginLeft: spacing[3],
  },
  syncLabel: {
    fontSize: fontSizes.base,
    fontWeight: '500',
  },
  syncValue: {
    fontSize: fontSizes.sm,
    marginTop: spacing[0.5],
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
    fontSize: fontSizes.xs,
  },
});
