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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
} from 'react-native-reanimated';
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
import { truncateText } from '../../shared/utils';
import { fonts, fontSizes, spacing, layout, shadows, getMoodColor, animations } from '../../constants/theme';

type NavigationProp = NativeStackNavigationProp<JournalStackParamList>;

export function JournalListScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const insets = useSafeAreaInsets();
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

  const renderEntry = ({ item, index }: { item: LocalEntry; index: number }) => (
    <Animated.View entering={FadeIn.delay(index * 80).duration(400)}>
      <EntryCard entry={item} onPress={() => handleEntryPress(item)} />
    </Animated.View>
  );

  const renderEmpty = () => (
    <EmptyState
      icon={<BookOpen size={44} color={colors.textMuted} strokeWidth={1.5} />}
      title="Your story begins here"
      description="A quiet space for your thoughts, reflections, and personal growth."
      actionLabel="Write First Entry"
      onAction={handleNewEntry}
    />
  );

  const renderLoading = () => (
    <View style={[styles.loadingContainer, { paddingTop: insets.top + 80 }]}>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );

  const renderHeader = () => (
    <View style={[styles.customHeader, { paddingTop: insets.top + spacing[4] }]}>
      <Text style={[styles.dateText, { color: colors.textMuted, fontFamily: fonts.body }]}>
        {format(new Date(), 'EEEE, MMM d, yyyy')}
      </Text>
      <Text style={[styles.headerTitle, { color: colors.text, fontFamily: fonts.heading }]}>
        Journal
      </Text>
    </View>
  );

  return (
    <ScreenContainer scrollable={false} padding={false} safeArea={false} headerGradient>
      {isLoading && entries.length === 0 ? (
        renderLoading()
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={renderEntry}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={[
            styles.listContent,
            entries.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmpty}
          refreshing={isLoading}
          onRefresh={handleRefresh}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
      {entries.length > 0 && (
        <Animated.View
          entering={FadeIn.springify().damping(14)}
          style={[styles.fab, shadows.warm, { shadowColor: colors.accent }]}
        >
          <TouchableOpacity onPress={handleNewEntry} activeOpacity={0.85} style={[styles.fabTouchable, { backgroundColor: colors.accent }]}>
            <Plus color="#FFFFFF" size={18} strokeWidth={2.5} />
            <Text style={styles.fabText}>Write</Text>
          </TouchableOpacity>
        </Animated.View>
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
  const previewText = entry.content ? truncateText(entry.content.trim(), 120) : 'No content';
  const moodColor = entry.mood ? getMoodColor(entry.mood, colors) : colors.border;
  const entryDate = new Date(entry.date);

  return (
    <Card onPress={onPress} style={styles.entryCard}>
      <View style={styles.entryRow}>
        <View style={styles.dateColumn}>
          <Text style={[styles.dayNumber, { color: colors.text, fontFamily: fonts.heading }]}>
            {format(entryDate, 'd')}
          </Text>
          <Text style={[styles.monthAbbrev, { color: colors.textMuted, fontFamily: fonts.mono }]}>
            {format(entryDate, 'MMM')}
          </Text>
        </View>
        <View style={[styles.verticalDivider, { backgroundColor: colors.borderSubtle }]} />
        <View style={styles.entryContent}>
          <Text
            style={[styles.entryPreview, { color: colors.textSecondary }]}
            numberOfLines={3}
          >
            {previewText}
          </Text>
          <View style={styles.entryMeta}>
            <View style={[styles.moodDotSmall, { backgroundColor: moodColor }]} />
            <Text style={[styles.entryTime, { color: colors.textMuted, fontFamily: fonts.mono }]}>
              {format(new Date(entry.createdAt), 'h:mm a')}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  customHeader: {
    marginBottom: spacing[6],
  },
  dateText: {
    fontSize: fontSizes.sm,
    marginBottom: spacing[1],
  },
  headerTitle: {
    fontSize: fontSizes['3xl'],
    letterSpacing: -0.5,
  },
  listContent: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 120,
  },
  emptyListContent: {
    flex: 1,
  },
  loadingContainer: {
    paddingHorizontal: layout.screenPadding,
  },
  separator: {
    height: spacing[4],
  },
  entryCard: {
    paddingVertical: layout.cardPadding,
    paddingHorizontal: layout.cardPadding,
    overflow: 'hidden',
  },
  entryRow: {
    flexDirection: 'row',
  },
  dateColumn: {
    alignItems: 'center',
    width: 44,
  },
  dayNumber: {
    fontSize: fontSizes['2xl'],
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  monthAbbrev: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 0.5,
    marginTop: 2,
  },
  verticalDivider: {
    width: 1,
    marginHorizontal: spacing[4],
    borderRadius: 0.5,
  },
  entryContent: {
    flex: 1,
  },
  entryPreview: {
    fontSize: fontSizes.base,
    lineHeight: 22,
    marginBottom: spacing[3],
    letterSpacing: 0.1,
  },
  entryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodDotSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing[2],
  },
  entryTime: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 0.5,
  },
  fab: {
    position: 'absolute',
    right: layout.screenPadding,
    bottom: 100,
    borderRadius: layout.borderRadius.full,
    overflow: 'hidden',
  },
  fabTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[5],
    borderRadius: layout.borderRadius.full,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: fontSizes.sm,
    fontWeight: '600',
    marginLeft: spacing[2],
    letterSpacing: 0.2,
  },
});
