import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  ViewToken,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
} from 'react-native-reanimated';
import {
  BookOpen,
  BarChart3,
  Brain,
  Sparkles,
  ArrowRight,
  Check,
  Plus,
  Layers,
  MessageSquare,
} from 'lucide-react-native';

import { useSettingsStore } from '../../store/useSettingsStore';
import { useDimensionStore } from '../../store/useDimensionStore';
import { usePromptStore } from '../../store/usePromptStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import { Button, Toggle, Input } from '../../shared/components';
import { fonts, fontSizes, spacing, layout, shadows } from '../../constants/theme';
import { defaultDimensions } from '../../constants';
import { defaultPrompts } from '../../constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  gradientColors: [string, string];
}

// Step 0: Intro slides, Step 1: Dimensions, Step 2: Prompts, Step 3: Finish
type OnboardingStep = 0 | 1 | 2 | 3;

export function OnboardingScreen() {
  const { colors } = useTheme();
  const haptics = useHaptics();
  const flatListRef = useRef<FlatList>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [step, setStep] = useState<OnboardingStep>(0);

  const { completeOnboarding, setOnboardingStep, setDimensionsConfigured, setPromptsConfigured } =
    useSettingsStore();
  const {
    dimensions,
    initialize: initDimensions,
    toggleDimension,
    isInitialized: dimInitialized,
  } = useDimensionStore();
  const {
    prompts,
    initialize: initPrompts,
    togglePrompt,
    addPrompt,
    isInitialized: promptInitialized,
  } = usePromptStore();

  const [newPromptText, setNewPromptText] = useState('');
  const [showAddPrompt, setShowAddPrompt] = useState(false);

  // Initialize stores early so data is ready for steps 2 & 3
  useEffect(() => {
    initDimensions();
    initPrompts();
  }, []);

  const enabledDimensionCount = dimensions.filter((d) => d.enabled).length;
  const enabledPromptCount = prompts.filter((p) => p.enabled).length;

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
      description:
        'Your entries are analyzed across life dimensions, revealing patterns you might miss.',
      gradientColors: ['#9B8EC418', '#E8C4A008'],
    },
    {
      id: '3',
      icon: <BarChart3 size={80} color={colors.accent} strokeWidth={1.0} />,
      title: 'Track Your\nJourney',
      description:
        'Visualize how different areas of your life evolve over time with gentle, clear charts.',
      gradientColors: ['#6B9F7E18', '#C9B06B08'],
    },
    {
      id: '4',
      icon: <Sparkles size={80} color={colors.accent} strokeWidth={1.0} />,
      title: 'Privacy\nFirst',
      description:
        'Your journal stays on your device. Sign in only when you want to sync across devices.',
      gradientColors: ['#D4A05A18', '#9B8EC408'],
    },
  ];

  const handleViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        setSlideIndex(viewableItems[0].index ?? 0);
      }
    }
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const goToNextSlide = () => {
    haptics.light();
    if (slideIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: slideIndex + 1,
        animated: true,
      });
    }
  };

  const goToStep = useCallback(
    (nextStep: OnboardingStep) => {
      haptics.light();
      setStep(nextStep);
      setOnboardingStep(nextStep);
    },
    [haptics, setOnboardingStep]
  );

  const handleSlidesComplete = () => {
    goToStep(1);
  };

  const handleDimensionsContinue = () => {
    setDimensionsConfigured(true);
    goToStep(2);
  };

  const handlePromptsContinue = () => {
    setPromptsConfigured(true);
    goToStep(3);
  };

  const handleFinish = async () => {
    haptics.success();
    await completeOnboarding();
  };

  const handleSkipSlides = () => {
    goToStep(1);
  };

  const handleAddPrompt = async () => {
    if (newPromptText.trim()) {
      await addPrompt(newPromptText.trim());
      setNewPromptText('');
      setShowAddPrompt(false);
    }
  };

  // --- Render step content ---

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
        <Text style={[styles.title, { color: colors.text, fontFamily: fonts.heading }]}>
          {item.title}
        </Text>
        <Text
          style={[styles.description, { color: colors.textSecondary, fontFamily: fonts.body }]}
        >
          {item.description}
        </Text>
      </View>
    </View>
  );

  const isLastSlide = slideIndex === slides.length - 1;

  if (step === 0) {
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
                    backgroundColor: index === slideIndex ? colors.accent : colors.border,
                    width: index === slideIndex ? 10 : 8,
                    height: index === slideIndex ? 10 : 8,
                  },
                ]}
              />
            ))}
          </View>

          <View style={styles.buttonsContainer}>
            {!isLastSlide ? (
              <>
                <TouchableOpacity onPress={handleSkipSlides} style={styles.skipButton}>
                  <Text style={[styles.skipText, { color: colors.textMuted + 'CC' }]}>Skip</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={goToNextSlide}
                  activeOpacity={0.85}
                  style={[styles.nextCircle, { backgroundColor: colors.text }]}
                >
                  <ArrowRight color={colors.background} size={24} strokeWidth={2} />
                </TouchableOpacity>
              </>
            ) : (
              <Button title="Continue Setup" onPress={handleSlidesComplete} fullWidth />
            )}
          </View>
        </View>
      </View>
    );
  }

  if (step === 1) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Animated.View entering={FadeIn.duration(300)} style={styles.setupContainer}>
          <ScrollView
            contentContainerStyle={styles.setupScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.stepHeader}>
              <View style={[styles.stepIconCircle, { backgroundColor: colors.accentSubtle }]}>
                <Layers size={28} color={colors.accent} strokeWidth={1.5} />
              </View>
              <Text style={[styles.stepTitle, { color: colors.text, fontFamily: fonts.heading }]}>
                Life Dimensions
              </Text>
              <Text
                style={[
                  styles.stepDescription,
                  { color: colors.textSecondary, fontFamily: fonts.body },
                ]}
              >
                Choose the areas of life you'd like to track. Your journal entries will be scored
                across these dimensions.
              </Text>
            </View>

            <View style={[styles.setupList, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
              {dimensions.map((dim, index) => (
                <View
                  key={dim.id}
                  style={[
                    styles.setupItem,
                    index < dimensions.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Toggle
                    value={dim.enabled}
                    onValueChange={(enabled) => toggleDimension(dim.id, enabled)}
                    label={dim.name}
                    description={dim.description}
                  />
                </View>
              ))}
            </View>

            {enabledDimensionCount === 0 && (
              <Animated.View entering={FadeInDown.duration(200)}>
                <Text style={[styles.gateHint, { color: colors.error }]}>
                  Enable at least one dimension to continue
                </Text>
              </Animated.View>
            )}
          </ScrollView>

          <View style={[styles.setupFooter, { borderTopColor: colors.borderSubtle }]}>
            <View style={styles.setupFooterInfo}>
              <Text style={[styles.footerCount, { color: colors.textSecondary }]}>
                {enabledDimensionCount} selected
              </Text>
            </View>
            <Button
              title="Continue"
              onPress={handleDimensionsContinue}
              disabled={enabledDimensionCount === 0}
              style={{ flex: 1 }}
            />
          </View>
        </Animated.View>
      </View>
    );
  }

  if (step === 2) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Animated.View entering={FadeIn.duration(300)} style={styles.setupContainer}>
          <ScrollView
            contentContainerStyle={styles.setupScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.stepHeader}>
              <View style={[styles.stepIconCircle, { backgroundColor: colors.accentSubtle }]}>
                <MessageSquare size={28} color={colors.accent} strokeWidth={1.5} />
              </View>
              <Text style={[styles.stepTitle, { color: colors.text, fontFamily: fonts.heading }]}>
                Journal Prompts
              </Text>
              <Text
                style={[
                  styles.stepDescription,
                  { color: colors.textSecondary, fontFamily: fonts.body },
                ]}
              >
                Select the prompts that will guide your daily reflections. You can always change
                these later.
              </Text>
            </View>

            <View style={[styles.setupList, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
              {prompts.map((prompt, index) => (
                <View
                  key={prompt.id}
                  style={[
                    styles.setupItem,
                    index < prompts.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <Toggle
                    value={prompt.enabled}
                    onValueChange={(enabled) => togglePrompt(prompt.id, enabled)}
                    label={prompt.question}
                  />
                </View>
              ))}
            </View>

            {showAddPrompt ? (
              <Animated.View
                entering={FadeInDown.duration(200)}
                style={[styles.addPromptBox, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}
              >
                <Input
                  value={newPromptText}
                  onChangeText={setNewPromptText}
                  placeholder="Write your prompt question..."
                  autoFocus
                />
                <View style={styles.addPromptActions}>
                  <TouchableOpacity
                    onPress={() => {
                      setShowAddPrompt(false);
                      setNewPromptText('');
                    }}
                    style={styles.addPromptCancel}
                  >
                    <Text style={[styles.addPromptCancelText, { color: colors.textMuted }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <Button
                    title="Add"
                    onPress={handleAddPrompt}
                    disabled={!newPromptText.trim()}
                    variant="secondary"
                  />
                </View>
              </Animated.View>
            ) : (
              <TouchableOpacity
                onPress={() => setShowAddPrompt(true)}
                style={[styles.addPromptButton, { borderColor: colors.border }]}
                activeOpacity={0.7}
              >
                <Plus size={18} color={colors.accent} strokeWidth={2} />
                <Text style={[styles.addPromptLabel, { color: colors.accent }]}>
                  Add custom prompt
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>

          <View style={[styles.setupFooter, { borderTopColor: colors.borderSubtle }]}>
            <View style={styles.setupFooterInfo}>
              <Text style={[styles.footerCount, { color: colors.textSecondary }]}>
                {enabledPromptCount} selected
              </Text>
            </View>
            <Button title="Continue" onPress={handlePromptsContinue} style={{ flex: 1 }} />
          </View>
        </Animated.View>
      </View>
    );
  }

  // Step 3: Finish
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.finishContainer}>
        <View style={styles.finishContent}>
          <View style={[styles.finishIconCircle, { backgroundColor: colors.accentSubtle }]}>
            <Check size={48} color={colors.accent} strokeWidth={1.5} />
          </View>
          <Text style={[styles.finishTitle, { color: colors.text, fontFamily: fonts.heading }]}>
            You're All Set
          </Text>
          <Text
            style={[
              styles.finishDescription,
              { color: colors.textSecondary, fontFamily: fonts.body },
            ]}
          >
            Your journal is ready. Start capturing your thoughts and watch your patterns unfold.
          </Text>

          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
            <View style={styles.summaryRow}>
              <Layers size={18} color={colors.accent} strokeWidth={1.5} />
              <Text style={[styles.summaryText, { color: colors.text }]}>
                {enabledDimensionCount} dimension{enabledDimensionCount !== 1 ? 's' : ''} active
              </Text>
            </View>
            <View
              style={[styles.summaryDivider, { backgroundColor: colors.borderSubtle }]}
            />
            <View style={styles.summaryRow}>
              <MessageSquare size={18} color={colors.accent} strokeWidth={1.5} />
              <Text style={[styles.summaryText, { color: colors.text }]}>
                {enabledPromptCount} prompt{enabledPromptCount !== 1 ? 's' : ''} enabled
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.finishFooter}>
          <Button title="Start Journaling" onPress={handleFinish} fullWidth />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // --- Slide styles ---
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
  // --- Setup step styles (Dimensions & Prompts) ---
  setupContainer: {
    flex: 1,
  },
  setupScrollContent: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing[16],
    paddingBottom: spacing[6],
  },
  stepHeader: {
    marginBottom: spacing[8],
  },
  stepIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[5],
  },
  stepTitle: {
    fontSize: fontSizes['2xl'],
    marginBottom: spacing[2],
    letterSpacing: -0.3,
  },
  stepDescription: {
    fontSize: fontSizes.base,
    lineHeight: 24,
    maxWidth: 320,
  },
  setupList: {
    borderRadius: layout.borderRadius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  setupItem: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[1],
  },
  gateHint: {
    fontSize: fontSizes.sm,
    marginTop: spacing[3],
    textAlign: 'center',
  },
  setupFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing[4],
    paddingBottom: spacing[12],
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing[4],
  },
  setupFooterInfo: {
    minWidth: 80,
  },
  footerCount: {
    fontSize: fontSizes.sm,
  },
  // --- Add prompt ---
  addPromptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: layout.borderRadius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderStyle: 'dashed',
    gap: spacing[2],
  },
  addPromptLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '500',
  },
  addPromptBox: {
    marginTop: spacing[4],
    padding: spacing[4],
    borderRadius: layout.borderRadius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing[3],
  },
  addPromptActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing[3],
  },
  addPromptCancel: {
    padding: spacing[2],
  },
  addPromptCancelText: {
    fontSize: fontSizes.sm,
  },
  // --- Finish step ---
  finishContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  finishContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
  },
  finishIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[8],
  },
  finishTitle: {
    fontSize: fontSizes['2xl'],
    marginBottom: spacing[3],
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  finishDescription: {
    fontSize: fontSizes.base,
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 300,
    marginBottom: spacing[8],
  },
  summaryCard: {
    borderRadius: layout.borderRadius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[5],
    width: '100%',
    maxWidth: 280,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingVertical: spacing[1],
  },
  summaryDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing[3],
  },
  summaryText: {
    fontSize: fontSizes.base,
    fontWeight: '500',
  },
  finishFooter: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing[12],
  },
});
