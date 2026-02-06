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
    background: '#F8F6F2',
    surface: '#FFFFFF',
    surfaceHover: '#F0ECE6',
    text: '#1A1625',
    textSecondary: '#6B6280',
    textMuted: '#A09AAE',
    border: '#DDD8E8',
    borderSubtle: '#EDE9F4',
    accent: '#6B4EE6',
    accentSubtle: '#EDE9FC',
    success: '#2D9B6E',
    error: '#D94255',
    accentGradientStart: '#6B4EE6',
    accentGradientEnd: '#9B7BFA',
    surfaceGlass: 'rgba(255,255,255,0.72)',
    surfaceGlassBorder: 'rgba(255,255,255,0.45)',
    mood1: '#D94255',
    mood2: '#E8813A',
    mood3: '#E8B83A',
    mood4: '#2D9B6E',
    mood5: '#8B5CF6',
  },
  dark: {
    background: '#0D0B14',
    surface: '#1A1726',
    surfaceHover: '#242038',
    text: '#ECE8F5',
    textSecondary: '#9B93AE',
    textMuted: '#5E5673',
    border: '#2D2842',
    borderSubtle: '#1E1838',
    accent: '#A78BFA',
    accentSubtle: '#1E1838',
    success: '#5CE1A2',
    error: '#FF6B7A',
    accentGradientStart: '#A78BFA',
    accentGradientEnd: '#C4B5FD',
    surfaceGlass: 'rgba(26,23,38,0.72)',
    surfaceGlassBorder: 'rgba(255,255,255,0.08)',
    mood1: '#FF6B7A',
    mood2: '#FFB07A',
    mood3: '#FFD97A',
    mood4: '#5CE1A2',
    mood5: '#C4B5FD',
  },
};

export const fonts = {
  heading: 'Inter_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  mono: 'JetBrainsMono_400Regular',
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
    sm: 10,
    md: 14,
    lg: 20,
    xl: 28,
    full: 9999,
  },
} as const;

export const shadows = {
  sm: {
    shadowColor: '#1A1625',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#1A1625',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  lg: {
    shadowColor: '#1A1625',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  glow: {
    shadowColor: '#6B4EE6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;

export const animations = {
  duration: {
    fast: 120,
    normal: 250,
    slow: 400,
  },
  scale: {
    pressed: 0.965,
  },
  spring: {
    snappy: { damping: 20, stiffness: 300 },
    bouncy: { damping: 12, stiffness: 200 },
    gentle: { damping: 20, stiffness: 120 },
    rubber: { damping: 8, stiffness: 400 },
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
    case 1: return 'Rough';
    case 2: return 'Low';
    case 3: return 'Okay';
    case 4: return 'Good';
    case 5: return 'Great';
    default: return '';
  }
}
