import { create } from 'zustand';
import { useColorScheme } from 'react-native';
import { colors, ColorScheme, Colors } from '../constants/theme';

interface ThemeStore {
  colorScheme: ColorScheme;
  colors: Colors;
  setColorScheme: (scheme: ColorScheme) => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  colorScheme: 'light',
  colors: colors.light,

  setColorScheme: (scheme) => {
    set({
      colorScheme: scheme,
      colors: colors[scheme],
    });
  },
}));

export function useThemeColors(): Colors {
  return useThemeStore((state) => state.colors);
}

export function useColorSchemeValue(): ColorScheme {
  return useThemeStore((state) => state.colorScheme);
}
