import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';

import { useDimensionStore } from '../../store/useDimensionStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { ScreenContainer, Card, Toggle, LoadingSpinner } from '../../shared/components';
import { fonts, fontSizes, spacing, layout, animations } from '../../constants/theme';

interface DimensionCardProps {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  interpretationRules: string;
  onToggle: (id: string, enabled: boolean) => void;
  index: number;
}

function DimensionCard({
  id,
  name,
  description,
  enabled,
  interpretationRules,
  onToggle,
  index,
}: DimensionCardProps) {
  const { colors } = useTheme();
  const rulesHeight = useSharedValue(enabled ? 1 : 0);
  const rulesOpacity = useSharedValue(enabled ? 1 : 0);

  useEffect(() => {
    rulesHeight.value = withSpring(enabled ? 1 : 0, animations.spring.gentle);
    rulesOpacity.value = withTiming(enabled ? 1 : 0, { duration: 200 });
  }, [enabled]);

  const rulesAnimatedStyle = useAnimatedStyle(() => ({
    maxHeight: rulesHeight.value * 200,
    opacity: rulesOpacity.value,
    overflow: 'hidden' as const,
  }));

  return (
    <Animated.View entering={FadeIn.delay(index * 60).duration(350)}>
      <Card variant="outlined" style={styles.dimensionCard}>
        <Toggle
          value={enabled}
          onValueChange={(val) => onToggle(id, val)}
          label={name}
          description={description}
        />
        <Animated.View style={rulesAnimatedStyle}>
          <View style={[styles.rulesContainer, { borderTopColor: colors.borderSubtle }]}>
            <Text style={[styles.rulesTitle, { color: colors.textMuted, fontFamily: fonts.mono }]}>
              INTERPRETATION RULES
            </Text>
            <Text style={[styles.rulesText, { color: colors.textSecondary }]}>
              {interpretationRules}
            </Text>
          </View>
        </Animated.View>
      </Card>
    </Animated.View>
  );
}

export function DimensionsScreen() {
  const { colors } = useTheme();
  const {
    dimensions,
    isLoading,
    initialize,
    toggleDimension,
  } = useDimensionStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingSpinner fullScreen message="Loading dimensions..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        Choose which dimensions the AI will score your journal entries on.
      </Text>

      {dimensions.map((dimension, index) => (
        <DimensionCard
          key={dimension.id}
          id={dimension.id}
          name={dimension.name}
          description={dimension.description}
          enabled={dimension.enabled}
          interpretationRules={dimension.interpretationRules}
          onToggle={toggleDimension}
          index={index}
        />
      ))}

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textMuted, fontFamily: fonts.mono }]}>
          {dimensions.filter((d) => d.enabled).length} OF {dimensions.length} ENABLED
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  description: {
    fontSize: fontSizes.base,
    lineHeight: 22,
    marginBottom: spacing[6],
    letterSpacing: 0.1,
  },
  dimensionCard: {
    marginBottom: spacing[3],
  },
  rulesContainer: {
    marginTop: spacing[4],
    paddingTop: spacing[4],
    borderTopWidth: 1,
  },
  rulesTitle: {
    fontSize: fontSizes['2xs'],
    fontWeight: '600',
    letterSpacing: 2,
    marginBottom: spacing[2],
  },
  rulesText: {
    fontSize: fontSizes.sm,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing[6],
  },
  footerText: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 1.5,
  },
});
