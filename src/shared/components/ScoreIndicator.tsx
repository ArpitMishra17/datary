import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path, Circle } from 'react-native-svg';
import { useTheme } from '../hooks/useTheme';
import { fonts, fontSizes, spacing, layout, animations } from '../../constants/theme';
import { getScoreColor, getScoreLabel } from '../utils';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ScoreIndicatorProps {
  score: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  style?: ViewStyle;
}

function createArcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = {
    x: cx + r * Math.cos((startAngle * Math.PI) / 180),
    y: cy + r * Math.sin((startAngle * Math.PI) / 180),
  };
  const end = {
    x: cx + r * Math.cos((endAngle * Math.PI) / 180),
    y: cy + r * Math.sin((endAngle * Math.PI) / 180),
  };
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export function ScoreIndicator({
  score,
  label,
  size = 'md',
  showLabel = false,
  style,
}: ScoreIndicatorProps) {
  const { colors } = useTheme();
  const scoreColor = getScoreColor(score, colors);
  const fillProgress = useSharedValue(0);

  const getSize = () => {
    switch (size) {
      case 'sm': return { container: 56, text: fontSizes.sm, strokeWidth: 3, radius: 22 };
      case 'md': return { container: 80, text: fontSizes.xl, strokeWidth: 4, radius: 32 };
      case 'lg': return { container: 100, text: fontSizes['2xl'], strokeWidth: 5, radius: 40 };
      default: return { container: 80, text: fontSizes.xl, strokeWidth: 4, radius: 32 };
    }
  };

  const sizeConfig = getSize();
  const startAngle = 135;
  const endAngle = 405;
  const totalAngle = endAngle - startAngle;
  const cx = sizeConfig.container / 2;
  const cy = sizeConfig.container / 2;

  useEffect(() => {
    fillProgress.value = withTiming(score / 10, { duration: 800, easing: Easing.out(Easing.cubic) });
  }, [score]);

  const bgArcPath = createArcPath(cx, cy, sizeConfig.radius, startAngle, endAngle);

  const circumference = (totalAngle / 360) * 2 * Math.PI * sizeConfig.radius;

  const animatedProps = useAnimatedProps(() => {
    const filledLength = fillProgress.value * circumference;
    return {
      strokeDashoffset: circumference - filledLength,
    };
  });

  return (
    <View style={[styles.wrapper, style]}>
      <View style={[styles.container, { width: sizeConfig.container, height: sizeConfig.container }]}>
        <Svg width={sizeConfig.container} height={sizeConfig.container}>
          <Path
            d={bgArcPath}
            stroke={colors.surfaceHover}
            strokeWidth={sizeConfig.strokeWidth}
            fill="none"
            strokeLinecap="round"
          />
          <AnimatedPath
            d={bgArcPath}
            stroke={scoreColor}
            strokeWidth={sizeConfig.strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            animatedProps={animatedProps}
          />
        </Svg>
        <View style={styles.scoreCenter}>
          <Text
            style={[
              styles.score,
              {
                color: scoreColor,
                fontSize: sizeConfig.text,
                fontFamily: fonts.mono,
              },
            ]}
          >
            {score.toFixed(1)}
          </Text>
        </View>
      </View>
      {(label || showLabel) && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label || getScoreLabel(score)}
        </Text>
      )}
    </View>
  );
}

interface ScoreBarProps {
  score: number;
  maxScore?: number;
  label?: string;
  showValue?: boolean;
  style?: ViewStyle;
}

export function ScoreBar({
  score,
  maxScore = 10,
  label,
  showValue = true,
  style,
}: ScoreBarProps) {
  const { colors } = useTheme();
  const scoreColor = getScoreColor(score, colors);
  const percentage = (score / maxScore) * 100;
  const fillWidth = useSharedValue(0);

  useEffect(() => {
    fillWidth.value = withSpring(percentage, animations.spring.gentle);
  }, [score, percentage]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fillWidth.value}%` as any,
  }));

  const dotStyle = useAnimatedStyle(() => ({
    left: `${fillWidth.value}%` as any,
    opacity: fillWidth.value > 0 ? 1 : 0,
  }));

  return (
    <View style={[styles.barWrapper, style]}>
      {label && (
        <View style={styles.barHeader}>
          <Text style={[styles.barLabel, { color: colors.text }]}>{label}</Text>
          {showValue && (
            <Text style={[styles.barValue, { color: scoreColor, fontFamily: fonts.mono }]}>
              {score.toFixed(1)}
            </Text>
          )}
        </View>
      )}
      <View style={[styles.barTrack, { backgroundColor: colors.surfaceHover }]}>
        <Animated.View
          style={[
            styles.barFill,
            { backgroundColor: scoreColor },
            fillStyle,
          ]}
        />
        <Animated.View
          style={[
            styles.barDot,
            {
              backgroundColor: scoreColor,
              shadowColor: scoreColor,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.5,
              shadowRadius: 4,
            },
            dotStyle,
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
  score: {
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  label: {
    marginTop: spacing[1],
    fontSize: fontSizes.xs,
    letterSpacing: 0.2,
  },
  barWrapper: {
    width: '100%',
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  barLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  barValue: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'visible',
    position: 'relative',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  barDot: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    top: -2,
    marginLeft: -6,
    elevation: 3,
  },
});
