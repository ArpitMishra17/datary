import * as SQLite from 'expo-sqlite';
import { v4 as uuidv4 } from 'uuid';

const DATABASE_NAME = 'datary.db';
const DATABASE_VERSION = 1;

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    await initializeDatabase(db);
  }
  return db;
}

async function initializeDatabase(database: SQLite.SQLiteDatabase): Promise<void> {
  // Check current version
  const result = await database.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion < DATABASE_VERSION) {
    await runMigrations(database, currentVersion);
    await database.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
  }
}

async function runMigrations(
  database: SQLite.SQLiteDatabase,
  fromVersion: number
): Promise<void> {
  if (fromVersion < 1) {
    await migrateToV1(database);
  }
}

async function migrateToV1(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    -- Dimensions table
    CREATE TABLE IF NOT EXISTS dimensions (
      id TEXT PRIMARY KEY,
      local_id TEXT UNIQUE NOT NULL,
      user_id TEXT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      interpretation_rules TEXT NOT NULL,
      sync_status TEXT NOT NULL DEFAULT 'pending',
      last_synced_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- Prompts table
    CREATE TABLE IF NOT EXISTS prompts (
      id TEXT PRIMARY KEY,
      local_id TEXT UNIQUE NOT NULL,
      user_id TEXT,
      question TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      placeholder TEXT NOT NULL DEFAULT '',
      sync_status TEXT NOT NULL DEFAULT 'pending',
      last_synced_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- Entries table
    CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY,
      local_id TEXT UNIQUE NOT NULL,
      user_id TEXT,
      date TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      mood INTEGER,
      sync_status TEXT NOT NULL DEFAULT 'pending',
      last_synced_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- Prompt answers table
    CREATE TABLE IF NOT EXISTS prompt_answers (
      id TEXT PRIMARY KEY,
      local_id TEXT UNIQUE NOT NULL,
      entry_id TEXT NOT NULL,
      prompt_id TEXT NOT NULL,
      answer TEXT NOT NULL DEFAULT '',
      sync_status TEXT NOT NULL DEFAULT 'pending',
      last_synced_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (entry_id) REFERENCES entries(id) ON DELETE CASCADE
    );

    -- Scores table
    CREATE TABLE IF NOT EXISTS scores (
      id TEXT PRIMARY KEY,
      local_id TEXT UNIQUE NOT NULL,
      entry_id TEXT NOT NULL,
      dimension_id TEXT NOT NULL,
      score REAL NOT NULL,
      reasoning TEXT NOT NULL DEFAULT '',
      sync_status TEXT NOT NULL DEFAULT 'pending',
      last_synced_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (entry_id) REFERENCES entries(id) ON DELETE CASCADE
    );

    -- Sync queue table
    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      table_name TEXT NOT NULL,
      record_id TEXT NOT NULL,
      operation TEXT NOT NULL,
      data TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      created_at TEXT NOT NULL
    );

    -- Indexes for performance
    CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date DESC);
    CREATE INDEX IF NOT EXISTS idx_entries_user ON entries(user_id);
    CREATE INDEX IF NOT EXISTS idx_entries_sync ON entries(sync_status);
    CREATE INDEX IF NOT EXISTS idx_prompt_answers_entry ON prompt_answers(entry_id);
    CREATE INDEX IF NOT EXISTS idx_scores_entry ON scores(entry_id);
    CREATE INDEX IF NOT EXISTS idx_scores_dimension ON scores(dimension_id);
    CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue(table_name, created_at);
    CREATE INDEX IF NOT EXISTS idx_dimensions_enabled ON dimensions(enabled);
    CREATE INDEX IF NOT EXISTS idx_prompts_enabled ON prompts(enabled);
  `);
}

export function generateId(): string {
  return uuidv4();
}

export function generateLocalId(): string {
  return `local_${uuidv4()}`;
}

export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.closeAsync();
    db = null;
  }
}
