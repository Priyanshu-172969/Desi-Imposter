import type {
  Difficulty,
  GameConfig,
  Player,
  WordEntry,
  WordPack
} from '../types/game';
import { SCHEMA_VERSION } from './constants';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function sanitizeText(input: string): string {
  return input.replace(/[<>]/g, '').trim();
}

export function validateSetup(
  players: Player[],
  config: GameConfig,
  availableWordCount: number
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Player count checks
  if (players.length < 3) {
    errors.push('At least 3 players are required to start a game.');
  }
  if (players.length > config.maxPlayers) {
    errors.push(`Maximum allowed players is ${config.maxPlayers}.`);
  }

  // 2. Player names & duplicates
  const seenNames = new Set<string>();
  for (const player of players) {
    const clean = player.name.trim();
    if (!clean) {
      errors.push('Every player must have a non-empty name.');
      break;
    }
    const lower = clean.toLowerCase();
    if (seenNames.has(lower)) {
      errors.push(`Duplicate player name detected: "${clean}". Each player must have a unique name.`);
    }
    seenNames.add(lower);
  }

  // 3. Role count & special role compatibility
  const specialCount = config.specialRoles.length;
  if (specialCount > 0 && players.length < 5) {
    errors.push('Special roles (Mr. White, Jester, Detective) require at least 5 players.');
  }

  if (config.mode === 'classic' || config.mode === 'chaos') {
    if (config.imposterCount < 1) {
      errors.push('At least 1 Imposter is required in this mode.');
    }
    const nonImposters = players.length - config.imposterCount;
    if (nonImposters <= config.imposterCount) {
      errors.push(
        `Too many Imposters (${config.imposterCount}) for ${players.length} players. Civilians must outnumber Imposters.`
      );
    }
    const ordinaryCivilians = players.length - config.imposterCount - specialCount;
    if (ordinaryCivilians < 1) {
      errors.push(
        'Too many special roles and Imposters combined. Leave at least 1 ordinary Civilian.'
      );
    }
    if (players.length >= 5 && ordinaryCivilians === 1 && specialCount > 1) {
      warnings.push('Only 1 ordinary Civilian will be in play; consider reducing special roles.');
    }
  } else if (config.mode === 'undercover') {
    if (config.undercoverCount < 1) {
      errors.push('Undercover mode requires at least 1 Undercover player.');
    }
    const totalDeceivers = config.undercoverCount + config.imposterCount;
    const nonDeceivers = players.length - totalDeceivers;
    if (nonDeceivers <= totalDeceivers) {
      errors.push(
        `Too many Undercover/Imposter roles (${totalDeceivers}) for ${players.length} players. Civilians must outnumber them.`
      );
    }
    const ordinaryCivilians = players.length - totalDeceivers - specialCount;
    if (ordinaryCivilians < 1) {
      errors.push('Not enough ordinary Civilians remaining with the selected special roles.');
    }
    if (players.length < 5 && config.undercoverCount > 1) {
      errors.push('Multiple Undercover players require at least 5 total players.');
    }
  }

  // 4. Category & word deck checks
  if (config.selectedCategoryIds.length === 0 && config.selectedCustomPackIds.length === 0) {
    errors.push('Select at least one word category or custom pack.');
  } else if (availableWordCount === 0) {
    errors.push('No unplayed words match your selected categories and difficulty. Reset a deck or add another category.');
  }

  // 5. Timers
  if (config.clueTimerSeconds < 5 || config.clueTimerSeconds > 120) {
    errors.push('Clue timer must be between 5 and 120 seconds.');
  }
  if (config.discussionTimerSeconds < 30 || config.discussionTimerSeconds > 600) {
    errors.push('Discussion timer must be between 30 and 600 seconds.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

export interface PackImportValidationResult {
  valid: boolean;
  pack: WordPack | null;
  errors: string[];
}

const VALID_DIFFICULTIES = new Set<Difficulty>(['easy', 'medium', 'hard']);

export function validateImportedWordPack(
  rawJson: string,
  existingPackNames: string[] = []
): PackImportValidationResult {
  const errors: string[] = [];
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      valid: false,
      pack: null,
      errors: ['Invalid JSON syntax. Please check the file or pasted JSON data.']
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      valid: false,
      pack: null,
      errors: ['Root JSON value must be a pack object.']
    };
  }

  const obj = parsed as Record<string, unknown>;

  if (typeof obj.schemaVersion === 'number' && obj.schemaVersion > SCHEMA_VERSION) {
    errors.push(
      `Incompatible schemaVersion ${obj.schemaVersion}. Maximum supported version is ${SCHEMA_VERSION}.`
    );
  }

  const name = typeof obj.name === 'string' ? sanitizeText(obj.name) : '';
  if (!name) {
    errors.push('Pack "name" is required and must be a non-empty string.');
  } else if (existingPackNames.some((n) => n.toLowerCase() === name.toLowerCase())) {
    errors.push(`A custom pack named "${name}" already exists. Rename it before importing.`);
  }

  const description =
    typeof obj.description === 'string' ? sanitizeText(obj.description) : 'Custom imported pack';

  if (!Array.isArray(obj.words) || obj.words.length === 0) {
    errors.push('Pack "words" must be a non-empty array of word objects.');
    return { valid: false, pack: null, errors };
  }

  const seenIds = new Set<string>();
  const seenWords = new Set<string>();
  const validatedWords: WordEntry[] = [];
  const packId =
    typeof obj.id === 'string' && obj.id.trim()
      ? sanitizeText(obj.id)
      : `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  obj.words.forEach((item, index) => {
    const prefix = `Word #${index + 1}`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      errors.push(`${prefix}: Entry must be an object.`);
      return;
    }
    const w = item as Record<string, unknown>;
    const id = typeof w.id === 'string' ? sanitizeText(w.id) : '';
    const word = typeof w.word === 'string' ? sanitizeText(w.word) : '';
    const decoyWord = typeof w.decoyWord === 'string' ? sanitizeText(w.decoyWord) : '';
    const difficulty = w.difficulty as Difficulty;
    const vagueHint = typeof w.vagueHint === 'string' ? sanitizeText(w.vagueHint) : '';

    if (!id) {
      errors.push(`${prefix}: Missing or empty "id".`);
    } else if (seenIds.has(id)) {
      errors.push(`${prefix}: Duplicate word id "${id}".`);
    } else {
      seenIds.add(id);
    }

    if (!word) {
      errors.push(`${prefix}: Missing or empty "word".`);
    } else if (seenWords.has(word.toLowerCase())) {
      errors.push(`${prefix}: Duplicate word "${word}".`);
    } else {
      seenWords.add(word.toLowerCase());
    }

    if (!decoyWord) {
      errors.push(`${prefix}: Missing or empty "decoyWord".`);
    } else if (word && decoyWord.toLowerCase() === word.toLowerCase()) {
      errors.push(`${prefix}: "decoyWord" must differ from "word" ("${word}").`);
    }

    if (!VALID_DIFFICULTIES.has(difficulty)) {
      errors.push(`${prefix}: Invalid difficulty "${String(w.difficulty)}". Must be easy, medium, or hard.`);
    }

    if (!vagueHint) {
      errors.push(`${prefix}: Missing or empty "vagueHint".`);
    }

    let tabooWords: string[] = [];
    if (w.tabooWords !== undefined) {
      if (!Array.isArray(w.tabooWords) || !w.tabooWords.every((t) => typeof t === 'string')) {
        errors.push(`${prefix}: "tabooWords" must be an array of strings.`);
      } else {
        tabooWords = w.tabooWords.map((t) => sanitizeText(t)).filter(Boolean);
      }
    }

    if (id && word && decoyWord && VALID_DIFFICULTIES.has(difficulty) && vagueHint) {
      validatedWords.push({
        id,
        categoryId: packId,
        word,
        decoyWord,
        difficulty,
        vagueHint,
        tabooWords
      });
    }
  });

  if (errors.length > 0) {
    return { valid: false, pack: null, errors };
  }

  const now = new Date().toISOString();
  return {
    valid: true,
    pack: {
      id: packId,
      name,
      description,
      isCustom: true,
      schemaVersion: SCHEMA_VERSION,
      words: validatedWords,
      createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
      updatedAt: now
    },
    errors: []
  };
}
