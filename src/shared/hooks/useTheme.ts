import { useColorScheme as useSystemColorScheme } from 'react-native';
import { useEffect } from 'react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useThemeStore } from '../../store/useThemeStore';
import { colors, ColorScheme, Colors } from '../../constants/theme';

export function useTheme(): {
  colors: Colors;
  colorScheme: ColorScheme;
  isDark: boolean;
} {
  const systemColorScheme = useSystemColorScheme();
  const themeSetting = useSettingsStore((state) => state.theme);
  const { colors: themeColors, colorScheme, setColorScheme } = useThemeStore();

  useEffect(() => {
    let effectiveScheme: ColorScheme;

    if (themeSetting === 'system') {
      effectiveScheme = systemColorScheme === 'dark' ? 'dark' : 'light';
    } else {
      effectiveScheme = themeSetting;
    }

    if (effectiveScheme !== colorScheme) {
      setColorScheme(effectiveScheme);
    }
  }, [themeSetting, systemColorScheme, colorScheme, setColorScheme]);

  return {
    colors: themeColors,
    colorScheme,
    isDark: colorScheme === 'dark',
  };
}
