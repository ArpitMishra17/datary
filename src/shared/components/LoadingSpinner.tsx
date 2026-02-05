import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { fontSizes, spacing } from '../../constants/theme';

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

  return (
    <View
      style={[
        styles.container,
        fullScreen && styles.fullScreen,
        fullScreen && { backgroundColor: colors.background },
        style,
      ]}
    >
      <ActivityIndicator size={size} color={colors.accent} />
      {message && (
        <Text style={[styles.message, { color: colors.textSecondary }]}>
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

  return (
    <View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: colors.surfaceHover,
        },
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
      <Skeleton width="60%" height={20} style={styles.skeletonTitle} />
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          width={index === lines - 1 ? '40%' : '100%'}
          height={14}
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
    marginTop: spacing[3],
    fontSize: fontSizes.sm,
  },
  skeleton: {
    opacity: 0.5,
  },
  skeletonCard: {
    padding: spacing[5],
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: spacing[4],
  },
  skeletonTitle: {
    marginBottom: spacing[3],
  },
  skeletonLine: {
    marginBottom: spacing[2],
  },
});
