import { create } from 'zustand';
import { AuthState, Profile } from '../types';
import {
  signUpWithEmail,
  signInWithEmail,
  signOut as supabaseSignOut,
  getCurrentSession,
  getCurrentUser,
  getProfile,
  onAuthStateChange,
} from '../services/supabase/auth';
import { linkLocalDataToUser, pullFromSupabase } from '../services/supabase/sync';

interface AuthStore extends AuthState {
  initialize: () => Promise<void>;
  signUp: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  isAuthenticated: false,
  isLoading: true,
  user: null,
  session: null,

  initialize: async () => {
    set({ isLoading: true });

    try {
      const session = await getCurrentSession();

      if (session) {
        const user = await getCurrentUser();
        let profile: Profile | null = null;

        if (user) {
          profile = await getProfile(user.id);
        }

        set({
          isAuthenticated: true,
          session: {
            accessToken: session.access_token,
            refreshToken: session.refresh_token,
            expiresAt: session.expires_at ?? 0,
          },
          user: profile,
          isLoading: false,
        });

        // Sync data in background
        if (user) {
          pullFromSupabase(user.id).catch(console.error);
        }
      } else {
        set({
          isAuthenticated: false,
          session: null,
          user: null,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      set({
        isAuthenticated: false,
        session: null,
        user: null,
        isLoading: false,
      });
    }

    // Subscribe to auth changes
    onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const user = await getCurrentUser();
        let profile: Profile | null = null;

        if (user) {
          profile = await getProfile(user.id);
          // Link local data to user
          await linkLocalDataToUser(user.id);
        }

        set({
          isAuthenticated: true,
          session: {
            accessToken: session.access_token,
            refreshToken: session.refresh_token,
            expiresAt: session.expires_at ?? 0,
          },
          user: profile,
        });
      } else if (event === 'SIGNED_OUT') {
        set({
          isAuthenticated: false,
          session: null,
          user: null,
        });
      } else if (event === 'TOKEN_REFRESHED' && session) {
        set({
          session: {
            accessToken: session.access_token,
            refreshToken: session.refresh_token,
            expiresAt: session.expires_at ?? 0,
          },
        });
      }
    });
  },

  signUp: async (email, password) => {
    set({ isLoading: true });

    const result = await signUpWithEmail(email, password);

    if (!result.success) {
      set({ isLoading: false });
      return { success: false, error: result.error };
    }

    if (result.user && result.session) {
      const profile = await getProfile(result.user.id);

      set({
        isAuthenticated: true,
        session: {
          accessToken: result.session.access_token,
          refreshToken: result.session.refresh_token,
          expiresAt: result.session.expires_at ?? 0,
        },
        user: profile,
        isLoading: false,
      });

      // Link local data
      await linkLocalDataToUser(result.user.id);
    } else {
      set({ isLoading: false });
    }

    return { success: true };
  },

  signIn: async (email, password) => {
    set({ isLoading: true });

    const result = await signInWithEmail(email, password);

    if (!result.success) {
      set({ isLoading: false });
      return { success: false, error: result.error };
    }

    if (result.user && result.session) {
      const profile = await getProfile(result.user.id);

      set({
        isAuthenticated: true,
        session: {
          accessToken: result.session.access_token,
          refreshToken: result.session.refresh_token,
          expiresAt: result.session.expires_at ?? 0,
        },
        user: profile,
        isLoading: false,
      });

      // Link local data and sync
      await linkLocalDataToUser(result.user.id);
      await pullFromSupabase(result.user.id);
    } else {
      set({ isLoading: false });
    }

    return { success: true };
  },

  signOut: async () => {
    set({ isLoading: true });

    const result = await supabaseSignOut();

    if (!result.success) {
      set({ isLoading: false });
      return { success: false, error: result.error };
    }

    set({
      isAuthenticated: false,
      session: null,
      user: null,
      isLoading: false,
    });

    return { success: true };
  },

  refreshProfile: async () => {
    const { session } = get();
    if (!session) return;

    const user = await getCurrentUser();
    if (user) {
      const profile = await getProfile(user.id);
      set({ user: profile });
    }
  },
}));
