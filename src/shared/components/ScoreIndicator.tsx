import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { fontSizes, spacing, layout } from '../../constants/theme';
import { getScoreColor, getScoreLabel } from '../utils';

interface ScoreIndicatorProps {
  score: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  style?: ViewStyle;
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

  const getSize = () => {
    switch (size) {
      case 'sm':
        return { container: 32, text: fontSizes.sm };
      case 'md':
        return { container: 44, text: fontSizes.lg };
      case 'lg':
        return { container: 64, text: fontSizes['2xl'] };
      default:
        return { container: 44, text: fontSizes.lg };
    }
  };

  const sizeConfig = getSize();

  return (
    <View style={[styles.wrapper, style]}>
      <View
        style={[
          styles.container,
          {
            width: sizeConfig.container,
            height: sizeConfig.container,
            borderRadius: sizeConfig.container / 2,
            backgroundColor: scoreColor + '20',
            borderColor: scoreColor,
          },
        ]}
      >
        <Text
          style={[
            styles.score,
            {
              color: scoreColor,
              fontSize: sizeConfig.text,
            },
          ]}
        >
          {score.toFixed(1)}
        </Text>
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

  return (
    <View style={[styles.barWrapper, style]}>
      {label && (
        <View style={styles.barHeader}>
          <Text style={[styles.barLabel, { color: colors.text }]}>{label}</Text>
          {showValue && (
            <Text style={[styles.barValue, { color: scoreColor }]}>
              {score.toFixed(1)}
            </Text>
          )}
        </View>
      )}
      <View
        style={[
          styles.barTrack,
          { backgroundColor: colors.surfaceHover },
        ]}
      >
        <View
          style={[
            styles.barFill,
            {
              width: `${percentage}%`,
              backgroundColor: scoreColor,
            },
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
    borderWidth: 2,
  },
  score: {
    fontWeight: '700',
  },
  label: {
    marginTop: spacing[1],
    fontSize: fontSizes.xs,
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
  },
  barValue: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
});
