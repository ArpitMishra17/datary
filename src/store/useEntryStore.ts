import { create } from 'zustand';
import {
  LocalEntry,
  LocalPromptAnswer,
  LocalScore,
  EntryWithDetails,
} from '../types';
import {
  getEntries,
  getEntryWithDetails,
  insertEntry,
  updateEntry,
  deleteEntry,
  insertPromptAnswer,
  updatePromptAnswer,
  getPromptAnswersByEntryId,
  getScoresByEntryId,
  getEntriesByDateRange,
} from '../services/sqlite';
import { scoringQueue } from '../services/groq';
import { format } from 'date-fns';

interface EntryStore {
  entries: LocalEntry[];
  currentEntry: EntryWithDetails | null;
  isLoading: boolean;
  error: string | null;

  loadEntries: (limit?: number, offset?: number) => Promise<void>;
  loadEntry: (id: string) => Promise<void>;
  loadEntriesByDateRange: (startDate: string, endDate: string) => Promise<LocalEntry[]>;
  createEntry: (
    date: string,
    content: string,
    mood: number | null,
    promptAnswers: { promptId: string; answer: string }[]
  ) => Promise<LocalEntry>;
  editEntry: (
    id: string,
    content: string,
    mood: number | null,
    promptAnswers: { promptId: string; answer: string }[]
  ) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  clearCurrentEntry: () => void;
  refreshScores: (entryId: string) => Promise<void>;
}

export const useEntryStore = create<EntryStore>((set, get) => ({
  entries: [],
  currentEntry: null,
  isLoading: false,
  error: null,

  loadEntries: async (limit, offset) => {
    set({ isLoading: true, error: null });

    try {
      const entries = await getEntries(limit, offset);
      set({ entries, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load entries',
        isLoading: false,
      });
    }
  },

  loadEntry: async (id) => {
    set({ isLoading: true, error: null });

    try {
      const entry = await getEntryWithDetails(id);
      set({ currentEntry: entry, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load entry',
        isLoading: false,
      });
    }
  },

  loadEntriesByDateRange: async (startDate, endDate) => {
    try {
      return await getEntriesByDateRange(startDate, endDate);
    } catch (error) {
      console.error('Error loading entries by date range:', error);
      return [];
    }
  },

  createEntry: async (date, content, mood, promptAnswers) => {
    set({ isLoading: true, error: null });

    try {
      console.log('Creating entry...', { date, mood });
      // Create entry
      const entry = await insertEntry({
        userId: null, // Will be set when user authenticates
        date,
        content,
        mood,
      });
      console.log('Entry inserted:', entry.id);

      // Create prompt answers
      for (const pa of promptAnswers) {
        if (pa.answer.trim()) {
          console.log('Inserting prompt answer for:', pa.promptId);
          await insertPromptAnswer({
            entryId: entry.id,
            promptId: pa.promptId,
            answer: pa.answer,
          });
        }
      }

      // Add to entries list
      set((state) => ({
        entries: [entry, ...state.entries],
        isLoading: false,
      }));

      // Queue for AI scoring
      console.log('Enqueuing for scoring...');
      scoringQueue.enqueue(entry);

      return entry;
    } catch (error) {
      console.error('STORE CREATE ENTRY ERROR:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to create entry',
        isLoading: false,
      });
      throw error;
    }
  },

  editEntry: async (id, content, mood, promptAnswers) => {
    set({ isLoading: true, error: null });

    try {
      // Update entry
      await updateEntry(id, { content, mood });

      // Update prompt answers
      const existingAnswers = await getPromptAnswersByEntryId(id);

      for (const pa of promptAnswers) {
        const existing = existingAnswers.find((a) => a.promptId === pa.promptId);

        if (existing) {
          if (pa.answer.trim()) {
            await updatePromptAnswer(existing.id, pa.answer);
          }
        } else if (pa.answer.trim()) {
          await insertPromptAnswer({
            entryId: id,
            promptId: pa.promptId,
            answer: pa.answer,
          });
        }
      }

      // Reload entry
      const updatedEntry = await getEntryWithDetails(id);

      // Update entries list
      set((state) => ({
        entries: state.entries.map((e) =>
          e.id === id ? (updatedEntry ?? e) : e
        ),
        currentEntry: updatedEntry,
        isLoading: false,
      }));

      // Re-queue for AI scoring
      if (updatedEntry) {
        scoringQueue.enqueue(updatedEntry);
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update entry',
        isLoading: false,
      });
      throw error;
    }
  },

  removeEntry: async (id) => {
    set({ isLoading: true, error: null });

    try {
      await deleteEntry(id);

      set((state) => ({
        entries: state.entries.filter((e) => e.id !== id),
        currentEntry: state.currentEntry?.id === id ? null : state.currentEntry,
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete entry',
        isLoading: false,
      });
      throw error;
    }
  },

  clearCurrentEntry: () => {
    set({ currentEntry: null });
  },

  refreshScores: async (entryId) => {
    try {
      const scores = await getScoresByEntryId(entryId);

      set((state) => {
        if (state.currentEntry?.id === entryId) {
          return {
            currentEntry: {
              ...state.currentEntry,
              scores,
            },
          };
        }
        return {};
      });
    } catch (error) {
      console.error('Error refreshing scores:', error);
    }
  },
}));
