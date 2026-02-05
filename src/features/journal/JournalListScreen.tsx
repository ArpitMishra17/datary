import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Plus, BookOpen } from 'lucide-react-native';
import { format } from 'date-fns';

import { JournalStackParamList, LocalEntry } from '../../types';
import { useEntryStore } from '../../store/useEntryStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { useHaptics } from '../../shared/hooks/useHaptics';
import {
  ScreenContainer,
  Card,
  EmptyState,
  SkeletonCard,
} from '../../shared/components';
import { formatEntryDate, truncateText } from '../../shared/utils';
import { fontSizes, spacing, layout } from '../../constants/theme';

type NavigationProp = NativeStackNavigationProp<JournalStackParamList>;

export function JournalListScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const { entries, isLoading, loadEntries } = useEntryStore();

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleRefresh = useCallback(() => {
    loadEntries();
  }, [loadEntries]);

  const handleNewEntry = () => {
    haptics.light();
    navigation.navigate('NewEntry', {
      date: format(new Date(), 'yyyy-MM-dd'),
    });
  };

  const handleEntryPress = (entry: LocalEntry) => {
    haptics.light();
    navigation.navigate('EntryDetail', { entryId: entry.id });
  };

  const renderEntry = ({ item }: { item: LocalEntry }) => (
    <EntryCard entry={item} onPress={() => handleEntryPress(item)} />
  );

  const renderEmpty = () => (
    <EmptyState
      icon={<BookOpen size={48} color={colors.textMuted} strokeWidth={1.5} />}
      title="Start Your Journal"
      description="Capture your thoughts, track your progress, and gain insights into your life."
      actionLabel="Write First Entry"
      onAction={handleNewEntry}
    />
  );

  const renderLoading = () => (
    <View style={styles.loadingContainer}>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );

  return (
    <ScreenContainer scrollable={false} padding={false} safeArea={false}>
      {isLoading && entries.length === 0 ? (
        renderLoading()
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={renderEntry}
          contentContainerStyle={[
            styles.listContent,
            entries.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmpty}
          refreshing={isLoading}
          onRefresh={handleRefresh}
        />
      )}
      {entries.length > 0 && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.accent }]}
          onPress={handleNewEntry}
          activeOpacity={0.8}
        >
          <Plus color="#FFFFFF" size={24} strokeWidth={2.5} />
        </TouchableOpacity>
      )}
    </ScreenContainer>
  );
}

interface EntryCardProps {
  entry: LocalEntry;
  onPress: () => void;
}

function EntryCard({ entry, onPress }: EntryCardProps) {
  const { colors } = useTheme();

  const previewText = entry.content
    ? truncateText(entry.content.trim(), 120)
    : 'No content';

  return (
    <Card onPress={onPress} style={styles.entryCard}>
      <View style={styles.entryHeader}>
        <Text style={[styles.entryDate, { color: colors.text }]}>
          {formatEntryDate(entry.date)}
        </Text>
        {entry.mood && (
          <View
            style={[
              styles.moodBadge,
              { backgroundColor: colors.accentSubtle },
            ]}
          >
            <Text style={[styles.moodText, { color: colors.accent }]}>
              {getMoodEmoji(entry.mood)}
            </Text>
          </View>
        )}
      </View>
      <Text
        style={[styles.entryPreview, { color: colors.textSecondary }]}
        numberOfLines={3}
      >
        {previewText}
      </Text>
      <Text style={[styles.entryTime, { color: colors.textMuted }]}>
        {format(new Date(entry.createdAt), 'h:mm a')}
      </Text>
    </Card>
  );
}

function getMoodEmoji(mood: number): string {
  const emojis = ['', '😔', '😐', '🙂', '😊', '😄'];
  return emojis[mood] || '🙂';
}

const styles = StyleSheet.create({
  listContent: {
    padding: layout.screenPadding,
    paddingBottom: 100,
  },
  emptyListContent: {
    flex: 1,
  },
  loadingContainer: {
    padding: layout.screenPadding,
  },
  entryCard: {
    marginBottom: spacing[4],
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  entryDate: {
    fontSize: fontSizes.lg,
    fontWeight: '600',
  },
  moodBadge: {
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: layout.borderRadius.sm,
  },
  moodText: {
    fontSize: fontSizes.base,
  },
  entryPreview: {
    fontSize: fontSizes.base,
    lineHeight: 24,
    marginBottom: spacing[2],
  },
  entryTime: {
    fontSize: fontSizes.xs,
  },
  fab: {
    position: 'absolute',
    right: layout.screenPadding,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
});
