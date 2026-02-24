import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../hooks/useTheme';
import { fonts, fontSizes, spacing } from '../../constants/theme';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  const { colors } = useTheme();

  const breathe = useSharedValue(0);
  const iconEntrance = useSharedValue(0);
  const titleEntrance = useSharedValue(0);
  const descEntrance = useSharedValue(0);
  const buttonEntrance = useSharedValue(0);

  useEffect(() => {
    breathe.value = withRepeat(
      withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    iconEntrance.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    titleEntrance.value = withDelay(150, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));
    descEntrance.value = withDelay(300, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));
    buttonEntrance.value = withDelay(450, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));
  }, []);

  const breatheStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(breathe.value, [0, 1], [1.0, 1.05]) }],
    opacity: interpolate(breathe.value, [0, 1], [0.5, 0.8]),
  }));

  const orbStyle = useAnimatedStyle(() => ({
    opacity: interpolate(breathe.value, [0, 1], [0.1, 0.2]),
    transform: [{ scale: interpolate(breathe.value, [0, 1], [0.9, 1.1]) }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    opacity: iconEntrance.value,
    transform: [{ translateY: interpolate(iconEntrance.value, [0, 1], [20, 0]) }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleEntrance.value,
    transform: [{ translateY: interpolate(titleEntrance.value, [0, 1], [20, 0]) }],
  }));

  const descStyle = useAnimatedStyle(() => ({
    opacity: descEntrance.value,
    transform: [{ translateY: interpolate(descEntrance.value, [0, 1], [20, 0]) }],
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    opacity: buttonEntrance.value,
    transform: [{ translateY: interpolate(buttonEntrance.value, [0, 1], [20, 0]) }],
  }));

  return (
    <View style={[styles.container, style]}>
      {icon && (
        <Animated.View style={[styles.iconContainer, iconStyle]}>
          <Animated.View style={[styles.gradientOrb, orbStyle]}>
            <LinearGradient
              colors={[colors.accentGradientStart + '30', colors.accentGradientEnd + '10']}
              style={styles.orbGradient}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
            />
          </Animated.View>
          <Animated.View style={breatheStyle}>{icon}</Animated.View>
        </Animated.View>
      )}
      <Animated.Text style={[styles.title, { color: colors.text }, titleStyle]}>
        {title}
      </Animated.Text>
      {description && (
        <Animated.Text style={[styles.description, { color: colors.textSecondary }, descStyle]}>
          {description}
        </Animated.Text>
      )}
      {actionLabel && onAction && (
        <Animated.View style={[styles.action, buttonStyle]}>
          <Button title={actionLabel} onPress={onAction} variant="primary" />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[8],
  },
  iconContainer: {
    marginBottom: spacing[5],
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientOrb: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
  },
  orbGradient: {
    flex: 1,
    borderRadius: 50,
  },
  title: {
    fontSize: fontSizes.xl,
    fontFamily: fonts.heading,
    textAlign: 'center',
    marginBottom: spacing[2],
    letterSpacing: -0.3,
  },
  description: {
    fontSize: fontSizes.base,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 260,
    letterSpacing: 0.1,
  },
  action: {
    marginTop: spacing[8],
  },
});
