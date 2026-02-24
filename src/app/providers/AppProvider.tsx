import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts, Lora_400Regular, Lora_600SemiBold, Lora_700Bold } from '@expo-google-fonts/lora';
import { Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';
import { DMMono_400Regular } from '@expo-google-fonts/dm-mono';

import { DatabaseProvider, useDatabase } from './DatabaseProvider';
import { useAuthStore } from '../../store/useAuthStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useSyncStore } from '../../store/useSyncStore';
import { useDimensionStore } from '../../store/useDimensionStore';
import { usePromptStore } from '../../store/usePromptStore';
import { useTheme } from '../../shared/hooks/useTheme';
import { colors as themeColors } from '../../constants/theme';

interface AppProviderProps {
  children: React.ReactNode;
}

function AppInitializer({ children }: { children: React.ReactNode }) {
  const { isReady: isDatabaseReady, error: databaseError } = useDatabase();
  const { colors, isDark } = useTheme();
  const [isInitialized, setIsInitialized] = useState(false);

  const initializeAuth = useAuthStore((state) => state.initialize);
  const initializeSettings = useSettingsStore((state) => state.initialize);
  const initializeDimensions = useDimensionStore((state) => state.initialize);
  const initializePrompts = usePromptStore((state) => state.initialize);
  const isSettingsLoading = useSettingsStore((state) => state.isLoading);
  const startAutoSync = useSyncStore((state) => state.startAutoSync);

  useEffect(() => {
    if (!isDatabaseReady) return;

    let cancelled = false;
    let stopSync: (() => void) | undefined;

    async function initialize() {
      try {
        await Promise.all([
          initializeSettings(),
          initializeAuth(),
          initializeDimensions(),
          initializePrompts(),
        ]);
        if (cancelled) return;
        setIsInitialized(true);

        // Start auto sync in background
        stopSync = startAutoSync();
      } catch (error) {
        console.error('App initialization error:', error);
        if (!cancelled) setIsInitialized(true); // Continue anyway
      }
    }

    initialize();

    return () => {
      cancelled = true;
      stopSync?.();
    };
  }, [isDatabaseReady, initializeSettings, initializeAuth, initializeDimensions, initializePrompts, startAutoSync]);

  if (!isDatabaseReady || !isInitialized || isSettingsLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: themeColors.light.background }]}>
        <ActivityIndicator size="large" color={themeColors.light.accent} />
        {databaseError && (
          <Text style={[styles.errorText, { color: themeColors.light.error }]}>
            {databaseError}
          </Text>
        )}
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {children}
    </>
  );
}

export function AppProvider({ children }: AppProviderProps) {
  const [fontsLoaded] = useFonts({
    Lora_400Regular,
    Lora_600SemiBold,
    Lora_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    DMMono_400Regular,
  });

  if (!fontsLoaded) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: themeColors.light.background }]}>
        <ActivityIndicator size="large" color={themeColors.light.accent} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <DatabaseProvider>
        <AppInitializer>{children}</AppInitializer>
      </DatabaseProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    marginTop: 16,
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
