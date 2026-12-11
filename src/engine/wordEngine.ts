import type {
  DifficultyFilter,
  UsedWordHistory,
  WordEntry,
  WordPack
} from '../types/game';

export interface DeckStats {
  deckId: string;
  total: number;
  used: number;
  remaining: number;
  exhausted: boolean;
  byDifficulty: Record<'easy' | 'medium' | 'hard', number>;
}

/**
 * Computes deck statistics for a given category/pack ID.
 */
export function getDeckStats(
  deckId: string,
  allWords: WordEntry[],
  usedHistory: UsedWordHistory,
  difficulty: DifficultyFilter = 'mixed'
): DeckStats {
  const pool = allWords.filter(
    (w) => w.categoryId === deckId && (difficulty === 'mixed' || w.difficulty === difficulty)
  );
  const usedSet = new Set(usedHistory[deckId] ?? []);
  const remaining = pool.filter((w) => !usedSet.has(w.id)).length;
  const used = pool.length - remaining;

  const byDifficulty = { easy: 0, medium: 0, hard: 0 };
  for (const w of pool) {
    byDifficulty[w.difficulty] += 1;
  }

  return {
    deckId,
    total: pool.length,
    used,
    remaining,
    exhausted: pool.length > 0 && remaining === 0,
    byDifficulty
  };
}

/**
 * Returns all unplayed words across selected built-in categories and custom packs.
 */
export function getAvailableWordsByDeck(
  selectedCategoryIds: string[],
  selectedCustomPackIds: string[],
  builtInWords: WordEntry[],
  customPacks: WordPack[],
  usedHistory: UsedWordHistory,
  difficulty: DifficultyFilter = 'mixed'
): Map<string, WordEntry[]> {
  const map = new Map<string, WordEntry[]>();

  for (const catId of selectedCategoryIds) {
    const usedSet = new Set(usedHistory[catId] ?? []);
    const available = builtInWords.filter(
      (w) =>
        w.categoryId === catId &&
        (difficulty === 'mixed' || w.difficulty === difficulty) &&
        !usedSet.has(w.id)
    );
    if (available.length > 0) {
      map.set(catId, available);
    }
  }

  for (const packId of selectedCustomPackIds) {
    const pack = customPacks.find((p) => p.id === packId);
    if (!pack) continue;
    const usedSet = new Set(usedHistory[packId] ?? []);
    const available = pack.words.filter(
      (w) => (difficulty === 'mixed' || w.difficulty === difficulty) && !usedSet.has(w.id)
    );
    if (available.length > 0) {
      map.set(packId, available);
    }
  }

  return map;
}

export function countAvailableWords(
  selectedCategoryIds: string[],
  selectedCustomPackIds: string[],
  builtInWords: WordEntry[],
  customPacks: WordPack[],
  usedHistory: UsedWordHistory,
  difficulty: DifficultyFilter = 'mixed'
): number {
  const map = getAvailableWordsByDeck(
    selectedCategoryIds,
    selectedCustomPackIds,
    builtInWords,
    customPacks,
    usedHistory,
    difficulty
  );
  let total = 0;
  for (const list of map.values()) {
    total += list.length;
  }
  return total;
}

/**
 * Fair mixed-category word selection:
 * 1. First picks uniformly at random among decks that still have unplayed words
 *    (so large categories do not drown out smaller categories).
 * 2. Then picks uniformly at random from the unplayed words in that deck.
 */
export function selectWordFairly(
  selectedCategoryIds: string[],
  selectedCustomPackIds: string[],
  builtInWords: WordEntry[],
  customPacks: WordPack[],
  usedHistory: UsedWordHistory,
  difficulty: DifficultyFilter = 'mixed',
  rng: () => number = Math.random
): { word: WordEntry; deckId: string } | null {
  const byDeck = getAvailableWordsByDeck(
    selectedCategoryIds,
    selectedCustomPackIds,
    builtInWords,
    customPacks,
    usedHistory,
    difficulty
  );

  const nonEmptyDecks = Array.from(byDeck.keys());
  if (nonEmptyDecks.length === 0) {
    return null;
  }

  const deckIndex = Math.floor(rng() * nonEmptyDecks.length);
  const chosenDeckId = nonEmptyDecks[deckIndex];
  const deckWords = byDeck.get(chosenDeckId)!;
  const wordIndex = Math.floor(rng() * deckWords.length);

  return {
    word: deckWords[wordIndex],
    deckId: chosenDeckId
  };
}

/**
 * Marks a word as used in its deck immutably.
 */
export function markWordUsed(
  history: UsedWordHistory,
  deckId: string,
  wordId: string
): UsedWordHistory {
  const current = history[deckId] ?? [];
  if (current.includes(wordId)) {
    return history;
  }
  return {
    ...history,
    [deckId]: [...current, wordId]
  };
}

export function resetDeckHistory(history: UsedWordHistory, deckId: string): UsedWordHistory {
  const next = { ...history };
  delete next[deckId];
  return next;
}
