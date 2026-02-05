import { callGroqAPI, isGroqConfigured } from './client';
import {
  LocalEntry,
  LocalPromptAnswer,
  LocalDimension,
  GroqScoringResponse,
  GroqScoreResult,
} from '../../types';
import { GROQ_MODEL, GROQ_TEMPERATURE, GROQ_MAX_TOKENS } from '../../constants';

export async function scoreEntry(
  entry: LocalEntry,
  promptAnswers: LocalPromptAnswer[],
  dimensions: LocalDimension[],
  prompts: { id: string; question: string }[]
): Promise<GroqScoringResponse> {
  if (!isGroqConfigured()) {
    return {
      scores: [],
      error: 'Groq API not configured',
    };
  }

  if (dimensions.length === 0) {
    return {
      scores: [],
      error: 'No dimensions configured',
    };
  }

  const systemPrompt = buildSystemPrompt(dimensions);
  const userPrompt = buildUserPrompt(entry, promptAnswers, prompts, dimensions);

  try {
    const response = await callGroqAPI({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: GROQ_TEMPERATURE,
      max_tokens: GROQ_MAX_TOKENS,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return { scores: [], error: 'Empty response from Groq' };
    }

    const parsed = JSON.parse(content);
    return parseScores(parsed, dimensions);
  } catch (error) {
    return {
      scores: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

function buildSystemPrompt(dimensions: LocalDimension[]): string {
  const dimensionDescriptions = dimensions
    .map((d) => {
      return `### ${d.name}
Description: ${d.description}
Interpretation Guide:
${d.interpretationRules}`;
    })
    .join('\n\n');

  return `You are an AI assistant that analyzes journal entries and scores them across various life dimensions. Your task is to read a journal entry and provide scores from 0-10 for each dimension based on the content.

## Scoring Dimensions

${dimensionDescriptions}

## Instructions

1. Read the journal entry carefully, including any prompt responses
2. For each dimension, assign a score from 0 to 10 based on the interpretation guide
3. Provide a brief reasoning (1-2 sentences) explaining your score
4. If the entry doesn't contain relevant information for a dimension, use contextual clues or assign a neutral score (5) with reasoning
5. Be empathetic but objective in your assessment

## Response Format

Respond with a JSON object in this exact format:
{
  "scores": [
    {
      "dimension": "Dimension Name",
      "score": 7,
      "reasoning": "Brief explanation for the score"
    }
  ]
}`;
}

function buildUserPrompt(
  entry: LocalEntry,
  promptAnswers: LocalPromptAnswer[],
  prompts: { id: string; question: string }[],
  dimensions: LocalDimension[]
): string {
  let prompt = `## Journal Entry Date: ${entry.date}\n\n`;

  // Add prompt answers
  if (promptAnswers.length > 0) {
    prompt += '### Reflection Questions\n\n';
    for (const answer of promptAnswers) {
      const question = prompts.find((p) => p.id === answer.promptId);
      if (question && answer.answer.trim()) {
        prompt += `**Q: ${question.question}**\n${answer.answer}\n\n`;
      }
    }
  }

  // Add free-form content
  if (entry.content.trim()) {
    prompt += '### Free-form Entry\n\n';
    prompt += entry.content;
    prompt += '\n\n';
  }

  // Request scores for specific dimensions
  const dimensionNames = dimensions.map((d) => d.name).join(', ');
  prompt += `\nPlease score this entry for the following dimensions: ${dimensionNames}`;

  return prompt;
}

function parseScores(
  parsed: { scores?: Array<{ dimension: string; score: number; reasoning: string }> },
  dimensions: LocalDimension[]
): GroqScoringResponse {
  if (!parsed.scores || !Array.isArray(parsed.scores)) {
    return { scores: [], error: 'Invalid response format' };
  }

  const scores: GroqScoreResult[] = [];

  for (const scoreData of parsed.scores) {
    // Find matching dimension (case-insensitive)
    const dimension = dimensions.find(
      (d) => d.name.toLowerCase() === scoreData.dimension?.toLowerCase()
    );

    if (dimension) {
      // Clamp score to 0-10
      const score = Math.max(0, Math.min(10, Number(scoreData.score) || 5));

      scores.push({
        dimensionId: dimension.id,
        score,
        reasoning: scoreData.reasoning || 'No reasoning provided',
      });
    }
  }

  return { scores };
}

export function getEmptyScoresForDimensions(
  dimensions: LocalDimension[]
): GroqScoreResult[] {
  return dimensions.map((d) => ({
    dimensionId: d.id,
    score: 5,
    reasoning: 'Unable to score entry',
  }));
}
