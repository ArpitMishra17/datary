import { scoreEntry } from './scoring';
import { upsertScore, getEnabledDimensions, getPromptAnswersByEntryId, getPrompts } from '../sqlite';
import { LocalEntry, LocalScore } from '../../types';
import { SCORE_DEBOUNCE_MS } from '../../constants';

interface QueueItem {
  entry: LocalEntry;
  timestamp: number;
}

class ScoringQueue {
  private queue: Map<string, QueueItem> = new Map();
  private processing: Set<string> = new Set();
  private timeouts: Map<string, NodeJS.Timeout> = new Map();

  async enqueue(entry: LocalEntry): Promise<void> {
    // Clear existing timeout for this entry
    const existingTimeout = this.timeouts.get(entry.id);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    // Add to queue with timestamp
    this.queue.set(entry.id, { entry, timestamp: Date.now() });

    // Set debounced processing
    const timeout = setTimeout(() => {
      this.processEntry(entry.id);
    }, SCORE_DEBOUNCE_MS);

    this.timeouts.set(entry.id, timeout);
  }

  private async processEntry(entryId: string): Promise<void> {
    const item = this.queue.get(entryId);
    if (!item) return;

    // Check if already processing
    if (this.processing.has(entryId)) return;

    this.processing.add(entryId);
    this.queue.delete(entryId);
    this.timeouts.delete(entryId);

    try {
      const [dimensions, promptAnswers, prompts] = await Promise.all([
        getEnabledDimensions(),
        getPromptAnswersByEntryId(entryId),
        getPrompts(),
      ]);

      if (dimensions.length === 0) {
        console.log('No enabled dimensions, skipping scoring');
        return;
      }

      const response = await scoreEntry(
        item.entry,
        promptAnswers,
        dimensions,
        prompts.map((p) => ({ id: p.id, question: p.question }))
      );

      if (response.error) {
        console.error('Scoring error:', response.error);
        return;
      }

      // Save scores to database
      for (const scoreResult of response.scores) {
        await upsertScore(
          entryId,
          scoreResult.dimensionId,
          scoreResult.score,
          scoreResult.reasoning
        );
      }

      console.log(`Scored entry ${entryId} with ${response.scores.length} dimensions`);
    } catch (error) {
      console.error('Error processing scoring queue:', error);
    } finally {
      this.processing.delete(entryId);
    }
  }

  async processAll(): Promise<void> {
    const entries = Array.from(this.queue.values());
    for (const item of entries) {
      await this.processEntry(item.entry.id);
    }
  }

  clear(): void {
    for (const timeout of this.timeouts.values()) {
      clearTimeout(timeout);
    }
    this.queue.clear();
    this.timeouts.clear();
  }

  isProcessing(entryId: string): boolean {
    return this.processing.has(entryId);
  }

  isPending(entryId: string): boolean {
    return this.queue.has(entryId);
  }
}

export const scoringQueue = new ScoringQueue();

export async function scoreEntryImmediately(entry: LocalEntry): Promise<LocalScore[]> {
  const [dimensions, promptAnswers, prompts] = await Promise.all([
    getEnabledDimensions(),
    getPromptAnswersByEntryId(entry.id),
    getPrompts(),
  ]);

  if (dimensions.length === 0) {
    return [];
  }

  const response = await scoreEntry(
    entry,
    promptAnswers,
    dimensions,
    prompts.map((p) => ({ id: p.id, question: p.question }))
  );

  if (response.error) {
    throw new Error(response.error);
  }

  const scores: LocalScore[] = [];
  for (const scoreResult of response.scores) {
    const score = await upsertScore(
      entry.id,
      scoreResult.dimensionId,
      scoreResult.score,
      scoreResult.reasoning
    );
    scores.push(score);
  }

  return scores;
}
