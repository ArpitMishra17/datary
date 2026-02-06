import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolateColor,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useTheme } from '../hooks/useTheme';
import { useHaptics } from '../hooks/useHaptics';
import { layout, shadows, spacing, animations } from '../../constants/theme';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  elevated?: boolean;
  variant?: 'solid' | 'glass' | 'outlined' | 'elevated';
}

export function Card({
  children,
  onPress,
  style,
  padding = 'md',
  elevated = true,
  variant = 'solid',
}: CardProps) {
  const { colors, isDark } = useTheme();
  const haptics = useHaptics();
  const scale = useSharedValue(1);
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedBorderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      pressed.value,
      [0, 1],
      [variant === 'outlined' ? colors.border : colors.borderSubtle, colors.accent]
    ),
  }));

  const handlePressIn = () => {
    if (onPress) {
      scale.value = withSpring(0.98, animations.spring.snappy);
      pressed.value = withSpring(1, animations.spring.snappy);
    }
  };

  const handlePressOut = () => {
    if (onPress) {
      scale.value = withSpring(1, animations.spring.snappy);
      pressed.value = withSpring(0, animations.spring.snappy);
    }
  };

  const handlePress = () => {
    if (onPress) {
      haptics.light();
      onPress();
    }
  };

  const getPadding = () => {
    switch (padding) {
      case 'none': return 0;
      case 'sm': return spacing[3];
      case 'md': return layout.cardPadding;
      case 'lg': return spacing[6];
      default: return layout.cardPadding;
    }
  };

  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'glass':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.surfaceGlassBorder,
          overflow: 'hidden',
        };
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'elevated':
        return {
          backgroundColor: colors.surface,
          borderWidth: 0,
          ...shadows.md,
        };
      case 'solid':
      default:
        return {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.borderSubtle,
          ...(elevated ? shadows.sm : {}),
        };
    }
  };

  const cardStyle: ViewStyle = {
    borderRadius: layout.borderRadius.xl,
    padding: getPadding(),
    ...getVariantStyle(),
  };

  if (variant === 'glass') {
    const innerContent = (
      <BlurView
        intensity={isDark ? 40 : 80}
        tint={isDark ? 'dark' : 'light'}
        style={styles.blurContent}
      >
        <View style={[styles.glassOverlay, { backgroundColor: colors.surfaceGlass, padding: getPadding() }]}>
          {children}
        </View>
      </BlurView>
    );

    if (onPress) {
      return (
        <AnimatedTouchable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.92}
          style={[cardStyle, { padding: 0 }, animatedStyle, animatedBorderStyle, style]}
        >
          {innerContent}
        </AnimatedTouchable>
      );
    }

    return (
      <Animated.View style={[cardStyle, { padding: 0 }, animatedBorderStyle, style]}>
        {innerContent}
      </Animated.View>
    );
  }

  if (onPress) {
    return (
      <AnimatedTouchable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.92}
        style={[cardStyle, animatedStyle, animatedBorderStyle, style]}
      >
        {children}
      </AnimatedTouchable>
    );
  }

  return <View style={[cardStyle, style]}>{children}</View>;
}

interface CardHeaderProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function CardHeader({ children, style }: CardHeaderProps) {
  return <View style={[styles.header, style]}>{children}</View>;
}

interface CardContentProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function CardContent({ children, style }: CardContentProps) {
  return <View style={[styles.content, style]}>{children}</View>;
}

interface CardFooterProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function CardFooter({ children, style }: CardFooterProps) {
  return <View style={[styles.footer, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing[3],
  },
  content: {
    flex: 1,
  },
  footer: {
    marginTop: spacing[3],
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  blurContent: {
    borderRadius: layout.borderRadius.xl,
    overflow: 'hidden',
  },
  glassOverlay: {
    // padding applied dynamically
  },
});
