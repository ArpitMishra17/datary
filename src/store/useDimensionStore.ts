import { create } from 'zustand';
import { LocalDimension } from '../types';
import {
  getDimensions,
  getEnabledDimensions,
  insertDimension,
  updateDimension,
} from '../services/sqlite';
import { defaultDimensions } from '../constants';

interface DimensionStore {
  dimensions: LocalDimension[];
  enabledDimensions: LocalDimension[];
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;

  initialize: () => Promise<void>;
  loadDimensions: () => Promise<void>;
  toggleDimension: (id: string, enabled: boolean) => Promise<void>;
  updateDimensionOrder: (id: string, newOrder: number) => Promise<void>;
  updateDimensionDetails: (
    id: string,
    updates: Partial<Pick<LocalDimension, 'name' | 'description' | 'interpretationRules'>>
  ) => Promise<void>;
  addDimension: (name: string, description: string, interpretationRules: string) => Promise<void>;
}

export const useDimensionStore = create<DimensionStore>((set, get) => ({
  dimensions: [],
  enabledDimensions: [],
  isLoading: false,
  error: null,
  isInitialized: false,

  initialize: async () => {
    if (get().isInitialized) return;

    set({ isLoading: true });

    try {
      // Check if dimensions exist
      const existing = await getDimensions();

      if (existing.length === 0) {
        // Insert default dimensions
        for (const dim of defaultDimensions) {
          await insertDimension({
            userId: null,
            ...dim,
          });
        }
      }

      // Load dimensions
      const dimensions = await getDimensions();
      const enabledDimensions = dimensions.filter((d) => d.enabled);

      set({
        dimensions,
        enabledDimensions,
        isLoading: false,
        isInitialized: true,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to initialize dimensions',
        isLoading: false,
      });
    }
  },

  loadDimensions: async () => {
    set({ isLoading: true, error: null });

    try {
      const dimensions = await getDimensions();
      const enabledDimensions = dimensions.filter((d) => d.enabled);

      set({ dimensions, enabledDimensions, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load dimensions',
        isLoading: false,
      });
    }
  },

  toggleDimension: async (id, enabled) => {
    try {
      await updateDimension(id, { enabled });

      set((state) => {
        const dimensions = state.dimensions.map((d) =>
          d.id === id ? { ...d, enabled } : d
        );
        return {
          dimensions,
          enabledDimensions: dimensions.filter((d) => d.enabled),
        };
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to toggle dimension',
      });
    }
  },

  updateDimensionOrder: async (id, newOrder) => {
    try {
      await updateDimension(id, { order: newOrder });

      set((state) => {
        const dimensions = state.dimensions
          .map((d) => (d.id === id ? { ...d, order: newOrder } : d))
          .sort((a, b) => a.order - b.order);
        return {
          dimensions,
          enabledDimensions: dimensions.filter((d) => d.enabled),
        };
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update dimension order',
      });
    }
  },

  addDimension: async (name, description, interpretationRules) => {
    try {
      const { dimensions } = get();
      const maxOrder = dimensions.reduce((max, d) => Math.max(max, d.order), 0);

      const newDimension = await insertDimension({
        userId: null,
        name,
        description,
        interpretationRules,
        enabled: true,
        order: maxOrder + 1,
      });

      set((state) => {
        const updated = [...state.dimensions, newDimension];
        return {
          dimensions: updated,
          enabledDimensions: updated.filter((d) => d.enabled),
        };
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to add dimension',
      });
    }
  },

  updateDimensionDetails: async (id, updates) => {
    try {
      await updateDimension(id, updates);

      set((state) => ({
        dimensions: state.dimensions.map((d) =>
          d.id === id ? { ...d, ...updates } : d
        ),
        enabledDimensions: state.enabledDimensions.map((d) =>
          d.id === id ? { ...d, ...updates } : d
        ),
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update dimension',
      });
    }
  },
}));
