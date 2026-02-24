import React, { useEffect } from 'react';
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
  ScoreIndicator,
} from '../../shared/components';
import { fonts, fontSizes, spacing, layout, getMoodColor } from '../../constants/theme';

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
    return () => { clearCurrentEntry(); };
  }, [entryId, loadEntry, clearCurrentEntry, initPrompts, initDimensions]);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={handleEdit} style={styles.headerButton}>
            <Edit3 color={colors.textSecondary} size={18} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
            <Trash2 color={colors.error} size={18} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, colors, currentEntry]);

  const handleEdit = () => {
    haptics.light();
    if (currentEntry) {
      navigation.navigate('NewEntry', { mode: 'edit', entryId: currentEntry.id, date: currentEntry.date });
    }
  };

  const handleDelete = () => {
    haptics.warning();
    Alert.alert('Delete Entry?', 'This action cannot be undone.', [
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
    ]);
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

  const entryDate = new Date(currentEntry.date);
  const moodColor = currentEntry.mood ? getMoodColor(currentEntry.mood, colors) : colors.border;

  return (
    <ScreenContainer scrollable>
      <View style={styles.dateContainer}>
        <Text style={[styles.dayNumber, { color: colors.text, fontFamily: fonts.heading }]}>
          {format(entryDate, 'd')}
        </Text>
        <Text style={[styles.dayOfWeek, { color: colors.textSecondary, fontFamily: fonts.body }]}>
          {format(entryDate, 'EEEE')}
        </Text>
        <Text style={[styles.monthYear, { color: colors.textMuted, fontFamily: fonts.mono }]}>
          {format(entryDate, 'MMMM yyyy')}
        </Text>
      </View>

      <View style={[styles.moodLine, { backgroundColor: moodColor }]} />

      {currentEntry.promptAnswers.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontFamily: fonts.body }]}>
            Reflections
          </Text>
          {currentEntry.promptAnswers.map((answer) => (
            <Card key={answer.id} style={styles.answerCard}>
              <Text style={[styles.promptQuestion, { color: colors.textMuted, fontFamily: fonts.headingRegular, fontStyle: 'italic' }]}>
                {getPromptQuestion(answer.promptId)}
              </Text>
              <Text style={[styles.answerText, { color: colors.text }]}>
                {answer.answer}
              </Text>
            </Card>
          ))}
        </View>
      )}

      {currentEntry.content && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontFamily: fonts.body }]}>
            Journal entry
          </Text>
          <Card>
            <Text style={[styles.contentText, { color: colors.text }]}>
              {currentEntry.content}
            </Text>
          </Card>
        </View>
      )}

      {currentEntry.scores.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontFamily: fonts.body }]}>
            Insights
          </Text>
          <View style={styles.scoresGrid}>
            {currentEntry.scores.map((score) => (
              <Card key={score.id} variant="outlined" style={styles.scoreCard}>
                <ScoreIndicator score={score.score} size="sm" />
                <Text style={[styles.scoreDimensionName, { color: colors.text }]}>
                  {getDimensionName(score.dimensionId)}
                </Text>
                {score.reasoning && (
                  <Text style={[styles.scoreReasoning, { color: colors.textSecondary }]} numberOfLines={3}>
                    {score.reasoning}
                  </Text>
                )}
              </Card>
            ))}
          </View>
        </View>
      )}

      <View style={[styles.metadata, { borderTopColor: colors.borderSubtle }]}>
        <Text style={[styles.metadataText, { color: colors.textMuted, fontFamily: fonts.mono }]}>
          {format(new Date(currentEntry.createdAt), 'MMM d, yyyy \u00B7 h:mm a')}
        </Text>
        {currentEntry.syncStatus === 'synced' && (
          <Text style={[styles.metadataText, { color: colors.textMuted, fontFamily: fonts.mono }]}>
            Synced
          </Text>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: spacing[2],
    marginLeft: spacing[3],
  },
  dateContainer: {
    marginBottom: spacing[4],
  },
  dayNumber: {
    fontSize: fontSizes['4xl'],
    letterSpacing: -1,
    lineHeight: 52,
  },
  dayOfWeek: {
    fontSize: fontSizes.base,
    marginTop: spacing[0.5],
  },
  monthYear: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 1,
    marginTop: spacing[0.5],
  },
  moodLine: {
    height: 3,
    borderRadius: 1.5,
    marginBottom: spacing[8],
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    marginBottom: spacing[3],
  },
  answerCard: {
    marginBottom: spacing[3],
  },
  promptQuestion: {
    fontSize: fontSizes.sm,
    marginBottom: spacing[2],
    letterSpacing: 0.1,
  },
  answerText: {
    fontSize: fontSizes.base,
    lineHeight: 26,
    letterSpacing: 0.1,
  },
  contentText: {
    fontSize: fontSizes.lg,
    lineHeight: 30,
    letterSpacing: 0.1,
  },
  scoresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing[1.5],
  },
  scoreCard: {
    width: '48%',
    marginHorizontal: '1%',
    marginBottom: spacing[3],
    alignItems: 'center',
    paddingVertical: spacing[5],
  },
  scoreDimensionName: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    marginTop: spacing[2],
    textAlign: 'center',
    letterSpacing: -0.1,
  },
  scoreReasoning: {
    fontSize: fontSizes.xs,
    marginTop: spacing[1],
    textAlign: 'center',
    lineHeight: 16,
  },
  metadata: {
    marginTop: spacing[4],
    paddingTop: spacing[5],
    borderTopWidth: 1,
  },
  metadataText: {
    fontSize: fontSizes['2xs'],
    marginBottom: spacing[1],
    letterSpacing: 0.5,
  },
});
