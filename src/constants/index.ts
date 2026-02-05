export * from './theme';
export * from './defaultDimensions';
export * from './defaultPrompts';

export const APP_NAME = 'Datary';
export const APP_VERSION = '1.0.0';

export const SYNC_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
export const SCORE_DEBOUNCE_MS = 2000; // 2 seconds after entry saved

export const GROQ_MODEL = 'moonshotai/kimi-k2-instruct';
export const GROQ_TEMPERATURE = 0.1;
export const GROQ_MAX_TOKENS = 2048;

export const ONBOARDING_COMPLETED_KEY = 'onboarding_completed';
export const THEME_KEY = 'theme_preference';
