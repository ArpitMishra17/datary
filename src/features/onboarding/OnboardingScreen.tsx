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
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, BarChart3, Brain, Sparkles, ArrowRight } from 'lucide-react-native';

import { useSettingsStore } from '../../store/useSettingsStore';
import { useDimensionStore } from '../../store/useDimensionStore';
import { usePromptStore } from '../../store/usePromptStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import { Button } from '../../shared/components';
import { fonts, fontSizes, spacing, layout } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  gradientColors: [string, string];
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
      icon: <BookOpen size={80} color={colors.accent} strokeWidth={1.0} />,
      title: 'Welcome to\nDatary',
      description: 'A quiet space for your thoughts, reflections, and personal growth.',
      gradientColors: ['#E8C4A018', '#D4A0B008'],
    },
    {
      id: '2',
      icon: <Brain size={80} color={colors.accent} strokeWidth={1.0} />,
      title: 'AI-Powered\nInsights',
      description: 'Your entries are analyzed across life dimensions, revealing patterns you might miss.',
      gradientColors: ['#9B8EC418', '#E8C4A008'],
    },
    {
      id: '3',
      icon: <BarChart3 size={80} color={colors.accent} strokeWidth={1.0} />,
      title: 'Track Your\nJourney',
      description: 'Visualize how different areas of your life evolve over time with gentle, clear charts.',
      gradientColors: ['#6B9F7E18', '#C9B06B08'],
    },
    {
      id: '4',
      icon: <Sparkles size={80} color={colors.accent} strokeWidth={1.0} />,
      title: 'Privacy\nFirst',
      description: 'Your journal stays on your device. Sign in only when you want to sync across devices.',
      gradientColors: ['#D4A05A18', '#9B8EC408'],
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
    await initDimensions();
    await initPrompts();
    await completeOnboarding();
  };

  const renderSlide = ({ item }: { item: OnboardingSlide }) => (
    <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
      <LinearGradient
        colors={item.gradientColors}
        style={styles.slideGradient}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
      />
      <View style={styles.slideContent}>
        <View style={styles.iconContainer}>{item.icon}</View>
        <Text style={[styles.title, { color: colors.text, fontFamily: fonts.heading }]}>{item.title}</Text>
        <Text style={[styles.description, { color: colors.textSecondary, fontFamily: fonts.body }]}>
          {item.description}
        </Text>
      </View>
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

      <View style={styles.bottomSection}>
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                {
                  backgroundColor: index === currentIndex ? colors.accent : colors.border,
                  width: index === currentIndex ? 10 : 8,
                  height: index === currentIndex ? 10 : 8,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.buttonsContainer}>
          {!isLastSlide ? (
            <>
              <TouchableOpacity onPress={handleGetStarted} style={styles.skipButton}>
                <Text style={[styles.skipText, { color: colors.textMuted + 'CC' }]}>Skip</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={goToNext} activeOpacity={0.85} style={[styles.nextCircle, { backgroundColor: colors.text }]}>
                <ArrowRight color={colors.background} size={24} strokeWidth={2} />
              </TouchableOpacity>
            </>
          ) : (
            <Button title="Get Started" onPress={handleGetStarted} fullWidth />
          )}
        </View>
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
    justifyContent: 'flex-end',
  },
  slideGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  slideContent: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 200,
  },
  iconContainer: {
    marginBottom: spacing[8],
    opacity: 0.9,
  },
  title: {
    fontSize: fontSizes['3xl'],
    marginBottom: spacing[4],
    letterSpacing: -0.5,
    lineHeight: 48,
  },
  description: {
    fontSize: fontSizes.lg,
    lineHeight: 28,
    maxWidth: 300,
    letterSpacing: 0.1,
  },
  bottomSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: spacing[12],
    paddingHorizontal: layout.screenPadding,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[8],
  },
  paginationDot: {
    borderRadius: layout.borderRadius.full,
    marginRight: spacing[2],
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipButton: {
    padding: spacing[4],
  },
  skipText: {
    fontSize: fontSizes.base,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  nextCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
