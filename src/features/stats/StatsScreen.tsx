import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BlurView } from 'expo-blur';
import { LineChart } from 'react-native-chart-kit';
import { Lock, TrendingUp, TrendingDown, Minus } from 'lucide-react-native';
import { format, subDays, startOfDay } from 'date-fns';

import { RootStackParamList, LocalScore } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { useEntryStore } from '../../store/useEntryStore';
import { useDimensionStore } from '../../store/useDimensionStore';
import { getScoresForDateRange, getEntryCount } from '../../services/sqlite';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import {
  ScreenContainer,
  Card,
  Button,
  LoadingSpinner,
  ScoreIndicator,
} from '../../shared/components';
import { fontSizes, spacing, layout } from '../../constants/theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHART_WIDTH = SCREEN_WIDTH - layout.screenPadding * 2 - 40;

type TimeRange = '7d' | '30d' | '90d';

interface DimensionStatsData {
  dimensionId: string;
  name: string;
  averageScore: number;
  scores: { date: string; score: number }[];
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
}

export function StatsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark } = useTheme();
  const haptics = useHaptics();

  const { isAuthenticated } = useAuthStore();
  const { enabledDimensions, initialize: initDimensions } = useDimensionStore();

  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [isLoading, setIsLoading] = useState(true);
  const [entryCount, setEntryCount] = useState(0);
  const [dimensionStats, setDimensionStats] = useState<DimensionStatsData[]>([]);

  useEffect(() => {
    initDimensions();
  }, [initDimensions]);

  useEffect(() => {
    loadStats();
  }, [timeRange, enabledDimensions]);

  const loadStats = async () => {
    setIsLoading(true);

    try {
      const count = await getEntryCount();
      setEntryCount(count);

      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      const endDate = format(new Date(), 'yyyy-MM-dd');
      const startDate = format(subDays(new Date(), days), 'yyyy-MM-dd');

      const scoresData = await getScoresForDateRange(startDate, endDate);

      // Group scores by dimension
      const statsByDimension: DimensionStatsData[] = enabledDimensions.map((dim) => {
        const dimScores = scoresData
          .filter((s) => s.score.dimensionId === dim.id)
          .map((s) => ({ date: s.entryDate, score: s.score.score }))
          .sort((a, b) => a.date.localeCompare(b.date));

        const averageScore =
          dimScores.length > 0
            ? dimScores.reduce((sum, s) => sum + s.score, 0) / dimScores.length
            : 0;

        // Calculate trend (compare first half to second half)
        let trend: 'up' | 'down' | 'stable' = 'stable';
        let trendValue = 0;

        if (dimScores.length >= 4) {
          const midpoint = Math.floor(dimScores.length / 2);
          const firstHalf = dimScores.slice(0, midpoint);
          const secondHalf = dimScores.slice(midpoint);

          const firstAvg =
            firstHalf.reduce((sum, s) => sum + s.score, 0) / firstHalf.length;
          const secondAvg =
            secondHalf.reduce((sum, s) => sum + s.score, 0) / secondHalf.length;

          trendValue = ((secondAvg - firstAvg) / firstAvg) * 100;

          if (trendValue > 5) trend = 'up';
          else if (trendValue < -5) trend = 'down';
        }

        return {
          dimensionId: dim.id,
          name: dim.name,
          averageScore,
          scores: dimScores,
          trend,
          trendValue,
        };
      });

      setDimensionStats(statsByDimension);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = () => {
    haptics.light();
    navigation.navigate('Auth');
  };

  const handleTimeRangeChange = (range: TimeRange) => {
    haptics.selection();
    setTimeRange(range);
  };

  const renderAuthGate = () => (
    <View style={styles.authGateContainer}>
      <BlurView
        intensity={isDark ? 40 : 80}
        tint={isDark ? 'dark' : 'light'}
        style={styles.blurOverlay}
      >
        <View style={styles.authContent}>
          <Lock color={colors.textMuted} size={48} strokeWidth={1.5} />
          <Text style={[styles.authTitle, { color: colors.text }]}>
            Sign in to view your stats
          </Text>
          <Text style={[styles.authDescription, { color: colors.textSecondary }]}>
            Create an account to unlock detailed analytics and sync your data across devices.
          </Text>
          <Button
            title="Sign In"
            onPress={handleSignIn}
            style={styles.authButton}
          />
        </View>
      </BlurView>
    </View>
  );

  const renderTimeRangePicker = () => (
    <View style={styles.timeRangePicker}>
      {(['7d', '30d', '90d'] as TimeRange[]).map((range) => (
        <TouchableOpacity
          key={range}
          style={[
            styles.timeRangeButton,
            {
              backgroundColor:
                timeRange === range ? colors.accent : colors.surface,
              borderColor: timeRange === range ? colors.accent : colors.border,
            },
          ]}
          onPress={() => handleTimeRangeChange(range)}
        >
          <Text
            style={[
              styles.timeRangeText,
              {
                color: timeRange === range ? '#FFFFFF' : colors.text,
              },
            ]}
          >
            {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverview = () => (
    <Card style={styles.overviewCard}>
      <Text style={[styles.overviewTitle, { color: colors.text }]}>Overview</Text>
      <View style={styles.overviewStats}>
        <View style={styles.overviewStat}>
          <Text style={[styles.overviewValue, { color: colors.accent }]}>
            {entryCount}
          </Text>
          <Text style={[styles.overviewLabel, { color: colors.textSecondary }]}>
            Total Entries
          </Text>
        </View>
        <View style={styles.overviewStat}>
          <Text style={[styles.overviewValue, { color: colors.accent }]}>
            {enabledDimensions.length}
          </Text>
          <Text style={[styles.overviewLabel, { color: colors.textSecondary }]}>
            Dimensions
          </Text>
        </View>
      </View>
    </Card>
  );

  const renderDimensionChart = (stats: DimensionStatsData) => {
    if (stats.scores.length < 2) {
      return (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.textMuted }]}>
            Not enough data to show chart
          </Text>
        </View>
      );
    }

    const chartData = {
      labels: stats.scores.slice(-7).map((s) => format(new Date(s.date), 'M/d')),
      datasets: [
        {
          data: stats.scores.slice(-7).map((s) => s.score),
          strokeWidth: 2,
        },
      ],
    };

    return (
      <LineChart
        data={chartData}
        width={CHART_WIDTH}
        height={120}
        chartConfig={{
          backgroundColor: colors.surface,
          backgroundGradientFrom: colors.surface,
          backgroundGradientTo: colors.surface,
          decimalPlaces: 1,
          color: (opacity = 1) => colors.accent,
          labelColor: (opacity = 1) => colors.textMuted,
          style: {
            borderRadius: 16,
          },
          propsForDots: {
            r: '4',
            strokeWidth: '2',
            stroke: colors.accent,
          },
        }}
        bezier
        style={styles.chart}
        withInnerLines={false}
        withOuterLines={false}
      />
    );
  };

  const renderDimensionCard = (stats: DimensionStatsData) => {
    const TrendIcon =
      stats.trend === 'up'
        ? TrendingUp
        : stats.trend === 'down'
        ? TrendingDown
        : Minus;
    const trendColor =
      stats.trend === 'up'
        ? colors.success
        : stats.trend === 'down'
        ? colors.error
        : colors.textMuted;

    return (
      <Card key={stats.dimensionId} style={styles.dimensionCard}>
        <View style={styles.dimensionHeader}>
          <View style={styles.dimensionTitleRow}>
            <Text style={[styles.dimensionName, { color: colors.text }]}>
              {stats.name}
            </Text>
            {stats.trend !== 'stable' && (
              <View style={styles.trendContainer}>
                <TrendIcon size={16} color={trendColor} />
                <Text style={[styles.trendText, { color: trendColor }]}>
                  {Math.abs(stats.trendValue).toFixed(0)}%
                </Text>
              </View>
            )}
          </View>
          <ScoreIndicator
            score={stats.averageScore}
            size="sm"
            showLabel
          />
        </View>
        {renderDimensionChart(stats)}
      </Card>
    );
  };

  if (isLoading) {
    return (
      <ScreenContainer safeArea>
        <LoadingSpinner fullScreen message="Loading stats..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable safeArea={false}>

      {renderTimeRangePicker()}
      {renderOverview()}

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Dimension Trends
      </Text>

      {!isAuthenticated ? (
        renderAuthGate()
      ) : dimensionStats.length === 0 ? (
        <Card>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No scoring data yet. Write some journal entries to see your stats!
          </Text>
        </Card>
      ) : (
        dimensionStats.map(renderDimensionCard)
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenTitle: {
    fontSize: fontSizes['2xl'],
    fontWeight: '700',
    marginBottom: spacing[6],
  },
  authGateContainer: {
    marginTop: spacing[4],
  },
  blurOverlay: {
    borderRadius: layout.borderRadius.lg,
    overflow: 'hidden',
  },
  authContent: {
    alignItems: 'center',
    padding: spacing[8],
  },
  authTitle: {
    fontSize: fontSizes.xl,
    fontWeight: '600',
    marginTop: spacing[4],
    textAlign: 'center',
  },
  authDescription: {
    fontSize: fontSizes.base,
    textAlign: 'center',
    marginTop: spacing[2],
    lineHeight: 24,
  },
  authButton: {
    marginTop: spacing[6],
    minWidth: 200,
  },
  timeRangePicker: {
    flexDirection: 'row',
    marginBottom: spacing[4],
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: spacing[3],
    marginHorizontal: spacing[1],
    borderRadius: layout.borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  timeRangeText: {
    fontSize: fontSizes.sm,
    fontWeight: '500',
  },
  overviewCard: {
    marginBottom: spacing[6],
  },
  overviewTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '600',
    marginBottom: spacing[4],
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewStat: {
    alignItems: 'center',
  },
  overviewValue: {
    fontSize: fontSizes['2xl'],
    fontWeight: '700',
  },
  overviewLabel: {
    fontSize: fontSizes.sm,
    marginTop: spacing[1],
  },
  sectionTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '600',
    marginBottom: spacing[4],
  },
  dimensionCard: {
    marginBottom: spacing[4],
  },
  dimensionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[3],
  },
  dimensionTitleRow: {
    flex: 1,
  },
  dimensionName: {
    fontSize: fontSizes.base,
    fontWeight: '600',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing[1],
  },
  trendText: {
    fontSize: fontSizes.xs,
    marginLeft: spacing[1],
    fontWeight: '500',
  },
  chart: {
    marginLeft: -spacing[4],
    borderRadius: 16,
  },
  noDataContainer: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: fontSizes.sm,
  },
  emptyText: {
    fontSize: fontSizes.base,
    textAlign: 'center',
    lineHeight: 24,
  },
});
