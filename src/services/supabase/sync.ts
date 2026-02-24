import { supabase, isSupabaseConfigured } from './client';
import {
  getSyncQueue,
  removeSyncQueueItem,
  updateSyncQueueItemError,
  markRecordSynced,
  getDatabase,
} from '../sqlite';
import { SyncQueueItem } from '../../types';
import NetInfo from '@react-native-community/netinfo';

const MAX_RETRY_ATTEMPTS = 3;

export interface SyncResult {
  success: boolean;
  syncedCount: number;
  failedCount: number;
  errors: string[];
}

export async function isOnline(): Promise<boolean> {
  const state = await NetInfo.fetch();
  return state.isConnected ?? false;
}

export async function syncToSupabase(userId: string): Promise<SyncResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      syncedCount: 0,
      failedCount: 0,
      errors: ['Supabase not configured'],
    };
  }

  const online = await isOnline();
  if (!online) {
    return {
      success: false,
      syncedCount: 0,
      failedCount: 0,
      errors: ['No internet connection'],
    };
  }

  const queue = await getSyncQueue();
  const result: SyncResult = {
    success: true,
    syncedCount: 0,
    failedCount: 0,
    errors: [],
  };

  for (const item of queue) {
    if (item.attempts >= MAX_RETRY_ATTEMPTS) {
      result.failedCount++;
      result.errors.push(`Max retries exceeded for ${item.tableName}:${item.recordId}`);
      continue;
    }

    try {
      await syncItem(item, userId);
      await removeSyncQueueItem(item.id);
      await markRecordSynced(item.tableName, item.recordId);
      result.syncedCount++;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await updateSyncQueueItemError(item.id, errorMessage);
      result.failedCount++;
      result.errors.push(`${item.tableName}:${item.recordId}: ${errorMessage}`);
      result.success = false;
    }
  }

  return result;
}

async function syncItem(item: SyncQueueItem, userId: string): Promise<void> {
  const tableName = mapTableName(item.tableName);
  const data = prepareDataForSupabase(item.data, userId);

  switch (item.operation) {
    case 'insert':
      const { error: insertError } = await supabase.from(tableName).insert(data);
      if (insertError) throw new Error(insertError.message);
      break;

    case 'update':
      const { error: updateError } = await supabase
        .from(tableName)
        .update(data)
        .eq('id', item.recordId);
      if (updateError) throw new Error(updateError.message);
      break;

    case 'delete':
      const { error: deleteError } = await supabase
        .from(tableName)
        .delete()
        .eq('id', item.recordId);
      if (deleteError) throw new Error(deleteError.message);
      break;
  }
}

function mapTableName(localTableName: string): string {
  const tableMap: Record<string, string> = {
    entries: 'entries',
    prompt_answers: 'entry_prompt_answers',
    scores: 'scores',
    dimensions: 'dimensions',
    prompts: 'prompts',
  };
  return tableMap[localTableName] ?? localTableName;
}

function prepareDataForSupabase(
  data: Record<string, unknown>,
  userId: string
): Record<string, unknown> {
  const prepared: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    // Convert camelCase to snake_case
    const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();

    // Skip local-only fields
    if (['localId', 'syncStatus', 'lastSyncedAt'].includes(key)) {
      continue;
    }

    // Add user_id if not present
    if (snakeKey === 'user_id' && !value) {
      prepared[snakeKey] = userId;
    } else {
      prepared[snakeKey] = value;
    }
  }

  return prepared;
}

export async function pullFromSupabase(userId: string): Promise<SyncResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      syncedCount: 0,
      failedCount: 0,
      errors: ['Supabase not configured'],
    };
  }

  const online = await isOnline();
  if (!online) {
    return {
      success: false,
      syncedCount: 0,
      failedCount: 0,
      errors: ['No internet connection'],
    };
  }

  const result: SyncResult = {
    success: true,
    syncedCount: 0,
    failedCount: 0,
    errors: [],
  };

  try {
    // Pull entries
    const { data: entries, error: entriesError } = await supabase
      .from('entries')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (entriesError) throw entriesError;

    // Pull dimensions
    const { data: dimensions, error: dimensionsError } = await supabase
      .from('dimensions')
      .select('*')
      .or(`user_id.eq.${userId},user_id.is.null`);

    if (dimensionsError) throw dimensionsError;

    // Pull prompts
    const { data: prompts, error: promptsError } = await supabase
      .from('prompts')
      .select('*')
      .or(`user_id.eq.${userId},user_id.is.null`);

    if (promptsError) throw promptsError;

    // Pull prompt answers
    const { data: promptAnswers, error: promptAnswersError } = await supabase
      .from('entry_prompt_answers')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (promptAnswersError) throw promptAnswersError;

    // Pull scores
    const { data: scores, error: scoresError } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (scoresError) throw scoresError;

    // Merge with local data (last-write-wins)
    const db = await getDatabase();

    // Merge entries first (prompt answers and scores depend on them)
    for (const entry of entries ?? []) {
      await mergeEntry(db, entry);
      result.syncedCount++;
    }

    for (const dimension of dimensions ?? []) {
      await mergeDimension(db, dimension);
      result.syncedCount++;
    }

    for (const prompt of prompts ?? []) {
      await mergePrompt(db, prompt);
      result.syncedCount++;
    }

    // Merge prompt answers (after entries so FK references exist)
    for (const answer of promptAnswers ?? []) {
      const merged = await mergePromptAnswer(db, answer);
      if (merged) result.syncedCount++;
    }

    // Merge scores (after entries and dimensions so FK references exist)
    for (const score of scores ?? []) {
      const merged = await mergeScore(db, score);
      if (merged) result.syncedCount++;
    }
  } catch (error) {
    result.success = false;
    result.errors.push(error instanceof Error ? error.message : 'Unknown error');
  }

  return result;
}

