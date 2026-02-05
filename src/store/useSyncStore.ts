import { create } from 'zustand';
import { syncToSupabase, pullFromSupabase, isOnline } from '../services/supabase/sync';
import { useAuthStore } from './useAuthStore';
import { SYNC_INTERVAL_MS } from '../constants';

interface SyncStore {
  isSyncing: boolean;
  lastSyncAt: string | null;
  syncError: string | null;
  isOnline: boolean;

  checkConnection: () => Promise<void>;
  sync: () => Promise<void>;
  startAutoSync: () => () => void;
}

export const useSyncStore = create<SyncStore>((set, get) => ({
  isSyncing: false,
  lastSyncAt: null,
  syncError: null,
  isOnline: true,

  checkConnection: async () => {
    const online = await isOnline();
    set({ isOnline: online });
  },

  sync: async () => {
    const { isAuthenticated, session } = useAuthStore.getState();

    if (!isAuthenticated || !session) {
      return;
    }

    const online = await isOnline();
    if (!online) {
      set({ isOnline: false, syncError: 'No internet connection' });
      return;
    }

    set({ isSyncing: true, syncError: null, isOnline: true });

    try {
      // Get user ID from session
      // Since we don't have direct access to user ID in session, we need to get it from auth state
      const { user } = useAuthStore.getState();
      if (!user) {
        set({ isSyncing: false });
        return;
      }

      // Push local changes
      const pushResult = await syncToSupabase(user.userId);
      if (!pushResult.success && pushResult.errors.length > 0) {
        console.warn('Push sync errors:', pushResult.errors);
      }

      // Pull remote changes
      const pullResult = await pullFromSupabase(user.userId);
      if (!pullResult.success && pullResult.errors.length > 0) {
        console.warn('Pull sync errors:', pullResult.errors);
      }

      set({
        isSyncing: false,
        lastSyncAt: new Date().toISOString(),
        syncError:
          pushResult.errors.length > 0 || pullResult.errors.length > 0
            ? 'Some items failed to sync'
            : null,
      });
    } catch (error) {
      set({
        isSyncing: false,
        syncError: error instanceof Error ? error.message : 'Sync failed',
      });
    }
  },

  startAutoSync: () => {
    // Initial sync
    get().sync();

    // Set up interval
    const intervalId = setInterval(() => {
      get().sync();
    }, SYNC_INTERVAL_MS);

    // Return cleanup function
    return () => {
      clearInterval(intervalId);
    };
  },
}));
