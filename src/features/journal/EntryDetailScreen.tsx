import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Trash2, Edit3 } from 'lucide-react-native';
import { format } from 'date-fns';

import { JournalStackParamList } from '../../types';
import { useEntryStore } from '../../store/useEntryStore';
import { usePromptStore } from '../../store/usePromptStore';
import { useDimensionStore } from '../../store/useDimensionStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import {
  ScreenContainer,
  Card,
  LoadingSpinner,
  ScoreBar,
} from '../../shared/components';
import { formatFullDate } from '../../shared/utils';
import { fontSizes, spacing, layout } from '../../constants/theme';

type NavigationProp = NativeStackNavigationProp<JournalStackParamList, 'EntryDetail'>;
type RouteProps = RouteProp<JournalStackParamList, 'EntryDetail'>;

export function EntryDetailScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const { colors } = useTheme();
  const haptics = useHaptics();

  const { entryId } = route.params;
  const { currentEntry, isLoading, loadEntry, removeEntry, clearCurrentEntry } =
    useEntryStore();
  const { prompts, initialize: initPrompts } = usePromptStore();
  const { dimensions, initialize: initDimensions } = useDimensionStore();

  useEffect(() => {
    loadEntry(entryId);
    initPrompts();
    initDimensions();

    return () => {
      clearCurrentEntry();
    };
  }, [entryId, loadEntry, clearCurrentEntry, initPrompts, initDimensions]);

  // Set up header buttons
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            onPress={handleEdit}
            style={styles.headerButton}
          >
            <Edit3 color={colors.text} size={20} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.headerButton}
          >
            <Trash2 color={colors.error} size={20} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, colors, currentEntry]);

  const handleEdit = () => {
    haptics.light();
    if (currentEntry) {
      navigation.navigate('NewEntry', { date: currentEntry.date });
    }
  };

  const handleDelete = () => {
    haptics.warning();
    Alert.alert(
      'Delete Entry?',
      'This action cannot be undone. Are you sure you want to delete this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeEntry(entryId);
              haptics.success();
              navigation.goBack();
            } catch (error) {
              haptics.error();
              Alert.alert('Error', 'Failed to delete entry.');
            }
          },
        },
      ]
    );
  };

  if (isLoading || !currentEntry) {
    return (
      <ScreenContainer>
        <LoadingSpinner fullScreen message="Loading entry..." />
      </ScreenContainer>
    );
  }

  const getPromptQuestion = (promptId: string): string => {
    const prompt = prompts.find((p) => p.id === promptId);
    return prompt?.question || 'Question';
  };

  const getDimensionName = (dimensionId: string): string => {
    const dimension = dimensions.find((d) => d.id === dimensionId);
    return dimension?.name || 'Dimension';
  };

  return (
    <ScreenContainer scrollable>
      {/* Date Header */}
      <View style={styles.dateContainer}>
        <Text style={[styles.date, { color: colors.text }]}>
          {formatFullDate(currentEntry.date)}
        </Text>
        {currentEntry.mood && (
          <Text style={styles.moodEmoji}>{getMoodEmoji(currentEntry.mood)}</Text>
        )}
      </View>

      {/* Prompt Answers */}
      {currentEntry.promptAnswers.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Reflections
          </Text>
          {currentEntry.promptAnswers.map((answer) => (
            <Card key={answer.id} style={styles.answerCard}>
              <Text style={[styles.promptQuestion, { color: colors.textSecondary }]}>
                {getPromptQuestion(answer.promptId)}
              </Text>
              <Text style={[styles.answerText, { color: colors.text }]}>
                {answer.answer}
              </Text>
            </Card>
          ))}
        </View>
      )}

      {/* Free-form Content */}
      {currentEntry.content && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Journal Entry
          </Text>
          <Card>
            <Text style={[styles.contentText, { color: colors.text }]}>
              {currentEntry.content}
            </Text>
          </Card>
        </View>
      )}

      {/* AI Scores */}
      {currentEntry.scores.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            AI Analysis
          </Text>
          <Card>
            {currentEntry.scores.map((score, index) => (
              <View
                key={score.id}
                style={[
                  styles.scoreItem,
                  index < currentEntry.scores.length - 1 && styles.scoreItemBorder,
                  index < currentEntry.scores.length - 1 && {
                    borderBottomColor: colors.borderSubtle,
                  },
                ]}
              >
                <ScoreBar
                  score={score.score}
                  label={getDimensionName(score.dimensionId)}
                />
                {score.reasoning && (
                  <Text
                    style={[styles.scoreReasoning, { color: colors.textSecondary }]}
                  >
                    {score.reasoning}
                  </Text>
                )}
              </View>
            ))}
          </Card>
        </View>
      )}

      {/* Metadata */}
      <View style={styles.metadata}>
        <Text style={[styles.metadataText, { color: colors.textMuted }]}>
          Created {format(new Date(currentEntry.createdAt), 'MMM d, yyyy h:mm a')}
        </Text>
        {currentEntry.syncStatus === 'synced' && (
          <Text style={[styles.metadataText, { color: colors.textMuted }]}>
            Synced to cloud
          </Text>
        )}
      </View>
    </ScreenContainer>
  );
}

function getMoodEmoji(mood: number): string {
  const emojis = ['', '😔', '😐', '🙂', '😊', '😄'];
  return emojis[mood] || '🙂';
}

const styles = StyleSheet.create({
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: spacing[2],
    marginLeft: spacing[2],
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[6],
  },
  date: {
    fontSize: fontSizes.xl,
    fontWeight: '600',
  },
  moodEmoji: {
    fontSize: 32,
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing[3],
  },
  answerCard: {
    marginBottom: spacing[3],
  },
  promptQuestion: {
    fontSize: fontSizes.sm,
    fontWeight: '500',
    marginBottom: spacing[2],
  },
  answerText: {
    fontSize: fontSizes.base,
    lineHeight: 24,
  },
  contentText: {
    fontSize: fontSizes.base,
    lineHeight: 26,
  },
  scoreItem: {
    paddingVertical: spacing[3],
  },
  scoreItemBorder: {
    borderBottomWidth: 1,
  },
  scoreReasoning: {
    fontSize: fontSizes.sm,
    marginTop: spacing[2],
    lineHeight: 20,
  },
  metadata: {
    marginTop: spacing[4],
    paddingTop: spacing[4],
  },
  metadataText: {
    fontSize: fontSizes.xs,
    marginBottom: spacing[1],
  },
});