async function mergeEntry(
  db: Awaited<ReturnType<typeof getDatabase>>,
  remoteEntry: Record<string, unknown>
): Promise<void> {
  const id = remoteEntry.id as string;
  const existing = await db.getFirstAsync<{ updated_at: string }>(
    'SELECT updated_at FROM entries WHERE id = ?',
    [id]
  );

  const remoteUpdatedAt = new Date(remoteEntry.updated_at as string);

  if (!existing) {
    // Insert new entry
    await db.runAsync(
      `INSERT INTO entries (id, local_id, user_id, date, content, mood, sync_status, last_synced_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)`,
      [
        id,
        `local_${id}`,
        (remoteEntry.user_id as string) ?? null,
        remoteEntry.date as string,
        remoteEntry.content as string,
        (remoteEntry.mood as number) ?? null,
        new Date().toISOString(),
        remoteEntry.created_at as string,
        remoteEntry.updated_at as string,
      ]
    );
  } else {
    const localUpdatedAt = new Date(existing.updated_at);
    if (remoteUpdatedAt > localUpdatedAt) {
      // Remote is newer, update local
      await db.runAsync(
        `UPDATE entries SET content = ?, mood = ?, date = ?, sync_status = 'synced', last_synced_at = ?, updated_at = ? WHERE id = ?`,
        [
          remoteEntry.content as string,
          (remoteEntry.mood as number) ?? null,
          remoteEntry.date as string,
          new Date().toISOString(),
          remoteEntry.updated_at as string,
          id,
        ]
      );
    }
  }
}

async function mergeDimension(
  db: Awaited<ReturnType<typeof getDatabase>>,
  remoteDimension: Record<string, unknown>
): Promise<void> {
  const id = remoteDimension.id as string;
  const existing = await db.getFirstAsync<{ updated_at: string }>(
    'SELECT updated_at FROM dimensions WHERE id = ?',
    [id]
  );

  if (!existing) {
    await db.runAsync(
      `INSERT INTO dimensions (id, local_id, user_id, name, description, enabled, sort_order, interpretation_rules, sync_status, last_synced_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)`,
      [
        id,
        `local_${id}`,
        (remoteDimension.user_id as string) ?? null,
        remoteDimension.name as string,
        remoteDimension.description as string,
        remoteDimension.enabled ? 1 : 0,
        ((remoteDimension.order ?? remoteDimension.sort_order) as number) ?? 0,
        remoteDimension.interpretation_rules as string,
        new Date().toISOString(),
        remoteDimension.created_at as string,
        remoteDimension.updated_at as string,
      ]
    );
  } else {
    const remoteUpdatedAt = new Date(remoteDimension.updated_at as string);
    const localUpdatedAt = new Date(existing.updated_at);
    if (remoteUpdatedAt > localUpdatedAt) {
      await db.runAsync(
        `UPDATE dimensions SET name = ?, description = ?, enabled = ?, sort_order = ?, interpretation_rules = ?, sync_status = 'synced', last_synced_at = ?, updated_at = ? WHERE id = ?`,
        [
          remoteDimension.name as string,
          remoteDimension.description as string,
          remoteDimension.enabled ? 1 : 0,
          ((remoteDimension.order ?? remoteDimension.sort_order) as number) ?? 0,
          remoteDimension.interpretation_rules as string,
          new Date().toISOString(),
          remoteDimension.updated_at as string,
          id,
        ]
      );
    }
  }
}

