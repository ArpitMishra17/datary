import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withSpring,
  Easing,
  FadeIn,
} from 'react-native-reanimated';
import Svg, {
  Path,
  Defs,
  LinearGradient as SvgGradient,
  Stop,
  Circle,
} from 'react-native-svg';
import { Lock, ArrowUp, ArrowDown } from 'lucide-react-native';
import { format, subDays } from 'date-fns';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RootStackParamList, LocalScore } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { useDimensionStore } from '../../store/useDimensionStore';
import { getScoresForDateRange, getAllScoresWithEntryDate, getEntryCount } from '../../services/sqlite';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import {
  ScreenContainer,
  Card,
  Button,
  LoadingSpinner,
  ScoreIndicator,
} from '../../shared/components';
import { fonts, fontSizes, spacing, layout, shadows, animations } from '../../constants/theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AnimatedPath = Animated.createAnimatedComponent(Path);

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHART_WIDTH = SCREEN_WIDTH - layout.screenPadding * 2 - 32;
const CHART_HEIGHT = 120;
const CHART_PADDING = { top: 12, right: 12, bottom: 24, left: 12 };

type TimeRange = '7d' | '30d' | 'all';

interface DimensionStatsData {
  dimensionId: string;
  name: string;
  averageScore: number;
  scores: { date: string; score: number }[];
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
}

