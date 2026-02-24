import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Mail } from 'lucide-react-native';

import { AuthStackParamList } from '../../types';
import { resetPassword } from '../../services/supabase/auth';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import { ScreenContainer, Button, Input } from '../../shared/components';
import { fonts, fontSizes, spacing } from '../../constants/theme';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export function ForgotPasswordScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useTheme();
  const haptics = useHaptics();

  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const validate = (): boolean => {
    if (!email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Invalid email address');
      return false;
    }
    setError(undefined);
    return true;
  };

  const handleResetPassword = async () => {
    if (!validate()) {
      haptics.warning();
      return;
    }
    setIsLoading(true);
    try {
      const result = await resetPassword(email);
      if (result.success) {
        haptics.success();
        Alert.alert('Check Your Email', 'We sent you a password reset link.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        haptics.error();
        Alert.alert('Error', result.error || 'Failed to send reset email');
      }
    } catch (error) {
      haptics.error();
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding padding>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text, fontFamily: fonts.heading }]}>Reset Password</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary, fontFamily: fonts.body }]}>
          Enter your email address and we'll send you a link to reset your password.
        </Text>

        <View style={styles.form}>
          <Input
            label="Email"
            placeholder="your@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            error={error}
            leftIcon={<Mail size={18} color={colors.textMuted} />}
          />
          <Button
            title="Send Reset Link"
            onPress={handleResetPassword}
            loading={isLoading}
            fullWidth
            style={styles.submitButton}
          />
          <Button
            title="Back to Sign In"
            variant="ghost"
            onPress={() => navigation.goBack()}
            fullWidth
            style={styles.backButton}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing[8],
  },
  title: {
    fontSize: fontSizes['3xl'],
    marginBottom: spacing[2],
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: fontSizes.base,
    lineHeight: 22,
    marginBottom: spacing[8],
    letterSpacing: 0.1,
  },
  form: {
    marginBottom: spacing[8],
  },
  submitButton: {
    marginTop: spacing[4],
  },
  backButton: {
    marginTop: spacing[3],
  },
});
