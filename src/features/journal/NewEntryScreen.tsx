import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { X, Check } from 'lucide-react-native';
import { format } from 'date-fns';

import { JournalStackParamList, LocalPrompt } from '../../types';
import { useEntryStore } from '../../store/useEntryStore';
import { usePromptStore } from '../../store/usePromptStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import { ScreenContainer, TextArea } from '../../shared/components';
import { fonts, fontSizes, spacing, layout, getMoodColor, getMoodLabel, animations } from '../../constants/theme';

type NavigationProp = NativeStackNavigationProp<JournalStackParamList, 'NewEntry'>;
type RouteProps = RouteProp<JournalStackParamList, 'NewEntry'>;

interface PromptAnswer {
  promptId: string;
  answer: string;
}

export function NewEntryScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { colors } = useTheme();
  const haptics = useHaptics();

  const { createEntry, editEntry, loadEntry, currentEntry, isLoading } = useEntryStore();
  const { enabledPrompts, initialize: initPrompts } = usePromptStore();

  const [content, setContent] = useState('');
  const [promptAnswers, setPromptAnswers] = useState<PromptAnswer[]>([]);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [editLoaded, setEditLoaded] = useState(false);

  const mode = route.params?.mode || 'create';
  const entryId = route.params?.entryId;
  const date = route.params?.date || format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    initPrompts();
  }, [initPrompts]);

  // Load existing entry data when editing
  useEffect(() => {
    if (mode === 'edit' && entryId) {
      loadEntry(entryId).then(() => setEditLoaded(true));
    }
  }, [mode, entryId, loadEntry]);

  // Prefill fields from loaded entry in edit mode
  useEffect(() => {
    if (mode === 'edit' && editLoaded && currentEntry) {
      setContent(currentEntry.content || '');
      setSelectedMood(currentEntry.mood);
      if (currentEntry.promptAnswers.length > 0) {
        setPromptAnswers(
          currentEntry.promptAnswers.map((pa) => ({ promptId: pa.promptId, answer: pa.answer }))
        );
      }
    }
  }, [mode, editLoaded, currentEntry]);

  // Set header title based on mode
  useEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Edit Entry' : 'New Entry',
    });
  }, [navigation, mode]);

  // Initialize empty prompt answers for create mode (or if edit entry has no answers for new prompts)
  useEffect(() => {
    if (enabledPrompts.length > 0 && promptAnswers.length === 0 && (mode === 'create' || !editLoaded)) {
      setPromptAnswers(
        enabledPrompts.map((p) => ({ promptId: p.id, answer: '' }))
      );
    }
  }, [enabledPrompts, promptAnswers.length, mode, editLoaded]);

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
          <X color={colors.textSecondary} size={22} />
        </TouchableOpacity>
      ),
      headerRight: () => (
        <TouchableOpacity
          onPress={handleSave}
          style={styles.headerButton}
          disabled={isLoading}
        >
          <Check color={colors.accent} size={22} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, colors, content, promptAnswers, selectedMood, isLoading]);

  const handleCancel = () => {
    const hasContent = content.trim() || promptAnswers.some((pa) => pa.answer.trim());
    if (hasContent) {
      Alert.alert(
        'Discard Entry?',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  const handleSave = async () => {
    const hasContent = content.trim() || promptAnswers.some((pa) => pa.answer.trim());
    if (!hasContent) {
      Alert.alert('Empty Entry', 'Please write something before saving.');
      return;
    }
    try {
      haptics.success();
      if (mode === 'edit' && entryId) {
        await editEntry(entryId, content, selectedMood, promptAnswers);
      } else {
        await createEntry(date, content, selectedMood, promptAnswers);
      }
      navigation.goBack();
    } catch (error) {
      haptics.error();
      Alert.alert('Error', 'Failed to save entry. Please try again.');
    }
  };

  const handlePromptAnswerChange = (promptId: string, answer: string) => {
    setPromptAnswers((prev) =>
      prev.map((pa) => (pa.promptId === promptId ? { ...pa, answer } : pa))
    );
  };

  const handleMoodSelect = (mood: number) => {
    haptics.selection();
    setSelectedMood(selectedMood === mood ? null : mood);
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding headerGradient={false}>
      <View style={styles.dateContainer}>
        <Text style={[styles.dateLabel, { color: colors.text, fontFamily: fonts.heading }]}>
          {format(new Date(date), 'EEEE, MMMM d')}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: fonts.body }]}>
          How are you feeling?
        </Text>
        <View style={styles.moodDotsRow}>
          {[1, 2, 3, 4, 5].map((mood) => {
            const isSelected = selectedMood === mood;
            return (
              <TouchableOpacity
                key={mood}
                style={styles.moodDotTouchable}
                onPress={() => handleMoodSelect(mood)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.moodDot,
                    {
                      backgroundColor: getMoodColor(mood, colors),
                      width: isSelected ? 40 : 24,
                      height: isSelected ? 40 : 24,
                      borderRadius: isSelected ? 20 : 12,
                      borderWidth: isSelected ? 3 : 0,
                      borderColor: '#FFFFFF',
                    },
                  ]}
                />
                {isSelected && (
                  <Text style={[styles.moodLabel, { color: colors.text, fontFamily: fonts.body }]}>
                    {getMoodLabel(mood)}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={[styles.divider, { borderColor: colors.borderSubtle }]} />

      {enabledPrompts.map((prompt) => {
        const answer = promptAnswers.find((pa) => pa.promptId === prompt.id);
        return (
          <View key={prompt.id} style={styles.section}>
            <TextArea
              label={prompt.question}
              placeholder={prompt.placeholder || 'Write your thoughts...'}
              value={answer?.answer || ''}
              onChangeText={(text) => handlePromptAnswerChange(prompt.id, text)}
              minHeight={100}
            />
          </View>
        );
      })}

      <View style={styles.section}>
        <TextArea
          label="Anything else on your mind?"
          placeholder="Write freely..."
          value={content}
          onChangeText={setContent}
          minHeight={140}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    padding: spacing[2],
  },
  dateContainer: {
    marginBottom: spacing[6],
  },
  dateLabel: {
    fontSize: fontSizes['2xl'],
    letterSpacing: -0.3,
  },
  section: {
    marginBottom: spacing[2],
  },
  sectionLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '500',
    marginBottom: spacing[4],
  },
  moodDotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[1],
    marginBottom: spacing[4],
  },
  moodDotTouchable: {
    alignItems: 'center',
    minWidth: 50,
  },
  moodDot: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  moodLabel: {
    fontSize: fontSizes['2xs'],
    marginTop: spacing[1],
    fontWeight: '500',
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginVertical: spacing[6],
  },
});
