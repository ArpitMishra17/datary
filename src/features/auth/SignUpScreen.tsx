import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BlurView } from 'expo-blur';
import { Mail, Lock, X } from 'lucide-react-native';

import { AuthStackParamList, RootStackParamList } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import { ScreenContainer, Button, Input } from '../../shared/components';
import { fontSizes, spacing } from '../../constants/theme';

type AuthNavProp = NativeStackNavigationProp<AuthStackParamList>;
type RootNavProp = NativeStackNavigationProp<RootStackParamList>;

export function SignUpScreen() {
  const authNav = useNavigation<AuthNavProp>();
  const rootNav = useNavigation<RootNavProp>();
  const { colors, isDark } = useTheme();
  const haptics = useHaptics();

  const { signUp, isLoading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validate = (): boolean => {
    const newErrors: { email?: string; password?: string; confirmPassword?: string } = {};
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Invalid email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = async () => {
    if (!validate()) {
      haptics.warning();
      return;
    }
    const result = await signUp(email, password);
    if (result.success) {
      haptics.success();
      Alert.alert('Account Created', 'Please check your email to verify your account.', [
        { text: 'OK', onPress: () => rootNav.goBack() },
      ]);
    } else {
      haptics.error();
      Alert.alert('Sign Up Failed', result.error || 'Please try again');
    }
  };

  const handleClose = () => {
    haptics.light();
    rootNav.goBack();
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding padding>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
          <BlurView
            intensity={isDark ? 30 : 60}
            tint={isDark ? 'dark' : 'light'}
            style={styles.closeBlur}
          >
            <X color={colors.textMuted} size={18} />
          </BlurView>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Sign up to sync your journal across devices and unlock detailed insights.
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
            error={errors.email}
            leftIcon={<Mail size={18} color={colors.textMuted} />}
          />
          <Input
            label="Password"
            placeholder="Create a password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
            leftIcon={<Lock size={18} color={colors.textMuted} />}
          />
          <Input
            label="Confirm Password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            error={errors.confirmPassword}
            leftIcon={<Lock size={18} color={colors.textMuted} />}
          />
          <Button
            title="Create Account"
            onPress={handleSignUp}
            loading={isLoading}
            fullWidth
            style={styles.signUpButton}
          />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Already have an account?
          </Text>
          <TouchableOpacity onPress={() => authNav.navigate('SignIn')}>
            <Text style={[styles.signInLink, { color: colors.accent }]}>{' '}Sign In</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.terms, { color: colors.textMuted }]}>
          By creating an account, you agree to our Terms of Service and Privacy Policy.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: spacing[4],
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  closeBlur: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  content: {
    flex: 1,
    paddingTop: spacing[8],
  },
  title: {
    fontSize: fontSizes['3xl'],
    fontWeight: '600',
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
  signUpButton: {
    marginTop: spacing[4],
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[6],
  },
  footerText: {
    fontSize: fontSizes.base,
    letterSpacing: 0.1,
  },
  signInLink: {
    fontSize: fontSizes.base,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  terms: {
    fontSize: fontSizes.xs,
    textAlign: 'center',
    lineHeight: 18,
    letterSpacing: 0.2,
  },
});