function buildSmoothPath(
  points: { x: number; y: number }[],
): string {
  if (points.length < 2) return '';

  let d = `M ${points[0].x} ${points[0].y}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  return d;
}

function buildAreaPath(
  points: { x: number; y: number }[],
  bottomY: number,
): string {
  if (points.length < 2) return '';

  const linePath = buildSmoothPath(points);
  const lastPoint = points[points.length - 1];
  const firstPoint = points[0];

  return `${linePath} L ${lastPoint.x} ${bottomY} L ${firstPoint.x} ${bottomY} Z`;
}

interface MiniChartProps {
  data: { date: string; score: number }[];
  accentColor: string;
  gradientStartColor: string;
  gradientEndColor: string;
}

function MiniChart({ data, accentColor, gradientStartColor, gradientEndColor }: MiniChartProps) {
  const { colors } = useTheme();
  const drawProgress = useSharedValue(0);
  const hasData = data.length >= 2;

  const plotWidth = CHART_WIDTH - CHART_PADDING.left - CHART_PADDING.right;
  const plotHeight = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom;

  const { points, linePath, areaPath, lastPoint, totalLength } = useMemo(() => {
    if (!hasData) {
      return { points: [], linePath: '', areaPath: '', lastPoint: { x: 0, y: 0 }, totalLength: 0 };
    }

    const minScore = Math.max(0, Math.min(...data.map((d) => d.score)) - 0.5);
    const maxScore = Math.min(10, Math.max(...data.map((d) => d.score)) + 0.5);
    const scoreRange = maxScore - minScore || 1;

    const pts = data.map((d, i) => ({
      x: CHART_PADDING.left + (i / (data.length - 1)) * plotWidth,
      y: CHART_PADDING.top + plotHeight - ((d.score - minScore) / scoreRange) * plotHeight,
    }));

    const lp = buildSmoothPath(pts);
    const ap = buildAreaPath(pts, CHART_HEIGHT - CHART_PADDING.bottom);
    const last = pts[pts.length - 1];

    const tl = pts.reduce((sum, p, i) => {
      if (i === 0) return 0;
      const prev = pts[i - 1];
      return sum + Math.sqrt(Math.pow(p.x - prev.x, 2) + Math.pow(p.y - prev.y, 2));
    }, 0);

    return { points: pts, linePath: lp, areaPath: ap, lastPoint: last, totalLength: tl };
  }, [data, hasData, plotWidth, plotHeight]);

  useEffect(() => {
    drawProgress.value = 0;
    drawProgress.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) });
  }, [data]);

  const animatedLineProps = useAnimatedProps(() => ({
    strokeDashoffset: totalLength * (1 - drawProgress.value),
  }));

  if (!hasData) {
    return (
      <View style={miniChartStyles.noData}>
        <Text style={[miniChartStyles.noDataText, { color: colors.textMuted, fontFamily: fonts.mono }]}>
          Not enough data
        </Text>
      </View>
    );
  }

  return (
    <View style={miniChartStyles.container}>
      <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
        <Defs>
          <SvgGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={gradientStartColor} stopOpacity={0.4} />
            <Stop offset="1" stopColor={gradientEndColor} stopOpacity={0} />
          </SvgGradient>
        </Defs>
        <Path
          d={areaPath}
          fill="url(#areaGradient)"
          opacity={0.25}
        />
        <AnimatedPath
          d={linePath}
          stroke={accentColor}
          strokeWidth={2.5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLength}
          animatedProps={animatedLineProps}
        />
        <Circle
          cx={lastPoint.x}
          cy={lastPoint.y}
          r={4}
          fill={accentColor}
          stroke="#FFFFFF"
          strokeWidth={2}
        />
        <Circle
          cx={lastPoint.x}
          cy={lastPoint.y}
          r={8}
          fill={accentColor}
          opacity={0.2}
        />
      </Svg>
      <View style={miniChartStyles.labelsRow}>
        <Text style={[miniChartStyles.label, { color: accentColor + '80', fontFamily: fonts.mono }]}>
          {format(new Date(data[0].date), 'M/d')}
        </Text>
        <Text style={[miniChartStyles.label, { color: accentColor + '80', fontFamily: fonts.mono }]}>
          {format(new Date(data[data.length - 1].date), 'M/d')}
        </Text>
      </View>
    </View>
  );
}

const miniChartStyles = StyleSheet.create({
  container: {
    marginTop: spacing[2],
  },
  noData: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 0.5,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing[1],
    paddingHorizontal: CHART_PADDING.left,
  },
  label: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 0.3,
  },
});

export function StatsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark } = useTheme();
  const haptics = useHaptics();
  const insets = useSafeAreaInsets();

  const { isAuthenticated } = useAuthStore();
  const { enabledDimensions, initialize: initDimensions } = useDimensionStore();

  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [isLoading, setIsLoading] = useState(true);
  const [entryCount, setEntryCount] = useState(0);
  const [dimensionStats, setDimensionStats] = useState<DimensionStatsData[]>([]);
  const [overallTrend, setOverallTrend] = useState<{
    scores: { date: string; score: number }[];
    averageScore: number;
    trend: 'up' | 'down' | 'stable';
    trendValue: number;
  } | null>(null);

  const indicatorLeft = useSharedValue(0);

  useEffect(() => {
    initDimensions();
  }, [initDimensions]);

  useEffect(() => {
    loadStats();
  }, [timeRange, enabledDimensions]);

  useEffect(() => {
    const index = timeRange === '7d' ? 0 : timeRange === '30d' ? 1 : 2;
    const buttonWidth = (SCREEN_WIDTH - layout.screenPadding * 2 - spacing[2]) / 3;
    indicatorLeft.value = withSpring(spacing[1] + index * buttonWidth, animations.spring.snappy);
  }, [timeRange]);

  const computeTrend = (scores: { date: string; score: number }[]): { trend: 'up' | 'down' | 'stable'; trendValue: number } => {
    if (scores.length < 4) return { trend: 'stable', trendValue: 0 };

    const midpoint = Math.floor(scores.length / 2);
    const firstHalf = scores.slice(0, midpoint);
    const secondHalf = scores.slice(midpoint);

    const firstAvg = firstHalf.reduce((sum, s) => sum + s.score, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, s) => sum + s.score, 0) / secondHalf.length;

    if (firstAvg === 0) return { trend: secondAvg > 0 ? 'up' : 'stable', trendValue: secondAvg > 0 ? 100 : 0 };

    const trendValue = ((secondAvg - firstAvg) / firstAvg) * 100;
    const trend = trendValue > 5 ? 'up' : trendValue < -5 ? 'down' : 'stable';
    return { trend, trendValue };
  };

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const count = await getEntryCount();
      setEntryCount(count);

      let scoresData: { score: LocalScore; entryDate: string }[];

      if (timeRange === 'all') {
        scoresData = await getAllScoresWithEntryDate();
      } else {
        const days = timeRange === '7d' ? 7 : 30;
        const endDate = format(new Date(), 'yyyy-MM-dd');
        const startDate = format(subDays(new Date(), days), 'yyyy-MM-dd');
        scoresData = await getScoresForDateRange(startDate, endDate);
      }

      // Build overall daily trend (average all enabled-dimension scores per day)
      const enabledIds = new Set(enabledDimensions.map((d) => d.id));
      const dailyMap = new Map<string, number[]>();
      for (const s of scoresData) {
        if (!enabledIds.has(s.score.dimensionId)) continue;
        const arr = dailyMap.get(s.entryDate) ?? [];
        arr.push(s.score.score);
        dailyMap.set(s.entryDate, arr);
      }
      const dailyScores = Array.from(dailyMap.entries())
        .map(([date, scores]) => ({ date, score: scores.reduce((a, b) => a + b, 0) / scores.length }))
        .sort((a, b) => a.date.localeCompare(b.date));

      const overallAvg = dailyScores.length > 0
        ? dailyScores.reduce((sum, s) => sum + s.score, 0) / dailyScores.length
        : 0;
      const overallTrendResult = computeTrend(dailyScores);
      setOverallTrend({
        scores: dailyScores,
        averageScore: overallAvg,
        ...overallTrendResult,
      });

      // Per-dimension stats
      const statsByDimension: DimensionStatsData[] = enabledDimensions.map((dim) => {
        const dimScores = scoresData
          .filter((s) => s.score.dimensionId === dim.id)
          .map((s) => ({ date: s.entryDate, score: s.score.score }))
          .sort((a, b) => a.date.localeCompare(b.date));

        const averageScore =
          dimScores.length > 0
            ? dimScores.reduce((sum, s) => sum + s.score, 0) / dimScores.length
            : 0;

        const { trend, trendValue } = computeTrend(dimScores);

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

  const indicatorAnimatedStyle = useAnimatedStyle(() => ({
    left: indicatorLeft.value,
  }));

  const buttonWidth = (SCREEN_WIDTH - layout.screenPadding * 2 - spacing[2]) / 3;

  const renderHeader = () => (
    <View style={[styles.customHeader, { paddingTop: insets.top + spacing[4] }]}>
      <Text style={[styles.headerLabel, { color: colors.textMuted, fontFamily: fonts.body }]}>
        {format(new Date(), 'EEEE, MMM d, yyyy')}
      </Text>
      <Text style={[styles.headerTitle, { color: colors.text, fontFamily: fonts.heading }]}>Insights</Text>
    </View>
  );

  const renderTimeRangePicker = () => (
    <View style={[styles.timeRangePicker, { backgroundColor: colors.surfaceHover, borderColor: colors.borderSubtle }]}>
      <Animated.View
        style={[
          styles.timeRangeIndicator,
          { width: buttonWidth - spacing[1], backgroundColor: colors.surface },
          indicatorAnimatedStyle,
        ]}
      />
      {(['7d', '30d', 'all'] as TimeRange[]).map((range) => (
        <TouchableOpacity
          key={range}
          style={[styles.timeRangeButton, { width: buttonWidth }]}
          onPress={() => handleTimeRangeChange(range)}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.timeRangeText,
              {
                color: timeRange === range ? colors.text : colors.textMuted,
                fontFamily: fonts.body,
                fontWeight: timeRange === range ? '600' : '400',
              },
            ]}
          >
            {range === '7d' ? '7 days' : range === '30d' ? '30 days' : 'All time'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverview = () => (
    <View style={styles.overviewRow}>
      <Card variant="solid" style={styles.overviewCard}>
        <Text style={[styles.overviewValue, { color: colors.accent, fontFamily: fonts.mono }]}>
          {entryCount}
        </Text>
        <Text style={[styles.overviewLabel, { color: colors.textMuted, fontFamily: fonts.body }]}>
          Entries
        </Text>
      </Card>
      <View style={{ width: spacing[3] }} />
      <Card variant="solid" style={styles.overviewCard}>
        <Text style={[styles.overviewValue, { color: colors.accent, fontFamily: fonts.mono }]}>
          {enabledDimensions.length}
        </Text>
        <Text style={[styles.overviewLabel, { color: colors.textMuted, fontFamily: fonts.body }]}>
          Dimensions
        </Text>
      </Card>
    </View>
  );

  const renderTrendBadge = (stats: DimensionStatsData) => {
    if (stats.trend === 'stable') return null;

    const isUp = stats.trend === 'up';
    const badgeColor = isUp ? colors.success : colors.error;
    const Icon = isUp ? ArrowUp : ArrowDown;

    return (
      <View style={[styles.trendBadge, { backgroundColor: badgeColor + '18' }]}>
        <Icon size={10} color={badgeColor} strokeWidth={3} />
        <Text style={[styles.trendBadgeText, { color: badgeColor, fontFamily: fonts.mono }]}>
          {Math.abs(stats.trendValue).toFixed(0)}%
        </Text>
      </View>
    );
  };

  const renderDimensionCard = (stats: DimensionStatsData, index: number) => (
    <Animated.View
      key={stats.dimensionId}
      entering={FadeIn.delay(index * 100).duration(400)}
    >
      <Card variant="solid" style={styles.dimensionCard}>
        <View style={styles.dimensionHeader}>
          <View style={styles.dimensionTitleRow}>
            <Text style={[styles.dimensionName, { color: colors.text }]}>
              {stats.name}
            </Text>
            {renderTrendBadge(stats)}
          </View>
          <ScoreIndicator score={stats.averageScore} size="sm" />
        </View>
        <MiniChart
          data={stats.scores.slice(-14)}
          accentColor={colors.accent}
          gradientStartColor={colors.accentGradientStart}
          gradientEndColor={colors.accentGradientEnd}
        />
      </Card>
    </Animated.View>
  );

  const renderAuthGate = () => (
    <Card variant="solid" style={styles.authGateCard}>
      <View style={[styles.authIconContainer, { backgroundColor: colors.accentSubtle }]}>
        <Lock color={colors.accent} size={32} strokeWidth={1.5} />
      </View>
      <Text style={[styles.authTitle, { color: colors.text }]}>
        Sign in to view insights
      </Text>
      <Text style={[styles.authDescription, { color: colors.textSecondary }]}>
        Create an account to unlock analytics and sync across devices.
      </Text>
      <Button
        title="Sign In"
        onPress={handleSignIn}
        style={styles.authButton}
      />
    </Card>
  );

  if (isLoading) {
    return (
      <ScreenContainer safeArea={false} headerGradient>
        <View style={{ paddingTop: insets.top + spacing[4] }}>
          <LoadingSpinner fullScreen message="Loading insights..." />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable safeArea={false} headerGradient>
      {renderHeader()}
      {renderTimeRangePicker()}
      {renderOverview()}

      {isAuthenticated && overallTrend && overallTrend.scores.length >= 2 && (
        <>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontFamily: fonts.body }]}>
            Overall trend
          </Text>
          <Animated.View entering={FadeIn.duration(400)}>
            <Card variant="solid" style={styles.dimensionCard}>
              <View style={styles.dimensionHeader}>
                <View style={styles.dimensionTitleRow}>
                  <Text style={[styles.dimensionName, { color: colors.text }]}>
                    Daily average
                  </Text>
                  {overallTrend.trend !== 'stable' && (
                    <View style={[styles.trendBadge, { backgroundColor: (overallTrend.trend === 'up' ? colors.success : colors.error) + '18' }]}>
                      {overallTrend.trend === 'up'
                        ? <ArrowUp size={10} color={colors.success} strokeWidth={3} />
                        : <ArrowDown size={10} color={colors.error} strokeWidth={3} />}
                      <Text style={[styles.trendBadgeText, { color: overallTrend.trend === 'up' ? colors.success : colors.error, fontFamily: fonts.mono }]}>
                        {Math.abs(overallTrend.trendValue).toFixed(0)}%
                      </Text>
                    </View>
                  )}
                </View>
                <ScoreIndicator score={overallTrend.averageScore} size="sm" />
              </View>
              <MiniChart
                data={overallTrend.scores}
                accentColor={colors.accent}
                gradientStartColor={colors.accentGradientStart}
                gradientEndColor={colors.accentGradientEnd}
              />
            </Card>
          </Animated.View>
        </>
      )}

      <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontFamily: fonts.body }]}>
        Dimension trends
      </Text>

      {!isAuthenticated ? (
        renderAuthGate()
      ) : dimensionStats.length === 0 ? (
        <Card variant="solid">
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No scoring data yet. Write some journal entries to see your insights.
          </Text>
        </Card>
      ) : (
        dimensionStats.map((stats, index) => renderDimensionCard(stats, index))
      )}

      <View style={{ height: spacing[16] }} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  customHeader: {
    paddingHorizontal: 0,
    marginBottom: spacing[6],
  },
  headerLabel: {
    fontSize: fontSizes.sm,
    marginBottom: spacing[1],
  },
  headerTitle: {
    fontSize: fontSizes['3xl'],
    letterSpacing: -0.5,
  },
  timeRangePicker: {
    flexDirection: 'row',
    marginBottom: spacing[5],
    padding: spacing[1],
    borderRadius: layout.borderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  timeRangeIndicator: {
    position: 'absolute',
    top: spacing[1],
    bottom: spacing[1],
    borderRadius: layout.borderRadius.md,
  },
  timeRangeButton: {
    paddingVertical: spacing[2.5],
    alignItems: 'center',
    zIndex: 1,
  },
  timeRangeText: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 1.2,
  },
  overviewRow: {
    flexDirection: 'row',
    marginBottom: spacing[6],
  },
  overviewCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing[6],
  },
  overviewValue: {
    fontSize: fontSizes['4xl'],
    fontWeight: '700',
    letterSpacing: -1,
  },
  overviewLabel: {
    fontSize: fontSizes['2xs'],
    marginTop: spacing[1],
    letterSpacing: 1.5,
  },
  sectionTitle: {
    fontSize: fontSizes.sm,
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
  },
  dimensionTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  dimensionName: {
    fontSize: fontSizes.base,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[0.5],
    borderRadius: layout.borderRadius.full,
  },
  trendBadgeText: {
    fontSize: fontSizes['2xs'],
    fontWeight: '600',
    marginLeft: spacing[0.5],
    letterSpacing: 0.3,
  },
  authGateCard: {
    alignItems: 'center',
    paddingVertical: spacing[10],
  },
  authIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[5],
  },
  authTitle: {
    fontSize: fontSizes.xl,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: spacing[2],
  },
  authDescription: {
    fontSize: fontSizes.base,
    textAlign: 'center',
    lineHeight: 22,
    letterSpacing: 0.1,
    marginBottom: spacing[6],
    paddingHorizontal: spacing[4],
  },
  authButton: {
    minWidth: 180,
  },
  emptyText: {
    fontSize: fontSizes.base,
    textAlign: 'center',
    lineHeight: 22,
    letterSpacing: 0.1,
  },
});
