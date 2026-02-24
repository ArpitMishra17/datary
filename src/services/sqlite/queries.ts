import {
  LocalEntry,
  LocalPromptAnswer,
  LocalScore,
  LocalDimension,
  LocalPrompt,
  SyncQueueItem,
  EntryWithDetails,
  SyncStatus,
} from '../../types';
import {
  getDatabase,
  generateId,
  generateLocalId,
  getCurrentTimestamp,
} from './database';

// ==================== DIMENSIONS ====================

export async function getDimensions(): Promise<LocalDimension[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    user_id: string | null;
    name: string;
    description: string;
    enabled: number;
    sort_order: number;
    interpretation_rules: string;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM dimensions ORDER BY sort_order ASC');

  return rows.map(mapDimensionRow);
}

export async function getEnabledDimensions(): Promise<LocalDimension[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    user_id: string | null;
    name: string;
    description: string;
    enabled: number;
    sort_order: number;
    interpretation_rules: string;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM dimensions WHERE enabled = 1 ORDER BY sort_order ASC');

  return rows.map(mapDimensionRow);
}

export async function insertDimension(
  dimension: Omit<LocalDimension, 'id' | 'localId' | 'createdAt' | 'updatedAt' | 'syncStatus' | 'lastSyncedAt'>
): Promise<LocalDimension> {
  const db = await getDatabase();
  const id = generateId();
  const localId = generateLocalId();
  const now = getCurrentTimestamp();

  await db.runAsync(
    `INSERT INTO dimensions (id, local_id, user_id, name, description, enabled, sort_order, interpretation_rules, sync_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    [id, localId, dimension.userId, dimension.name, dimension.description, dimension.enabled ? 1 : 0, dimension.order, dimension.interpretationRules, now, now]
  );

  const result: LocalDimension = {
    id,
    localId,
    ...dimension,
    syncStatus: 'pending',
    lastSyncedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  await addToSyncQueue('dimensions', id, 'insert', {
    id,
    localId,
    ...dimension,
    createdAt: now,
    updatedAt: now,
  });

  return result;
}

export async function updateDimension(
  id: string,
  updates: Partial<Pick<LocalDimension, 'name' | 'description' | 'enabled' | 'order' | 'interpretationRules'>>
): Promise<void> {
  const db = await getDatabase();
  const now = getCurrentTimestamp();
  const setClauses: string[] = ['updated_at = ?', "sync_status = 'pending'"];
  const values: (string | number)[] = [now];

  if (updates.name !== undefined) {
    setClauses.push('name = ?');
    values.push(updates.name);
  }
  if (updates.description !== undefined) {
    setClauses.push('description = ?');
    values.push(updates.description);
  }
  if (updates.enabled !== undefined) {
    setClauses.push('enabled = ?');
    values.push(updates.enabled ? 1 : 0);
  }
  if (updates.order !== undefined) {
    setClauses.push('sort_order = ?');
    values.push(updates.order);
  }
  if (updates.interpretationRules !== undefined) {
    setClauses.push('interpretation_rules = ?');
    values.push(updates.interpretationRules);
  }

  values.push(id);
  await db.runAsync(
    `UPDATE dimensions SET ${setClauses.join(', ')} WHERE id = ?`,
    values
  );

  await addToSyncQueue('dimensions', id, 'update', { ...updates, updatedAt: now });
}

function mapDimensionRow(row: {
  id: string;
  local_id: string;
  user_id: string | null;
  name: string;
  description: string;
  enabled: number;
  sort_order: number;
  interpretation_rules: string;
  sync_status: string;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}): LocalDimension {
  return {
    id: row.id,
    localId: row.local_id,
    userId: row.user_id,
    name: row.name,
    description: row.description,
    enabled: row.enabled === 1,
    order: row.sort_order,
    interpretationRules: row.interpretation_rules,
    syncStatus: row.sync_status as SyncStatus,
    lastSyncedAt: row.last_synced_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ==================== PROMPTS ====================

export async function getPrompts(): Promise<LocalPrompt[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    user_id: string | null;
    question: string;
    enabled: number;
    sort_order: number;
    placeholder: string;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM prompts ORDER BY sort_order ASC');

  return rows.map(mapPromptRow);
}

export async function getEnabledPrompts(): Promise<LocalPrompt[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    user_id: string | null;
    question: string;
    enabled: number;
    sort_order: number;
    placeholder: string;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM prompts WHERE enabled = 1 ORDER BY sort_order ASC');

  return rows.map(mapPromptRow);
}

export async function insertPrompt(
  prompt: Omit<LocalPrompt, 'id' | 'localId' | 'createdAt' | 'updatedAt' | 'syncStatus' | 'lastSyncedAt'>
): Promise<LocalPrompt> {
  const db = await getDatabase();
  const id = generateId();
  const localId = generateLocalId();
  const now = getCurrentTimestamp();

  await db.runAsync(
    `INSERT INTO prompts (id, local_id, user_id, question, enabled, sort_order, placeholder, sync_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    [id, localId, prompt.userId, prompt.question, prompt.enabled ? 1 : 0, prompt.order, prompt.placeholder, now, now]
  );

  const result: LocalPrompt = {
    id,
    localId,
    ...prompt,
    syncStatus: 'pending',
    lastSyncedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  await addToSyncQueue('prompts', id, 'insert', {
    id,
    localId,
    ...prompt,
    createdAt: now,
    updatedAt: now,
  });

  return result;
}

export async function updatePrompt(
  id: string,
  updates: Partial<Pick<LocalPrompt, 'question' | 'enabled' | 'order' | 'placeholder'>>
): Promise<void> {
  const db = await getDatabase();
  const now = getCurrentTimestamp();
  const setClauses: string[] = ['updated_at = ?', "sync_status = 'pending'"];
  const values: (string | number)[] = [now];

  if (updates.question !== undefined) {
    setClauses.push('question = ?');
    values.push(updates.question);
  }
  if (updates.enabled !== undefined) {
    setClauses.push('enabled = ?');
    values.push(updates.enabled ? 1 : 0);
  }
  if (updates.order !== undefined) {
    setClauses.push('sort_order = ?');
    values.push(updates.order);
  }
  if (updates.placeholder !== undefined) {
    setClauses.push('placeholder = ?');
    values.push(updates.placeholder);
  }

  values.push(id);
  await db.runAsync(
    `UPDATE prompts SET ${setClauses.join(', ')} WHERE id = ?`,
    values
  );

  await addToSyncQueue('prompts', id, 'update', { ...updates, updatedAt: now });
}

function mapPromptRow(row: {
  id: string;
  local_id: string;
  user_id: string | null;
  question: string;
  enabled: number;
  sort_order: number;
  placeholder: string;
  sync_status: string;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}): LocalPrompt {
  return {
    id: row.id,
    localId: row.local_id,
    userId: row.user_id,
    question: row.question,
    enabled: row.enabled === 1,
    order: row.sort_order,
    placeholder: row.placeholder,
    syncStatus: row.sync_status as SyncStatus,
    lastSyncedAt: row.last_synced_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ==================== ENTRIES ====================

export async function getEntries(limit?: number, offset?: number): Promise<LocalEntry[]> {
  const db = await getDatabase();
  let query = 'SELECT * FROM entries ORDER BY date DESC, created_at DESC';
  const params: number[] = [];

  if (limit !== undefined) {
    query += ' LIMIT ?';
    params.push(limit);
    if (offset !== undefined) {
      query += ' OFFSET ?';
      params.push(offset);
    }
  }

  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    user_id: string | null;
    date: string;
    content: string;
    mood: number | null;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>(query, params);

  return rows.map(mapEntryRow);
}

export async function getEntryById(id: string): Promise<LocalEntry | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{
    id: string;
    local_id: string;
    user_id: string | null;
    date: string;
    content: string;
    mood: number | null;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM entries WHERE id = ?', [id]);

  return row ? mapEntryRow(row) : null;
}

export async function getEntryWithDetails(id: string): Promise<EntryWithDetails | null> {
  const entry = await getEntryById(id);
  if (!entry) return null;

  const promptAnswers = await getPromptAnswersByEntryId(id);
  const scores = await getScoresByEntryId(id);

  return {
    ...entry,
    promptAnswers,
    scores,
  };
}

export async function getEntriesByDateRange(
  startDate: string,
  endDate: string
): Promise<LocalEntry[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    user_id: string | null;
    date: string;
    content: string;
    mood: number | null;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>(
    'SELECT * FROM entries WHERE date >= ? AND date <= ? ORDER BY date DESC',
    [startDate, endDate]
  );

  return rows.map(mapEntryRow);
}

export async function insertEntry(
  entry: Omit<LocalEntry, 'id' | 'localId' | 'createdAt' | 'updatedAt' | 'syncStatus' | 'lastSyncedAt'>
): Promise<LocalEntry> {
  const db = await getDatabase();
  const id = generateId();
  const localId = generateLocalId();
  const now = getCurrentTimestamp();

  try {
    await db.runAsync(
      `INSERT INTO entries (id, local_id, user_id, date, content, mood, sync_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
      [id, localId, entry.userId, entry.date, entry.content, entry.mood, now, now]
    );

    await addToSyncQueue('entries', id, 'insert', {
      id,
      localId,
      ...entry,
      createdAt: now,
      updatedAt: now,
    });

    return {
      id,
      localId,
      ...entry,
      syncStatus: 'pending',
      lastSyncedAt: null,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('SQLITE INSERT ENTRY ERROR:', error);
    throw error;
  }
}

export async function updateEntry(
  id: string,
  updates: Partial<Pick<LocalEntry, 'content' | 'mood' | 'date'>>
): Promise<void> {
  const db = await getDatabase();
  const now = getCurrentTimestamp();
  const setClauses: string[] = ['updated_at = ?', "sync_status = 'pending'"];
  const values: (string | number | null)[] = [now];

  if (updates.content !== undefined) {
    setClauses.push('content = ?');
    values.push(updates.content);
  }
  if (updates.mood !== undefined) {
    setClauses.push('mood = ?');
    values.push(updates.mood);
  }
  if (updates.date !== undefined) {
    setClauses.push('date = ?');
    values.push(updates.date);
  }

  values.push(id);
  await db.runAsync(
    `UPDATE entries SET ${setClauses.join(', ')} WHERE id = ?`,
    values
  );

  await addToSyncQueue('entries', id, 'update', updates);
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM entries WHERE id = ?', [id]);
  await addToSyncQueue('entries', id, 'delete', { id });
}

function mapEntryRow(row: {
  id: string;
  local_id: string;
  user_id: string | null;
  date: string;
  content: string;
  mood: number | null;
  sync_status: string;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}): LocalEntry {
  return {
    id: row.id,
    localId: row.local_id,
    userId: row.user_id,
    date: row.date,
    content: row.content,
    mood: row.mood,
    syncStatus: row.sync_status as SyncStatus,
    lastSyncedAt: row.last_synced_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ==================== PROMPT ANSWERS ====================

export async function getPromptAnswersByEntryId(entryId: string): Promise<LocalPromptAnswer[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    entry_id: string;
    prompt_id: string;
    answer: string;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM prompt_answers WHERE entry_id = ?', [entryId]);

  return rows.map(mapPromptAnswerRow);
}

export async function insertPromptAnswer(
  answer: Omit<LocalPromptAnswer, 'id' | 'localId' | 'createdAt' | 'updatedAt' | 'syncStatus' | 'lastSyncedAt'>
): Promise<LocalPromptAnswer> {
  const db = await getDatabase();
  const id = generateId();
  const localId = generateLocalId();
  const now = getCurrentTimestamp();

  try {
    await db.runAsync(
      `INSERT INTO prompt_answers (id, local_id, entry_id, prompt_id, answer, sync_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`,
      [id, localId, answer.entryId, answer.promptId, answer.answer, now, now]
    );

    await addToSyncQueue('prompt_answers', id, 'insert', {
      id,
      localId,
      ...answer,
      createdAt: now,
      updatedAt: now,
    });

    return {
      id,
      localId,
      ...answer,
      syncStatus: 'pending',
      lastSyncedAt: null,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('SQLITE INSERT PROMPT ANSWER ERROR:', error);
    throw error;
  }
}

export async function updatePromptAnswer(
  id: string,
  answer: string
): Promise<void> {
  const db = await getDatabase();
  const now = getCurrentTimestamp();
  await db.runAsync(
    `UPDATE prompt_answers SET answer = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
    [answer, now, id]
  );

  await addToSyncQueue('prompt_answers', id, 'update', { answer, updatedAt: now });
}

function mapPromptAnswerRow(row: {
  id: string;
  local_id: string;
  entry_id: string;
  prompt_id: string;
  answer: string;
  sync_status: string;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}): LocalPromptAnswer {
  return {
    id: row.id,
    localId: row.local_id,
    entryId: row.entry_id,
    promptId: row.prompt_id,
    answer: row.answer,
    syncStatus: row.sync_status as SyncStatus,
    lastSyncedAt: row.last_synced_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ==================== SCORES ====================

export async function getScoresByEntryId(entryId: string): Promise<LocalScore[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    entry_id: string;
    dimension_id: string;
    score: number;
    reasoning: string;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM scores WHERE entry_id = ?', [entryId]);

  return rows.map(mapScoreRow);
}

export async function getScoresByDimensionId(
  dimensionId: string,
  limit?: number
): Promise<LocalScore[]> {
  const db = await getDatabase();
  let query = 'SELECT s.* FROM scores s JOIN entries e ON s.entry_id = e.id WHERE s.dimension_id = ? ORDER BY e.date DESC';
  const params: (string | number)[] = [dimensionId];

  if (limit !== undefined) {
    query += ' LIMIT ?';
    params.push(limit);
  }

  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    entry_id: string;
    dimension_id: string;
    score: number;
    reasoning: string;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
  }>(query, params);

  return rows.map(mapScoreRow);
}

export async function getScoresForDateRange(
  startDate: string,
  endDate: string
): Promise<{ score: LocalScore; entryDate: string }[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    entry_id: string;
    dimension_id: string;
    score: number;
    reasoning: string;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
    entry_date: string;
  }>(
    `SELECT s.*, e.date as entry_date FROM scores s
     JOIN entries e ON s.entry_id = e.id
     WHERE e.date >= ? AND e.date <= ?
     ORDER BY e.date ASC`,
    [startDate, endDate]
  );

  return rows.map((row) => ({
    score: mapScoreRow(row),
    entryDate: row.entry_date,
  }));
}

export async function insertScore(
  score: Omit<LocalScore, 'id' | 'localId' | 'createdAt' | 'updatedAt' | 'syncStatus' | 'lastSyncedAt'>
): Promise<LocalScore> {
  const db = await getDatabase();
  const id = generateId();
  const localId = generateLocalId();
  const now = getCurrentTimestamp();

  await db.runAsync(
    `INSERT INTO scores (id, local_id, entry_id, dimension_id, score, reasoning, sync_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    [id, localId, score.entryId, score.dimensionId, score.score, score.reasoning, now, now]
  );

  await addToSyncQueue('scores', id, 'insert', {
    id,
    localId,
    ...score,
    createdAt: now,
    updatedAt: now,
  });

  return {
    id,
    localId,
    ...score,
    syncStatus: 'pending',
    lastSyncedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

export async function upsertScore(
  entryId: string,
  dimensionId: string,
  score: number,
  reasoning: string
): Promise<LocalScore> {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM scores WHERE entry_id = ? AND dimension_id = ?',
    [entryId, dimensionId]
  );

  if (existing) {
    const now = getCurrentTimestamp();
    await db.runAsync(
      `UPDATE scores SET score = ?, reasoning = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
      [score, reasoning, now, existing.id]
    );
    await addToSyncQueue('scores', existing.id, 'update', { score, reasoning, updatedAt: now });
    const updated = await db.getFirstAsync<{
      id: string;
      local_id: string;
      entry_id: string;
      dimension_id: string;
      score: number;
      reasoning: string;
      sync_status: string;
      last_synced_at: string | null;
      created_at: string;
      updated_at: string;
    }>('SELECT * FROM scores WHERE id = ?', [existing.id]);
    return mapScoreRow(updated!);
  }

  return insertScore({ entryId, dimensionId, score, reasoning });
}

function mapScoreRow(row: {
  id: string;
  local_id: string;
  entry_id: string;
  dimension_id: string;
  score: number;
  reasoning: string;
  sync_status: string;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}): LocalScore {
  return {
    id: row.id,
    localId: row.local_id,
    entryId: row.entry_id,
    dimensionId: row.dimension_id,
    score: row.score,
    reasoning: row.reasoning,
    syncStatus: row.sync_status as SyncStatus,
    lastSyncedAt: row.last_synced_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ==================== SYNC QUEUE ====================

export async function addToSyncQueue(
  tableName: string,
  recordId: string,
  operation: 'insert' | 'update' | 'delete',
  data: Record<string, unknown>
): Promise<void> {
  const db = await getDatabase();
  const id = generateId();
  const now = getCurrentTimestamp();

  try {
    await db.runAsync(
      `INSERT INTO sync_queue (id, table_name, record_id, operation, data, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, tableName, recordId, operation, JSON.stringify(data), now]
    );
  } catch (error) {
    console.error('SQLITE ADD TO SYNC QUEUE ERROR:', error);
    throw error;
  }
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    table_name: string;
    record_id: string;
    operation: string;
    data: string;
    attempts: number;
    last_error: string | null;
    created_at: string;
  }>('SELECT * FROM sync_queue ORDER BY created_at ASC');

  return rows.map((row) => ({
    id: row.id,
    tableName: row.table_name,
    recordId: row.record_id,
    operation: row.operation as 'insert' | 'update' | 'delete',
    data: JSON.parse(row.data),
    attempts: row.attempts,
    lastError: row.last_error,
    createdAt: row.created_at,
  }));
}

export async function removeSyncQueueItem(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM sync_queue WHERE id = ?', [id]);
}

export async function updateSyncQueueItemError(
  id: string,
  error: string
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE sync_queue SET attempts = attempts + 1, last_error = ? WHERE id = ?',
    [error, id]
  );
}

export async function markRecordSynced(
  tableName: string,
  recordId: string
): Promise<void> {
  const db = await getDatabase();
  const now = getCurrentTimestamp();
  await db.runAsync(
    `UPDATE ${tableName} SET sync_status = 'synced', last_synced_at = ? WHERE id = ?`,
    [now, recordId]
  );
}

// ==================== STATS ====================

export async function getAllScoresWithEntryDate(): Promise<{ score: LocalScore; entryDate: string }[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    local_id: string;
    entry_id: string;
    dimension_id: string;
    score: number;
    reasoning: string;
    sync_status: string;
    last_synced_at: string | null;
    created_at: string;
    updated_at: string;
    entry_date: string;
  }>(
    `SELECT s.*, e.date as entry_date FROM scores s
     JOIN entries e ON s.entry_id = e.id
     ORDER BY e.date ASC`
  );

  return rows.map((row) => ({
    score: mapScoreRow(row),
    entryDate: row.entry_date,
  }));
}

export async function getEntryCount(): Promise<number> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM entries'
  );
  return result?.count ?? 0;
}

export async function getAverageScoreByDimension(
  dimensionId: string,
  days?: number
): Promise<number | null> {
  const db = await getDatabase();
  let query = `
    SELECT AVG(s.score) as avg_score
    FROM scores s
    JOIN entries e ON s.entry_id = e.id
    WHERE s.dimension_id = ?
  `;
  const params: (string | number)[] = [dimensionId];

  if (days !== undefined) {
    query += ` AND e.date >= date('now', '-' || ? || ' days')`;
    params.push(days);
  }

  const result = await db.getFirstAsync<{ avg_score: number | null }>(query, params);
  return result?.avg_score ?? null;
}
