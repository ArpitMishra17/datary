import React from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolateColor,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../hooks/useTheme';
import { useHaptics } from '../hooks/useHaptics';
import { fontSizes, spacing, animations } from '../../constants/theme';

interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  style?: ViewStyle;
}

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 30;
const THUMB_SIZE = 24;
const THUMB_MARGIN = 3;

export function Toggle({
  value,
  onValueChange,
  label,
  description,
  disabled = false,
  style,
}: ToggleProps) {
  const { colors } = useTheme();
  const haptics = useHaptics();
  const progress = useSharedValue(value ? 1 : 0);
  const thumbScale = useSharedValue(1);

  React.useEffect(() => {
    progress.value = withSpring(value ? 1 : 0, animations.spring.snappy);
  }, [value, progress]);

  const trackAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolateColor(
      progress.value,
      [0, 1],
      [1, 1]
    ) as unknown as number,
  }));

  const trackBgStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.surfaceHover, 'transparent']
    ),
  }));

  const gradientOpacity = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: progress.value * (TRACK_WIDTH - THUMB_SIZE - THUMB_MARGIN * 2),
      },
      { scale: thumbScale.value },
    ],
  }));

  const handlePress = () => {
    if (!disabled) {
      haptics.light();
      thumbScale.value = withSpring(1.1, { damping: 15, stiffness: 400 });
      setTimeout(() => {
        thumbScale.value = withSpring(1, animations.spring.snappy);
      }, 80);
      onValueChange(!value);
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={[styles.container, disabled && styles.disabled, style]}
    >
      {(label || description) && (
        <View style={styles.labelContainer}>
          {label && (
            <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
          )}
          {description && (
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {description}
            </Text>
          )}
        </View>
      )}
      <Animated.View style={[styles.track, trackBgStyle]}>
        <Animated.View style={[styles.gradientTrack, gradientOpacity]}>
          <LinearGradient
            colors={[colors.accentGradientStart, colors.accentGradientEnd]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.gradientFill}
          />
        </Animated.View>
        {value && (
          <View style={[styles.glowOverlay, {
            shadowColor: colors.accent,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.3,
            shadowRadius: 6,
          }]} />
        )}
        <Animated.View
          style={[
            styles.thumb,
            {
              backgroundColor: '#FFFFFF',
              shadowColor: colors.text,
            },
            thumbAnimatedStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[3],
  },
  disabled: {
    opacity: 0.4,
  },
  labelContainer: {
    flex: 1,
    marginRight: spacing[4],
  },
  label: {
    fontSize: fontSizes.base,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  description: {
    fontSize: fontSizes.sm,
    marginTop: spacing[1],
    lineHeight: 18,
  },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    padding: THUMB_MARGIN,
    overflow: 'hidden',
  },
  gradientTrack: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: TRACK_HEIGHT / 2,
    overflow: 'hidden',
  },
  gradientFill: {
    flex: 1,
  },
  glowOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: TRACK_HEIGHT / 2,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
    elevation: 2,
  },
});
