// Sync status for offline-first functionality
export type SyncStatus = 'pending' | 'synced' | 'conflict';

// Base entity with timestamps
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// Local entity with sync tracking
export interface LocalEntity extends BaseEntity {
  localId: string;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
}

// User profile (extends Supabase auth.users)
export interface Profile extends BaseEntity {
  userId: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
}

// Scoring dimension
export interface Dimension extends BaseEntity {
  userId: string | null; // null for default dimensions
  name: string;
  description: string;
  enabled: boolean;
  order: number;
  interpretationRules: string;
}

// Local dimension with sync
export interface LocalDimension extends Dimension, Omit<LocalEntity, keyof BaseEntity> {}

// Journal prompt
export interface Prompt extends BaseEntity {
  userId: string | null; // null for default prompts
  question: string;
  enabled: boolean;
  order: number;
  placeholder: string;
}

// Local prompt with sync
export interface LocalPrompt extends Prompt, Omit<LocalEntity, keyof BaseEntity> {}

// Journal entry
export interface Entry extends BaseEntity {
  userId: string | null; // null for anonymous/local-only entries
  date: string; // ISO date string (YYYY-MM-DD)
  content: string; // Free-form journal content
  mood: number | null; // Optional quick mood rating 1-5
}

// Local entry with sync
export interface LocalEntry extends Entry, Omit<LocalEntity, keyof BaseEntity> {}

// Answer to a prompt for a specific entry
export interface PromptAnswer extends BaseEntity {
  entryId: string;
  promptId: string;
  answer: string;
}

// Local prompt answer with sync
export interface LocalPromptAnswer extends PromptAnswer, Omit<LocalEntity, keyof BaseEntity> {}

// AI-generated score for a dimension on an entry
export interface Score extends BaseEntity {
  entryId: string;
  dimensionId: string;
  score: number; // 0-10
  reasoning: string; // AI's explanation
}

// Local score with sync
export interface LocalScore extends Score, Omit<LocalEntity, keyof BaseEntity> {}

// Sync queue item for tracking offline changes
export interface SyncQueueItem {
  id: string;
  tableName: string;
  recordId: string;
  operation: 'insert' | 'update' | 'delete';
  data: Record<string, unknown>;
  createdAt: string;
  attempts: number;
  lastError: string | null;
}

// Sync log for tracking sync history
export interface SyncLog extends BaseEntity {
  userId: string;
  direction: 'push' | 'pull';
  tableName: string;
  recordCount: number;
  status: 'success' | 'partial' | 'failed';
  error: string | null;
}

// Entry with related data for display
export interface EntryWithDetails extends LocalEntry {
  promptAnswers: LocalPromptAnswer[];
  scores: LocalScore[];
}

// Stats aggregation
export interface DimensionStats {
  dimensionId: string;
  dimensionName: string;
  averageScore: number;
  minScore: number;
  maxScore: number;
  entryCount: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
}

export interface DateRangeStats {
  startDate: string;
  endDate: string;
  dimensions: DimensionStats[];
  totalEntries: number;
  averageEntriesPerWeek: number;
}

// Auth state
export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: Profile | null;
  session: {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
  } | null;
}

// Settings
export interface Settings {
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  reminderTime: string | null; // HH:mm format
  hapticFeedback: boolean;
}

// Onboarding state
export interface OnboardingState {
  completed: boolean;
  currentStep: number;
  dimensionsConfigured: boolean;
  promptsConfigured: boolean;
}

// Navigation types
export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  Auth: undefined;
};

export type MainTabParamList = {
  Journal: undefined;
  Stats: undefined;
  Settings: undefined;
};

export type JournalStackParamList = {
  JournalList: undefined;
  EntryDetail: { entryId: string };
  NewEntry: { date?: string; entryId?: string; mode?: 'create' | 'edit' };
};

export type SettingsStackParamList = {
  SettingsMain: undefined;
  Dimensions: undefined;
  Prompts: undefined;
  Account: undefined;
};

export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
};

// Groq API types
export interface GroqScoringRequest {
  entry: LocalEntry;
  promptAnswers: LocalPromptAnswer[];
  dimensions: LocalDimension[];
}

export interface GroqScoreResult {
  dimensionId: string;
  score: number;
  reasoning: string;
}

export interface GroqScoringResponse {
  scores: GroqScoreResult[];
  error?: string;
}
