import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Settings, OnboardingState } from '../types';
import { ONBOARDING_COMPLETED_KEY, THEME_KEY } from '../constants';

interface SettingsStore extends Settings, OnboardingState {
  isLoading: boolean;

  initialize: () => Promise<void>;
  setTheme: (theme: 'light' | 'dark' | 'system') => Promise<void>;
  setNotifications: (enabled: boolean) => Promise<void>;
  setReminderTime: (time: string | null) => Promise<void>;
  setHapticFeedback: (enabled: boolean) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  setOnboardingStep: (step: number) => void;
  setDimensionsConfigured: (configured: boolean) => void;
  setPromptsConfigured: (configured: boolean) => void;
  resetOnboarding: () => Promise<void>;
}

const SETTINGS_KEY = 'app_settings';

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  // Settings defaults
  theme: 'system',
  notificationsEnabled: false,
  reminderTime: null,
  hapticFeedback: true,

  // Onboarding defaults
  completed: false,
  currentStep: 0,
  dimensionsConfigured: false,
  promptsConfigured: false,

  isLoading: true,

  initialize: async () => {
    try {
      // Load settings
      const settingsJson = await AsyncStorage.getItem(SETTINGS_KEY);
      if (settingsJson) {
        const settings: Settings = JSON.parse(settingsJson);
        set({
          theme: settings.theme,
          notificationsEnabled: settings.notificationsEnabled,
          reminderTime: settings.reminderTime,
          hapticFeedback: settings.hapticFeedback,
        });
      }

      // Load onboarding state
      const onboardingCompleted = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
      set({
        completed: onboardingCompleted === 'true',
        isLoading: false,
      });
    } catch (error) {
      console.error('Error loading settings:', error);
      set({ isLoading: false });
    }
  },

  setTheme: async (theme) => {
    set({ theme });
    await saveSettings(get());
    await AsyncStorage.setItem(THEME_KEY, theme);
  },

  setNotifications: async (enabled) => {
    set({ notificationsEnabled: enabled });
    await saveSettings(get());
  },

  setReminderTime: async (time) => {
    set({ reminderTime: time });
    await saveSettings(get());
  },

  setHapticFeedback: async (enabled) => {
    set({ hapticFeedback: enabled });
    await saveSettings(get());
  },

  completeOnboarding: async () => {
    set({ completed: true });
    await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
  },

  setOnboardingStep: (step) => {
    set({ currentStep: step });
  },

  setDimensionsConfigured: (configured) => {
    set({ dimensionsConfigured: configured });
  },

  setPromptsConfigured: (configured) => {
    set({ promptsConfigured: configured });
  },

  resetOnboarding: async () => {
    set({
      completed: false,
      currentStep: 0,
      dimensionsConfigured: false,
      promptsConfigured: false,
    });
    await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY);
  },
}));

async function saveSettings(state: SettingsStore): Promise<void> {
  const settings: Settings = {
    theme: state.theme,
    notificationsEnabled: state.notificationsEnabled,
    reminderTime: state.reminderTime,
    hapticFeedback: state.hapticFeedback,
  };

  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
