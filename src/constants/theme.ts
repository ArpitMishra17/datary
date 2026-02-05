export interface Colors {
  background: string;
  surface: string;
  surfaceHover: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderSubtle: string;
  accent: string;
  accentSubtle: string;
  success: string;
  error: string;
}

export const colors: { light: Colors; dark: Colors } = {
  light: {
    background: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceHover: '#F5F5F5',
    text: '#1A1A1A',
    textSecondary: '#6B6B6B',
    textMuted: '#9CA3AF',
    border: '#E5E5E5',
    borderSubtle: '#F0F0F0',
    accent: '#4F46E5',
    accentSubtle: '#EEF2FF',
    success: '#10B981',
    error: '#EF4444',
  },
  dark: {
    background: '#0A0A0A',
    surface: '#141414',
    surfaceHover: '#1F1F1F',
    text: '#FAFAFA',
    textSecondary: '#A1A1A1',
    textMuted: '#6B6B6B',
    border: '#262626',
    borderSubtle: '#1F1F1F',
    accent: '#818CF8',
    accentSubtle: '#1E1B4B',
    success: '#34D399',
    error: '#F87171',
  },
};

export const fonts = {
  heading: 'Inter_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  mono: 'JetBrainsMono_400Regular',
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 22,
  '2xl': 28,
  '3xl': 36,
} as const;

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const spacing: { [key: string]: number } = {
  px: 1,
  0.5: 2,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
};

export const layout = {
  cardPadding: 20,
  screenPadding: 24,
  sectionGap: 32,
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
} as const;

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;

export const animations = {
  duration: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
  scale: {
    pressed: 0.97,
  },
} as const;

export type ColorScheme = 'light' | 'dark';
