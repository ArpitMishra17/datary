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
import { fontSizes, spacing, layout } from '../../constants/theme';

type AuthNavProp = NativeStackNavigationProp<AuthStackParamList>;
type RootNavProp = NativeStackNavigationProp<RootStackParamList>;

export function SignInScreen() {
  const authNav = useNavigation<AuthNavProp>();
  const rootNav = useNavigation<RootNavProp>();
  const { colors, isDark } = useTheme();
  const haptics = useHaptics();

  const { signIn, isLoading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};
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
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignIn = async () => {
    if (!validate()) {
      haptics.warning();
      return;
    }
    const result = await signIn(email, password);
    if (result.success) {
      haptics.success();
      rootNav.goBack();
    } else {
      haptics.error();
      Alert.alert('Sign In Failed', result.error || 'Please check your credentials');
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
        <Text style={[styles.title, { color: colors.text }]}>Welcome Back</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Sign in to sync your journal and view detailed insights.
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
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
            leftIcon={<Lock size={18} color={colors.textMuted} />}
          />
          <TouchableOpacity
            onPress={() => authNav.navigate('ForgotPassword')}
            style={styles.forgotButton}
          >
            <Text style={[styles.forgotText, { color: colors.accent }]}>
              Forgot password?
            </Text>
          </TouchableOpacity>
          <Button
            title="Sign In"
            onPress={handleSignIn}
            loading={isLoading}
            fullWidth
            style={styles.signInButton}
          />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Don't have an account?
          </Text>
          <TouchableOpacity onPress={() => authNav.navigate('SignUp')}>
            <Text style={[styles.signUpLink, { color: colors.accent }]}>
              {' '}Sign Up
            </Text>
          </TouchableOpacity>
        </View>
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
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: -spacing[2],
    marginBottom: spacing[6],
  },
  forgotText: {
    fontSize: fontSizes.sm,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  signInButton: {
    marginTop: spacing[2],
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: fontSizes.base,
    letterSpacing: 0.1,
  },
  signUpLink: {
    fontSize: fontSizes.base,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});
