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
import { LinearGradient } from 'expo-linear-gradient';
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
    <Animated.View entering={FadeIn.delay(index * 60).duration(350)}>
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
      <Text style={[styles.dateText, { color: colors.textMuted, fontFamily: fonts.mono }]}>
        {format(new Date(), 'MMM dd, yyyy').toUpperCase()}
      </Text>
      <Text style={[styles.headerTitle, { color: colors.text }]}>Journal</Text>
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
          entering={FadeIn.springify().damping(12)}
          style={[styles.fab, shadows.glow, { shadowColor: colors.accentGradientStart }]}
        >
          <TouchableOpacity onPress={handleNewEntry} activeOpacity={0.85} style={styles.fabTouchable}>
            <LinearGradient
              colors={[colors.accentGradientStart, colors.accentGradientEnd]}
              style={styles.fabGradient}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
            >
              <Plus color="#FFFFFF" size={20} strokeWidth={2.5} />
              <Text style={styles.fabText}>New Entry</Text>
            </LinearGradient>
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

  return (
    <Card onPress={onPress} style={styles.entryCard}>
      <View style={styles.entryRow}>
        <View style={[styles.moodBar, { backgroundColor: moodColor }]} />
        <View style={styles.entryContent}>
          <View style={styles.entryHeader}>
            <Text style={[styles.entryDate, { color: colors.text, fontFamily: fonts.mono }]}>
              {format(new Date(entry.date), 'MMM dd').toUpperCase()}
            </Text>
          </View>
          <Text
            style={[styles.entryPreview, { color: colors.textSecondary }]}
            numberOfLines={3}
          >
            {previewText}
          </Text>
          <Text style={[styles.entryTime, { color: colors.textMuted, fontFamily: fonts.mono }]}>
            {format(new Date(entry.createdAt), 'h:mm a')}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  customHeader: {
    paddingHorizontal: layout.screenPadding,
    marginBottom: spacing[6],
  },
  dateText: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: spacing[1],
  },
  headerTitle: {
    fontSize: fontSizes['3xl'],
    fontWeight: '600',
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
    height: spacing[3],
  },
  entryCard: {
    paddingLeft: 0,
    paddingRight: layout.cardPadding,
    paddingVertical: layout.cardPadding,
    overflow: 'hidden',
  },
  entryRow: {
    flexDirection: 'row',
  },
  moodBar: {
    width: 4,
    borderRadius: 2,
    marginRight: spacing[4],
  },
  entryContent: {
    flex: 1,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  entryDate: {
    fontSize: fontSizes.xs,
    fontWeight: '500',
    letterSpacing: 1,
  },
  entryPreview: {
    fontSize: fontSizes.base,
    lineHeight: 22,
    marginBottom: spacing[3],
    letterSpacing: 0.1,
  },
  entryTime: {
    fontSize: fontSizes['2xs'],
    letterSpacing: 0.5,
    alignSelf: 'flex-end',
  },
  fab: {
    position: 'absolute',
    right: layout.screenPadding,
    bottom: 100,
    borderRadius: layout.borderRadius.full,
    overflow: 'hidden',
  },
  fabTouchable: {
    borderRadius: layout.borderRadius.full,
    overflow: 'hidden',
  },
  fabGradient: {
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
