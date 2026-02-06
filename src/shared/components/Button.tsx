import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '../hooks/useTheme';
import { useHaptics } from '../hooks/useHaptics';
import { fontSizes, spacing, layout, animations, shadows } from '../../constants/theme';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  icon,
  iconPosition = 'left',
}: ButtonProps) {
  const { colors, isDark } = useTheme();
  const haptics = useHaptics();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(animations.scale.pressed, animations.spring.snappy);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, animations.spring.snappy);
  };

  const handlePress = () => {
    if (!disabled && !loading) {
      haptics.light();
      onPress();
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.textMuted;
    switch (variant) {
      case 'primary': return '#FFFFFF';
      case 'secondary': return colors.text;
      case 'ghost': return colors.accent;
      case 'destructive': return '#FFFFFF';
      default: return '#FFFFFF';
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'sm': return { paddingVertical: spacing[2], paddingHorizontal: spacing[4] };
      case 'md': return { paddingVertical: spacing[3], paddingHorizontal: spacing[5] };
      case 'lg': return { paddingVertical: spacing[4], paddingHorizontal: spacing[6] };
      default: return { paddingVertical: spacing[3], paddingHorizontal: spacing[5] };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'sm': return fontSizes.sm;
      case 'md': return fontSizes.base;
      case 'lg': return fontSizes.lg;
      default: return fontSizes.base;
    }
  };

  const borderRadiusVal = size === 'sm' ? layout.borderRadius.md : layout.borderRadius.lg;
  const textColor = getTextColor();
  const padding = getPadding();

  const renderContent = () => (
    <View style={[styles.content, padding]}>
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <View style={styles.iconLeft}>{icon}</View>
          )}
          <Text
            style={[
              styles.text,
              { color: textColor, fontSize: getFontSize() },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'right' && (
            <View style={styles.iconRight}>{icon}</View>
          )}
        </>
      )}
    </View>
  );

  if (variant === 'primary' && !disabled) {
    return (
      <AnimatedTouchable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.85}
        style={[
          styles.button,
          { borderRadius: borderRadiusVal },
          fullWidth && styles.fullWidth,
          shadows.glow,
          { shadowColor: colors.accentGradientStart },
          animatedStyle,
          style,
        ]}
      >
        <LinearGradient
          colors={[colors.accentGradientStart, colors.accentGradientEnd]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[styles.gradient, { borderRadius: borderRadiusVal }]}
        >
          {renderContent()}
        </LinearGradient>
      </AnimatedTouchable>
    );
  }

  if (variant === 'secondary' && !disabled) {
    return (
      <AnimatedTouchable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.85}
        style={[
          styles.button,
          {
            borderRadius: borderRadiusVal,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.surfaceGlassBorder,
          },
          fullWidth && styles.fullWidth,
          animatedStyle,
          style,
        ]}
      >
        <BlurView
          intensity={isDark ? 40 : 80}
          tint={isDark ? 'dark' : 'light'}
          style={[styles.blurBg, { borderRadius: borderRadiusVal }]}
        >
          <View style={[styles.glassOverlay, { backgroundColor: colors.surfaceGlass }]}>
            {renderContent()}
          </View>
        </BlurView>
      </AnimatedTouchable>
    );
  }

  if (variant === 'destructive' && !disabled) {
    return (
      <AnimatedTouchable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.85}
        style={[
          styles.button,
          {
            backgroundColor: colors.error,
            borderRadius: borderRadiusVal,
            shadowColor: colors.error,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 4,
          },
          fullWidth && styles.fullWidth,
          animatedStyle,
          style,
        ]}
      >
        {renderContent()}
      </AnimatedTouchable>
    );
  }

  // Ghost variant or disabled state
  return (
    <AnimatedTouchable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[
        styles.button,
        {
          backgroundColor: disabled ? colors.surfaceHover : 'transparent',
          borderRadius: borderRadiusVal,
        },
        fullWidth && styles.fullWidth,
        animatedStyle,
        style,
      ]}
    >
      {renderContent()}
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    overflow: 'hidden',
  },
  fullWidth: {
    width: '100%',
  },
  gradient: {
    flex: 1,
  },
  blurBg: {
    flex: 1,
    overflow: 'hidden',
  },
  glassOverlay: {
    flex: 1,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '500',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  iconLeft: {
    marginRight: spacing[2],
  },
  iconRight: {
    marginLeft: spacing[2],
  },
});
