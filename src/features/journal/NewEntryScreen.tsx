import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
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
import { ScreenContainer, Button, TextArea } from '../../shared/components';
import { fontSizes, spacing, layout } from '../../constants/theme';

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

  const { createEntry, isLoading } = useEntryStore();
  const { enabledPrompts, initialize: initPrompts } = usePromptStore();

  const [content, setContent] = useState('');
  const [promptAnswers, setPromptAnswers] = useState<PromptAnswer[]>([]);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  const date = route.params?.date || format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    initPrompts();
  }, [initPrompts]);

  useEffect(() => {
    // Initialize prompt answers when prompts load
    if (enabledPrompts.length > 0 && promptAnswers.length === 0) {
      setPromptAnswers(
        enabledPrompts.map((p) => ({ promptId: p.id, answer: '' }))
      );
    }
  }, [enabledPrompts, promptAnswers.length]);

  // Set up header buttons
  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
          <X color={colors.text} size={24} />
        </TouchableOpacity>
      ),
      headerRight: () => (
        <TouchableOpacity
          onPress={handleSave}
          style={styles.headerButton}
          disabled={isLoading}
        >
          <Check color={colors.accent} size={24} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, colors, content, promptAnswers, selectedMood, isLoading]);

  const handleCancel = () => {
    const hasContent =
      content.trim() || promptAnswers.some((pa) => pa.answer.trim());

    if (hasContent) {
      Alert.alert(
        'Discard Entry?',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  const handleSave = async () => {
    const hasContent =
      content.trim() || promptAnswers.some((pa) => pa.answer.trim());

    if (!hasContent) {
      Alert.alert('Empty Entry', 'Please write something before saving.');
      return;
    }

    try {
      haptics.success();
      await createEntry(date, content, selectedMood, promptAnswers);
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
    <ScreenContainer scrollable keyboardAvoiding>
      <View style={styles.dateContainer}>
        <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>
          {format(new Date(date), 'EEEE, MMMM d, yyyy')}
        </Text>
      </View>

      {/* Mood Selector */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.text }]}>
          How are you feeling?
        </Text>
        <View style={styles.moodContainer}>
          {[1, 2, 3, 4, 5].map((mood) => (
            <TouchableOpacity
              key={mood}
              style={[
                styles.moodButton,
                {
                  backgroundColor:
                    selectedMood === mood ? colors.accentSubtle : colors.surface,
                  borderColor:
                    selectedMood === mood ? colors.accent : colors.border,
                },
              ]}
              onPress={() => handleMoodSelect(mood)}
              activeOpacity={0.7}
            >
              <Text style={styles.moodEmoji}>{getMoodEmoji(mood)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Prompts */}
      {enabledPrompts.map((prompt, index) => {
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

      {/* Free-form Content */}
      <View style={styles.section}>
        <TextArea
          label="Anything else on your mind?"
          placeholder="Write freely about your day, thoughts, or feelings..."
          value={content}
          onChangeText={setContent}
          minHeight={150}
        />
      </View>

      {/* Save Button */}
      <View style={styles.saveButtonContainer}>
        <Button
          title="Save Entry"
          onPress={handleSave}
          loading={isLoading}
          fullWidth
        />
      </View>
    </ScreenContainer>
  );
}

function getMoodEmoji(mood: number): string {
  const emojis = ['', '😔', '😐', '🙂', '😊', '😄'];
  return emojis[mood] || '🙂';
}

const styles = StyleSheet.create({
  headerButton: {
    padding: spacing[2],
  },
  dateContainer: {
    marginBottom: spacing[4],
  },
  dateLabel: {
    fontSize: fontSizes.base,
    fontWeight: '500',
  },
  section: {
    marginBottom: spacing[4],
  },
  sectionLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '500',
    marginBottom: spacing[3],
  },
  moodContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodButton: {
    width: 56,
    height: 56,
    borderRadius: layout.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  moodEmoji: {
    fontSize: 28,
  },
  saveButtonContainer: {
    marginTop: spacing[4],
    paddingBottom: spacing[8],
  },
});
