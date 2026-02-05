import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  ViewToken,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { BookOpen, BarChart3, Brain, Sparkles } from 'lucide-react-native';

import { useSettingsStore } from '../../store/useSettingsStore';
import { useDimensionStore } from '../../store/useDimensionStore';
import { usePromptStore } from '../../store/usePromptStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import { Button } from '../../shared/components';
import { fontSizes, spacing, layout } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}

export function OnboardingScreen() {
  const { colors } = useTheme();
  const haptics = useHaptics();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const { completeOnboarding } = useSettingsStore();
  const { initialize: initDimensions } = useDimensionStore();
  const { initialize: initPrompts } = usePromptStore();

  const slides: OnboardingSlide[] = [
    {
      id: '1',
      icon: <BookOpen size={64} color={colors.accent} strokeWidth={1.5} />,
      title: 'Welcome to Datary',
      description:
        'Your personal AI-augmented journal. Capture your thoughts, gain insights, and track your personal growth.',
    },
    {
      id: '2',
      icon: <Brain size={64} color={colors.accent} strokeWidth={1.5} />,
      title: 'AI-Powered Insights',
      description:
        'Our AI analyzes your entries across multiple life dimensions, helping you understand patterns and trends in your life.',
    },
    {
      id: '3',
      icon: <BarChart3 size={64} color={colors.accent} strokeWidth={1.5} />,
      title: 'Track Your Progress',
      description:
        'Visualize your journey with beautiful charts and statistics. See how different areas of your life evolve over time.',
    },
    {
      id: '4',
      icon: <Sparkles size={64} color={colors.accent} strokeWidth={1.5} />,
      title: 'Privacy First',
      description:
        'Your journal stays on your device. Sign in only when you want to sync across devices or view detailed stats.',
    },
  ];

  const handleViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        setCurrentIndex(viewableItems[0].index ?? 0);
      }
    }
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const goToNext = () => {
    haptics.light();
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    }
  };

  const handleGetStarted = async () => {
    haptics.success();
    // Initialize default dimensions and prompts
    await initDimensions();
    await initPrompts();
    // Complete onboarding
    await completeOnboarding();
  };

  const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => (
    <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
      <View style={styles.iconContainer}>{item.icon}</View>
      <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        {item.description}
      </Text>
    </View>
  );

  const renderPagination = () => (
    <View style={styles.pagination}>
      {slides.map((_, index) => (
        <View
          key={index}
          style={[
            styles.paginationDot,
            {
              backgroundColor:
                index === currentIndex ? colors.accent : colors.border,
              width: index === currentIndex ? 24 : 8,
            },
          ]}
        />
      ))}
    </View>
  );

  const isLastSlide = currentIndex === slides.length - 1;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        bounces={false}
      />

      {renderPagination()}

      <View style={styles.buttonsContainer}>
        {!isLastSlide ? (
          <>
            <TouchableOpacity
              onPress={handleGetStarted}
              style={styles.skipButton}
            >
              <Text style={[styles.skipText, { color: colors.textMuted }]}>
                Skip
              </Text>
            </TouchableOpacity>
            <Button title="Next" onPress={goToNext} style={styles.nextButton} />
          </>
        ) : (
          <Button
            title="Get Started"
            onPress={handleGetStarted}
            fullWidth
            style={styles.getStartedButton}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[8],
  },
  iconContainer: {
    marginBottom: spacing[8],
  },
  title: {
    fontSize: fontSizes['2xl'],
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  description: {
    fontSize: fontSizes.lg,
    textAlign: 'center',
    lineHeight: 28,
    maxWidth: 320,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing[6],
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: spacing[1],
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing[12],
  },
  skipButton: {
    padding: spacing[4],
  },
  skipText: {
    fontSize: fontSizes.base,
    fontWeight: '500',
  },
  nextButton: {
    minWidth: 120,
  },
  getStartedButton: {
    flex: 1,
  },
});