async function mergePrompt(
  db: Awaited<ReturnType<typeof getDatabase>>,
  remotePrompt: Record<string, unknown>
): Promise<void> {
  const id = remotePrompt.id as string;
  const existing = await db.getFirstAsync<{ updated_at: string }>(
    'SELECT updated_at FROM prompts WHERE id = ?',
    [id]
  );

  if (!existing) {
    await db.runAsync(
      `INSERT INTO prompts (id, local_id, user_id, question, enabled, sort_order, placeholder, sync_status, last_synced_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)`,
      [
        id,
        `local_${id}`,
        (remotePrompt.user_id as string) ?? null,
        remotePrompt.question as string,
        remotePrompt.enabled ? 1 : 0,
        ((remotePrompt.order ?? remotePrompt.sort_order) as number) ?? 0,
        (remotePrompt.placeholder as string) ?? '',
        new Date().toISOString(),
        remotePrompt.created_at as string,
        remotePrompt.updated_at as string,
      ]
    );
  } else {
    const remoteUpdatedAt = new Date(remotePrompt.updated_at as string);
    const localUpdatedAt = new Date(existing.updated_at);
    if (remoteUpdatedAt > localUpdatedAt) {
      await db.runAsync(
        `UPDATE prompts SET question = ?, enabled = ?, sort_order = ?, placeholder = ?, sync_status = 'synced', last_synced_at = ?, updated_at = ? WHERE id = ?`,
        [
          remotePrompt.question as string,
          remotePrompt.enabled ? 1 : 0,
          ((remotePrompt.order ?? remotePrompt.sort_order) as number) ?? 0,
          (remotePrompt.placeholder as string) ?? '',
          new Date().toISOString(),
          remotePrompt.updated_at as string,
          id,
        ]
      );
    }
  }
}

async function mergePromptAnswer(
  db: Awaited<ReturnType<typeof getDatabase>>,
  remoteAnswer: Record<string, unknown>
): Promise<boolean> {
  const id = remoteAnswer.id as string;
  const entryId = remoteAnswer.entry_id as string;

  // Defensive check: skip if referenced entry doesn't exist locally
  const entryExists = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM entries WHERE id = ?',
    [entryId]
  );
  if (!entryExists) return false;

  const existing = await db.getFirstAsync<{ updated_at: string }>(
    'SELECT updated_at FROM prompt_answers WHERE id = ?',
    [id]
  );

  if (!existing) {
    await db.runAsync(
      `INSERT INTO prompt_answers (id, local_id, entry_id, prompt_id, answer, sync_status, last_synced_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'synced', ?, ?, ?)`,
      [
        id,
        `local_${id}`,
        entryId,
        remoteAnswer.prompt_id as string,
        (remoteAnswer.answer as string) ?? '',
        new Date().toISOString(),
        remoteAnswer.created_at as string,
        remoteAnswer.updated_at as string,
      ]
    );
  } else {
    const remoteUpdatedAt = new Date(remoteAnswer.updated_at as string);
    const localUpdatedAt = new Date(existing.updated_at);
    if (remoteUpdatedAt > localUpdatedAt) {
      await db.runAsync(
        `UPDATE prompt_answers SET answer = ?, sync_status = 'synced', last_synced_at = ?, updated_at = ? WHERE id = ?`,
        [
          (remoteAnswer.answer as string) ?? '',
          new Date().toISOString(),
          remoteAnswer.updated_at as string,
          id,
        ]
      );
    }
  }
  return true;
}

async function mergeScore(
  db: Awaited<ReturnType<typeof getDatabase>>,
  remoteScore: Record<string, unknown>
): Promise<boolean> {
  const id = remoteScore.id as string;
  const entryId = remoteScore.entry_id as string;

  // Defensive check: skip if referenced entry doesn't exist locally
  const entryExists = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM entries WHERE id = ?',
    [entryId]
  );
  if (!entryExists) return false;

  const existing = await db.getFirstAsync<{ updated_at: string }>(
    'SELECT updated_at FROM scores WHERE id = ?',
    [id]
  );

  if (!existing) {
    await db.runAsync(
      `INSERT INTO scores (id, local_id, entry_id, dimension_id, score, reasoning, sync_status, last_synced_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)`,
      [
        id,
        `local_${id}`,
        entryId,
        remoteScore.dimension_id as string,
        remoteScore.score as number,
        (remoteScore.reasoning as string) ?? '',
        new Date().toISOString(),
        remoteScore.created_at as string,
        remoteScore.updated_at as string,
      ]
    );
  } else {
    const remoteUpdatedAt = new Date(remoteScore.updated_at as string);
    const localUpdatedAt = new Date(existing.updated_at);
    if (remoteUpdatedAt > localUpdatedAt) {
      await db.runAsync(
        `UPDATE scores SET score = ?, reasoning = ?, sync_status = 'synced', last_synced_at = ?, updated_at = ? WHERE id = ?`,
        [
          remoteScore.score as number,
          (remoteScore.reasoning as string) ?? '',
          new Date().toISOString(),
          remoteScore.updated_at as string,
          id,
        ]
      );
    }
  }
  return true;
}

export async function linkLocalDataToUser(userId: string): Promise<void> {
  const db = await getDatabase();

  // Update all local entries without a user_id
  await db.runAsync(
    `UPDATE entries SET user_id = ?, sync_status = 'pending' WHERE user_id IS NULL`,
    [userId]
  );

  // Update dimensions
  await db.runAsync(
    `UPDATE dimensions SET user_id = ?, sync_status = 'pending' WHERE user_id IS NULL`,
    [userId]
  );

  // Update prompts
  await db.runAsync(
    `UPDATE prompts SET user_id = ?, sync_status = 'pending' WHERE user_id IS NULL`,
    [userId]
  );

  // Trigger sync
  await syncToSupabase(userId);
}
