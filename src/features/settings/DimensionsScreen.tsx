import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { useDimensionStore } from '../../store/useDimensionStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { ScreenContainer, Card, Toggle, LoadingSpinner } from '../../shared/components';
import { fontSizes, spacing } from '../../constants/theme';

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
        Enabled dimensions will be analyzed when you create or edit entries.
      </Text>

      {dimensions.map((dimension) => (
        <Card key={dimension.id} style={styles.dimensionCard}>
          <Toggle
            value={dimension.enabled}
            onValueChange={(enabled) => toggleDimension(dimension.id, enabled)}
            label={dimension.name}
            description={dimension.description}
          />
          {dimension.enabled && (
            <View style={[styles.rulesContainer, { borderTopColor: colors.borderSubtle }]}>
              <Text style={[styles.rulesTitle, { color: colors.textMuted }]}>
                Interpretation Rules
              </Text>
              <Text style={[styles.rulesText, { color: colors.textSecondary }]}>
                {dimension.interpretationRules}
              </Text>
            </View>
          )}
        </Card>
      ))}

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          {dimensions.filter((d) => d.enabled).length} of {dimensions.length} dimensions enabled
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  description: {
    fontSize: fontSizes.base,
    lineHeight: 24,
    marginBottom: spacing[6],
  },
  dimensionCard: {
    marginBottom: spacing[4],
  },
  rulesContainer: {
    marginTop: spacing[4],
    paddingTop: spacing[4],
    borderTopWidth: 1,
  },
  rulesTitle: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing[2],
  },
  rulesText: {
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing[6],
  },
  footerText: {
    fontSize: fontSizes.sm,
  },
});
