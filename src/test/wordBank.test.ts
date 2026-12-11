import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../data/categories';
import { BUILT_IN_WORDS } from '../data/words';
import {
  countAvailableWords,
  getDeckStats,
  markWordUsed,
  resetDeckHistory,
  selectWordFairly
} from '../engine/wordEngine';
import type { UsedWordHistory } from '../types/game';

describe('Word Bank & Anti-Repetition Engine', () => {
  it('contains 20 categories and at least 600 unique curated word entries', () => {
    expect(CATEGORIES.length).toBe(20);
    expect(BUILT_IN_WORDS.length).toBeGreaterThanOrEqual(600);

    const ids = new Set<string>();
    const validCatIds = new Set(CATEGORIES.map((c) => c.id));

    for (const entry of BUILT_IN_WORDS) {
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);
      expect(validCatIds.has(entry.categoryId)).toBe(true);
      expect(entry.word.trim().length).toBeGreaterThan(0);
      expect(entry.decoyWord.trim().length).toBeGreaterThan(0);
      expect(entry.word.toLowerCase()).not.toBe(entry.decoyWord.toLowerCase());
      expect(['easy', 'medium', 'hard']).toContain(entry.difficulty);
      expect(entry.vagueHint.trim().length).toBeGreaterThan(0);
      expect(Array.isArray(entry.tabooWords)).toBe(true);
    }
  });

  it('never repeats words in a category until the deck is exhausted and resets cleanly', () => {
    let history: UsedWordHistory = {};
    const catId = 'indian-food';
    const total = getDeckStats(catId, BUILT_IN_WORDS, history).total;
    const seen = new Set<string>();

    for (let i = 0; i < total; i++) {
      const picked = selectWordFairly([catId], [], BUILT_IN_WORDS, [], history, 'mixed');
      expect(picked).not.toBeNull();
      expect(seen.has(picked!.word.id)).toBe(false);
      seen.add(picked!.word.id);
      history = markWordUsed(history, picked!.deckId, picked!.word.id);
    }

    expect(seen.size).toBe(total);
    expect(getDeckStats(catId, BUILT_IN_WORDS, history).exhausted).toBe(true);
    expect(selectWordFairly([catId], [], BUILT_IN_WORDS, [], history, 'mixed')).toBeNull();

    // Reset deck restores all words
    history = resetDeckHistory(history, catId);
    expect(getDeckStats(catId, BUILT_IN_WORDS, history).remaining).toBe(total);
  });

  it('selects fairly across multiple categories and skips exhausted ones', () => {
    let history: UsedWordHistory = {};
    const foodWords = BUILT_IN_WORDS.filter((w) => w.categoryId === 'indian-food');
    for (const w of foodWords) {
      history = markWordUsed(history, 'indian-food', w.id);
    }

    const available = countAvailableWords(
      ['indian-food', 'bollywood'],
      [],
      BUILT_IN_WORDS,
      [],
      history,
      'mixed'
    );
    const bollyCount = BUILT_IN_WORDS.filter((w) => w.categoryId === 'bollywood').length;
    expect(available).toBe(bollyCount);

    const pick = selectWordFairly(['indian-food', 'bollywood'], [], BUILT_IN_WORDS, [], history, 'mixed');
    expect(pick?.deckId).toBe('bollywood');
  });
});
