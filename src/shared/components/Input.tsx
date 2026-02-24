import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TextInputProps,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../hooks/useTheme';
import { fonts, fontSizes, spacing, layout, animations } from '../../constants/theme';

const AnimatedView = Animated.View;

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  hint?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Input({
  label,
  error,
  hint,
  containerStyle,
  inputStyle,
  leftIcon,
  rightIcon,
  ...textInputProps
}: InputProps) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(!!textInputProps.value);
  const barWidth = useSharedValue(0);
  const labelPosition = useSharedValue(hasValue || isFocused ? 1 : 0);
  const shakeX = useSharedValue(0);
  const iconColor = useSharedValue(0);

  useEffect(() => {
    setHasValue(!!textInputProps.value);
    if (textInputProps.value && !isFocused) {
      labelPosition.value = withSpring(1, animations.spring.gentle);
    }
  }, [textInputProps.value]);

  useEffect(() => {
    if (error) {
      shakeX.value = withSequence(
        withTiming(-8, { duration: 60 }),
        withTiming(8, { duration: 60 }),
        withTiming(-4, { duration: 60 }),
        withTiming(4, { duration: 60 }),
        withTiming(0, { duration: 60 })
      );
    }
  }, [error]);

  const barAnimatedStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value}%` as any,
    backgroundColor: error ? colors.error : colors.accent,
  }));

  const labelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(labelPosition.value, [0, 1], [0, -26]) },
      { scale: interpolate(labelPosition.value, [0, 1], [1, 0.8]) },
    ],
    opacity: interpolate(labelPosition.value, [0, 1], [0.5, 1]),
  }));

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const handleFocus = (e: any) => {
    setIsFocused(true);
    barWidth.value = withSpring(100, animations.spring.gentle);
    labelPosition.value = withSpring(1, animations.spring.gentle);
    iconColor.value = withTiming(1, { duration: 200 });
    textInputProps.onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    barWidth.value = withSpring(0, animations.spring.gentle);
    iconColor.value = withTiming(0, { duration: 200 });
    if (!textInputProps.value) {
      labelPosition.value = withSpring(0, animations.spring.gentle);
    }
    textInputProps.onBlur?.(e);
  };

  const showFloatingLabel = label && (isFocused || hasValue);

  return (
    <AnimatedView style={[styles.container, containerAnimatedStyle, containerStyle]}>
      {label && (
        <Animated.Text
          style={[
            styles.floatingLabel,
            { color: isFocused ? colors.accent : colors.textSecondary },
            labelAnimatedStyle,
          ]}
        >
          {label}
        </Animated.Text>
      )}
      <View
        style={[
          styles.inputContainer,
          { backgroundColor: colors.surface },
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          {...textInputProps}
          style={[
            styles.input,
            { color: colors.text },
            label && styles.inputWithLabel,
            inputStyle,
          ]}
          placeholderTextColor={colors.textMuted}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
      <View style={styles.barContainer}>
        <AnimatedView style={[styles.accentBar, barAnimatedStyle]} />
      </View>
      {(error || hint) && (
        <Text
          style={[
            styles.helperText,
            { color: error ? colors.error : colors.textMuted },
          ]}
        >
          {error || hint}
        </Text>
      )}
    </AnimatedView>
  );
}

interface TextAreaProps extends Omit<TextInputProps, 'style' | 'multiline'> {
  label?: string;
  error?: string;
  hint?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  minHeight?: number;
}

export function TextArea({
  label,
  error,
  hint,
  containerStyle,
  inputStyle,
  minHeight = 120,
  ...textInputProps
}: TextAreaProps) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const barHeight = useSharedValue(0);

  const leftBarStyle = useAnimatedStyle(() => ({
    height: `${barHeight.value}%` as any,
    backgroundColor: error ? colors.error : colors.accent,
  }));

  const handleFocus = (e: any) => {
    setIsFocused(true);
    barHeight.value = withSpring(100, animations.spring.gentle);
    textInputProps.onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    barHeight.value = withSpring(0, animations.spring.gentle);
    textInputProps.onBlur?.(e);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      )}
      <View style={styles.textAreaWrapper}>
        <View style={styles.leftBarContainer}>
          <AnimatedView style={[styles.leftAccentBar, leftBarStyle]} />
        </View>
        <View
          style={[
            styles.textAreaContainer,
            {
              backgroundColor: colors.surface,
              borderColor: isFocused ? colors.accent + '30' : colors.borderSubtle,
              minHeight,
            },
          ]}
        >
          <TextInput
            {...textInputProps}
            multiline
            textAlignVertical="top"
            style={[
              styles.textAreaInput,
              {
                color: colors.text,
                fontFamily: fonts.body,
                minHeight: minHeight - spacing[4],
              },
              inputStyle,
            ]}
            placeholderTextColor={colors.textMuted}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        </View>
      </View>
      {(error || hint) && (
        <Text
          style={[
            styles.helperText,
            { color: error ? colors.error : colors.textMuted },
          ]}
        >
          {error || hint}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing[5],
  },
  floatingLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '500',
    marginBottom: spacing[2],
    letterSpacing: 0.2,
  },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    marginBottom: spacing[3],
    letterSpacing: 0.1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    minHeight: 50,
    borderRadius: layout.borderRadius.md,
    borderWidth: 1,
    borderColor: '#F0EBE4',
  },
  inputWithLabel: {
    paddingTop: spacing[0.5],
  },
  input: {
    flex: 1,
    fontSize: fontSizes.base,
    paddingVertical: 0,
    letterSpacing: 0.1,
  },
  leftIcon: {
    marginRight: spacing[3],
  },
  rightIcon: {
    marginLeft: spacing[3],
  },
  barContainer: {
    height: 2,
    backgroundColor: 'transparent',
    overflow: 'hidden',
    alignItems: 'center',
  },
  accentBar: {
    height: 2,
    borderRadius: 1,
  },
  helperText: {
    fontSize: fontSizes.xs,
    marginTop: spacing[1.5],
  },
  textAreaWrapper: {
    flexDirection: 'row',
  },
  leftBarContainer: {
    width: 3,
    marginRight: spacing[3],
    borderRadius: 1.5,
    overflow: 'hidden',
    alignItems: 'stretch',
  },
  leftAccentBar: {
    width: 3,
    borderRadius: 1.5,
  },
  textAreaContainer: {
    flex: 1,
    borderWidth: 1,
    borderRadius: layout.borderRadius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  textAreaInput: {
    fontSize: fontSizes.base,
    paddingTop: 0,
    lineHeight: 30,
  },
});
