import { SCHEMA_VERSION } from '../engine/constants';
import { sanitizeText } from '../engine/validation';
import type { Difficulty, WordEntry, WordPack } from '../types/game';

export type AIProvider = 'gemini' | 'openai';

export interface AIGenerationResult {
  pack: WordPack;
  warnings: string[];
}

/**
 * Optional browser-side AI Word-Pack Generator.
 * API key is strictly held in memory during the call and NEVER persisted or hardcoded.
 */
export async function generateAIWordPack(params: {
  theme: string;
  provider: AIProvider;
  apiKey: string;
  wordCount?: number;
}): Promise<AIGenerationResult> {
  const cleanTheme = sanitizeText(params.theme);
  const cleanKey = params.apiKey.trim();
  const count = Math.min(35, Math.max(10, params.wordCount ?? 30));

  if (!cleanTheme) {
    throw new Error('Please enter a theme for the AI word pack.');
  }
  if (!cleanKey) {
    throw new Error('An API key is required for AI generation.');
  }

  const prompt = `Create a JSON object for a social deduction party game word pack themed "${cleanTheme}" with exactly ${count} unique entries.
Return strictly valid JSON matching this schema:
{
  "name": "${cleanTheme}",
  "description": "Short 1-line description",
  "words": [
    {
      "word": "Secret Word",
      "decoyWord": "Closely related decoy word (never identical)",
      "difficulty": "easy" | "medium" | "hard",
      "vagueHint": "Short vague hint without giving away the word",
      "tabooWords": ["word1", "word2", "word3"]
    }
  ]
}`;

  let rawText = '';

  if (params.provider === 'gemini') {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(cleanKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    if (!res.ok) {
      throw new Error(`Gemini API request failed (${res.status}). Verify your key and quota.`);
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  } else {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cleanKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'You output strict JSON word packs for a party game.' },
          { role: 'user', content: prompt }
        ]
      })
    });
    if (!res.ok) {
      throw new Error(`OpenAI API request failed (${res.status}). Verify your key and quota.`);
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    rawText = data.choices?.[0]?.message?.content ?? '';
  }

  let parsed: { name?: string; description?: string; words?: Array<Record<string, unknown>> };
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('The AI provider returned invalid JSON.');
  }

  if (!Array.isArray(parsed.words) || parsed.words.length === 0) {
    throw new Error('The AI response contained no words.');
  }

  const packId = `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const seen = new Set<string>();
  const warnings: string[] = [];
  const validDifficulties = new Set<Difficulty>(['easy', 'medium', 'hard']);
  const words: WordEntry[] = [];

  parsed.words.forEach((raw, idx) => {
    const word = typeof raw.word === 'string' ? sanitizeText(raw.word) : '';
    const decoy = typeof raw.decoyWord === 'string' ? sanitizeText(raw.decoyWord) : '';
    const diff = validDifficulties.has(raw.difficulty as Difficulty)
      ? (raw.difficulty as Difficulty)
      : 'medium';
    const hint =
      typeof raw.vagueHint === 'string' && raw.vagueHint.trim()
        ? sanitizeText(raw.vagueHint)
        : 'Related to ' + cleanTheme;
    const taboo = Array.isArray(raw.tabooWords)
      ? raw.tabooWords.filter((t): t is string => typeof t === 'string').map(sanitizeText).slice(0, 3)
      : [];

    if (!word || !decoy || word.toLowerCase() === decoy.toLowerCase()) {
      warnings.push(`Skipped entry #${idx + 1} due to missing or identical decoy.`);
      return;
    }
    if (seen.has(word.toLowerCase())) {
      warnings.push(`Skipped duplicate "${word}".`);
      return;
    }
    seen.add(word.toLowerCase());
    words.push({
      id: `${packId}_w${idx + 1}`,
      categoryId: packId,
      word,
      decoyWord: decoy,
      difficulty: diff,
      vagueHint: hint,
      tabooWords: taboo
    });
  });

  if (words.length === 0) {
    throw new Error('No valid words remained after schema validation.');
  }

  return {
    pack: {
      id: packId,
      name: sanitizeText(parsed.name || cleanTheme),
      description: sanitizeText(parsed.description || `AI-generated pack: ${cleanTheme}`),
      isCustom: true,
      schemaVersion: SCHEMA_VERSION,
      words,
      createdAt: now,
      updatedAt: now
    },
    warnings
  };
}
