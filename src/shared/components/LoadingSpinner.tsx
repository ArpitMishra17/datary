import React, { useEffect } from 'react';
import { View, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../hooks/useTheme';
import { fonts, fontSizes, spacing } from '../../constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  message?: string;
  fullScreen?: boolean;
  style?: ViewStyle;
}

export function LoadingSpinner({
  size = 'large',
  message,
  fullScreen = false,
  style,
}: LoadingSpinnerProps) {
  const { colors } = useTheme();
  const rotation = useSharedValue(0);

  const svgSize = size === 'large' ? 44 : 28;
  const strokeWidth = size === 'large' ? 3 : 2.5;
  const radius = (svgSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 1000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View
      style={[
        styles.container,
        fullScreen && styles.fullScreen,
        fullScreen && { backgroundColor: colors.background },
        style,
      ]}
    >
      <Animated.View style={spinStyle}>
        <Svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}>
          <Circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            stroke={colors.borderSubtle}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            stroke={colors.accent}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${circumference * 0.3} ${circumference * 0.7}`}
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>
      {message && (
        <Text style={[styles.message, { color: colors.textMuted, fontFamily: fonts.mono }]}>
          {message}
        </Text>
      )}
    </View>
  );
}

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = 8,
  style,
}: SkeletonProps) {
  const { colors } = useTheme();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.3, 0.6, 0.3]),
  }));

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: colors.surfaceHover,
          overflow: 'hidden',
        },
        shimmerStyle,
        style,
      ]}
    />
  );
}

interface SkeletonCardProps {
  lines?: number;
  style?: ViewStyle;
}

export function SkeletonCard({ lines = 3, style }: SkeletonCardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.skeletonCard,
        { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
        style,
      ]}
    >
      <Skeleton width="50%" height={18} style={styles.skeletonTitle} />
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          width={index === lines - 1 ? '35%' : '100%'}
          height={12}
          style={styles.skeletonLine}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[4],
  },
  fullScreen: {
    flex: 1,
  },
  message: {
    marginTop: spacing[4],
    fontSize: fontSizes.sm,
    letterSpacing: 0.2,
  },
  skeleton: {},
  skeletonCard: {
    padding: spacing[5],
    borderRadius: 28,
    borderWidth: 1,
    marginBottom: spacing[4],
  },
  skeletonTitle: {
    marginBottom: spacing[4],
  },
  skeletonLine: {
    marginBottom: spacing[2],
  },
});
