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
  accentGradientStart: string;
  accentGradientEnd: string;
  surfaceGlass: string;
  surfaceGlassBorder: string;
  mood1: string;
  mood2: string;
  mood3: string;
  mood4: string;
  mood5: string;
}

export const colors: { light: Colors; dark: Colors } = {
  light: {
    background: '#FAF8F5',
    surface: '#FFFFFF',
    surfaceHover: '#F5F1EC',
    text: '#2D2A26',
    textSecondary: '#7A756D',
    textMuted: '#B5AFA6',
    border: '#E8E3DB',
    borderSubtle: '#F0EBE4',
    accent: '#8B7355',
    accentSubtle: '#F5EFE6',
    success: '#4A7C59',
    error: '#C0564A',
    accentGradientStart: '#E8C4A0',
    accentGradientEnd: '#D4A0B0',
    surfaceGlass: 'rgba(255,251,247,0.85)',
    surfaceGlassBorder: 'rgba(232,227,219,0.6)',
    mood1: '#C0564A',
    mood2: '#D4A05A',
    mood3: '#C9B06B',
    mood4: '#6B9F7E',
    mood5: '#9B8EC4',
  },
  dark: {
    background: '#1A1714',
    surface: '#252119',
    surfaceHover: '#302B22',
    text: '#EDE8E0',
    textSecondary: '#A69F94',
    textMuted: '#6B6459',
    border: '#3A342B',
    borderSubtle: '#2D281F',
    accent: '#C9A96E',
    accentSubtle: '#2D281F',
    success: '#7BBF8E',
    error: '#E07A6E',
    accentGradientStart: '#C9A96E',
    accentGradientEnd: '#D4A0B0',
    surfaceGlass: 'rgba(37,33,25,0.85)',
    surfaceGlassBorder: 'rgba(58,52,43,0.6)',
    mood1: '#E07A6E',
    mood2: '#E0B86E',
    mood3: '#D4C87A',
    mood4: '#7BBF8E',
    mood5: '#B8A8D8',
  },
};

export const fonts = {
  heading: 'Lora_600SemiBold',
  headingRegular: 'Lora_400Regular',
  headingBold: 'Lora_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  mono: 'DMMono_400Regular',
} as const;

export const fontSizes = {
  '2xs': 9,
  xs: 11,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 21,
  '2xl': 28,
  '3xl': 36,
  '4xl': 48,
  '5xl': 64,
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
  1.5: 6,
  2: 8,
  2.5: 10,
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
    xs: 6,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    full: 9999,
  },
} as const;

export const shadows = {
  sm: {
    shadowColor: '#3A2F1E',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#3A2F1E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  lg: {
    shadowColor: '#3A2F1E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  warm: {
    shadowColor: '#8B7355',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;

export const animations = {
  duration: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
  scale: {
    pressed: 0.975,
  },
  spring: {
    snappy: { damping: 22, stiffness: 260 },
    bouncy: { damping: 14, stiffness: 160 },
    gentle: { damping: 24, stiffness: 100 },
    rubber: { damping: 10, stiffness: 350 },
    fluid: { damping: 28, stiffness: 80 },
  },
} as const;

export type ColorScheme = 'light' | 'dark';

export function getMoodColor(mood: number, themeColors: Colors): string {
  switch (mood) {
    case 1: return themeColors.mood1;
    case 2: return themeColors.mood2;
    case 3: return themeColors.mood3;
    case 4: return themeColors.mood4;
    case 5: return themeColors.mood5;
    default: return themeColors.textMuted;
  }
}

export function getMoodLabel(mood: number): string {
  switch (mood) {
    case 1: return 'Difficult';
    case 2: return 'Heavy';
    case 3: return 'Neutral';
    case 4: return 'Good';
    case 5: return 'Radiant';
    default: return '';
  }
}
