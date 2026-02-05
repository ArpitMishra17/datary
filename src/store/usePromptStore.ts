import { create } from 'zustand';
import { LocalPrompt } from '../types';
import {
  getPrompts,
  getEnabledPrompts,
  insertPrompt,
  updatePrompt,
} from '../services/sqlite';
import { defaultPrompts } from '../constants';

interface PromptStore {
  prompts: LocalPrompt[];
  enabledPrompts: LocalPrompt[];
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;

  initialize: () => Promise<void>;
  loadPrompts: () => Promise<void>;
  togglePrompt: (id: string, enabled: boolean) => Promise<void>;
  updatePromptOrder: (id: string, newOrder: number) => Promise<void>;
  updatePromptDetails: (
    id: string,
    updates: Partial<Pick<LocalPrompt, 'question' | 'placeholder'>>
  ) => Promise<void>;
  addPrompt: (question: string, placeholder?: string) => Promise<LocalPrompt>;
}

export const usePromptStore = create<PromptStore>((set, get) => ({
  prompts: [],
  enabledPrompts: [],
  isLoading: false,
  error: null,
  isInitialized: false,

  initialize: async () => {
    if (get().isInitialized) return;

    set({ isLoading: true });

    try {
      // Check if prompts exist
      const existing = await getPrompts();

      if (existing.length === 0) {
        // Insert default prompts
        for (const prompt of defaultPrompts) {
          await insertPrompt({
            userId: null,
            ...prompt,
          });
        }
      }

      // Load prompts
      const prompts = await getPrompts();
      const enabledPrompts = prompts.filter((p) => p.enabled);

      set({
        prompts,
        enabledPrompts,
        isLoading: false,
        isInitialized: true,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to initialize prompts',
        isLoading: false,
      });
    }
  },

  loadPrompts: async () => {
    set({ isLoading: true, error: null });

    try {
      const prompts = await getPrompts();
      const enabledPrompts = prompts.filter((p) => p.enabled);

      set({ prompts, enabledPrompts, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load prompts',
        isLoading: false,
      });
    }
  },

  togglePrompt: async (id, enabled) => {
    try {
      await updatePrompt(id, { enabled });

      set((state) => {
        const prompts = state.prompts.map((p) =>
          p.id === id ? { ...p, enabled } : p
        );
        return {
          prompts,
          enabledPrompts: prompts.filter((p) => p.enabled),
        };
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to toggle prompt',
      });
    }
  },

  updatePromptOrder: async (id, newOrder) => {
    try {
      await updatePrompt(id, { order: newOrder });

      set((state) => {
        const prompts = state.prompts
          .map((p) => (p.id === id ? { ...p, order: newOrder } : p))
          .sort((a, b) => a.order - b.order);
        return {
          prompts,
          enabledPrompts: prompts.filter((p) => p.enabled),
        };
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update prompt order',
      });
    }
  },

  updatePromptDetails: async (id, updates) => {
    try {
      await updatePrompt(id, updates);

      set((state) => ({
        prompts: state.prompts.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
        enabledPrompts: state.enabledPrompts.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update prompt',
      });
    }
  },

  addPrompt: async (question, placeholder = '') => {
    set({ isLoading: true });

    try {
      const maxOrder = Math.max(...get().prompts.map((p) => p.order), -1);

      const prompt = await insertPrompt({
        userId: null,
        question,
        placeholder,
        enabled: true,
        order: maxOrder + 1,
      });

      set((state) => ({
        prompts: [...state.prompts, prompt],
        enabledPrompts: [...state.enabledPrompts, prompt],
        isLoading: false,
      }));

      return prompt;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to add prompt',
        isLoading: false,
      });
      throw error;
    }
  },
}));
