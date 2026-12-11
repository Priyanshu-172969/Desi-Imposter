import type {
  ChaosEventId,
  GameConfig,
  Player,
  RoleAssignment,
  RoleType,
  RoundModifierId,
  WordEntry
} from '../types/game';
import { CHAOS_EVENTS, ROUND_MODIFIERS } from './constants';

export function fisherYatesShuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function rollChaosEvent(
  config: GameConfig,
  playerCount: number,
  rng: () => number = Math.random
): ChaosEventId | null {
  if (config.mode !== 'chaos' || config.chaosProbability <= 0) {
    return null;
  }
  const roll = rng() * 100;
  if (roll >= config.chaosProbability) {
    return null;
  }

  const allIds = Object.keys(CHAOS_EVENTS) as ChaosEventId[];
  const eligible = allIds.filter((id) => {
    if (id === 'double_agents' && playerCount < 5) return false;
    return true;
  });

  if (eligible.length === 0) return null;
  return eligible[Math.floor(rng() * eligible.length)];
}

export function selectRoundModifier(
  config: GameConfig,
  chaosEvent: ChaosEventId | null,
  rng: () => number = Math.random
): RoundModifierId | null {
  // Avoid stacking conflicting chaos clue rules with modifiers
  if (
    chaosEvent &&
    ['reverse_clues', 'silent_round', 'one_word_only', 'forbidden_clues'].includes(chaosEvent)
  ) {
    return null;
  }

  const compatible = config.enabledModifiers.filter((id) =>
    ROUND_MODIFIERS[id]?.compatibleModes.includes(config.mode)
  );

  if (compatible.length === 0) {
    if (config.randomizeModifier) {
      const pool = (Object.keys(ROUND_MODIFIERS) as RoundModifierId[]).filter((id) =>
        ROUND_MODIFIERS[id].compatibleModes.includes(config.mode)
      );
      if (pool.length === 0) return null;
      return pool[Math.floor(rng() * pool.length)];
    }
    return null;
  }

  return compatible[Math.floor(rng() * compatible.length)];
}

function getHintFields(
  config: GameConfig,
  categoryName: string,
  wordEntry: WordEntry
): { categoryName: string | null; vagueHint: string | null } {
  switch (config.hintAssistance) {
    case 'hardcore':
      return { categoryName: null, vagueHint: null };
    case 'standard':
      return { categoryName, vagueHint: null };
    case 'assisted':
      return { categoryName, vagueHint: wordEntry.vagueHint };
  }
}

export interface RoleDistributionResult {
  assignments: Record<string, RoleAssignment>;
  speakerOrder: string[];
  handoffOrder: string[];
  chaosEvent: ChaosEventId | null;
  activeModifier: RoundModifierId | null;
  hasDetective: boolean;
}

export function assignRolesForRound(
  players: Player[],
  config: GameConfig,
  wordEntry: WordEntry,
  categoryName: string,
  rng: () => number = Math.random,
  forcedChaosEvent?: ChaosEventId | null
): RoleDistributionResult {
  if (players.length < 3) {
    throw new Error('Cannot assign roles with fewer than 3 players.');
  }

  const chaosEvent =
    forcedChaosEvent !== undefined ? forcedChaosEvent : rollChaosEvent(config, players.length, rng);
  const activeModifier = selectRoundModifier(config, chaosEvent, rng);

  const showTaboo =
    config.tabooMode ||
    activeModifier === 'forbidden_words' ||
    chaosEvent === 'forbidden_clues';

  const hintInfo = getHintFields(config, categoryName, wordEntry);
  const shuffledIds = fisherYatesShuffle(
    players.map((p) => p.id),
    rng
  );

  const assignments: Record<string, RoleAssignment> = {};

  const makeAssignment = (playerId: string, role: RoleType): RoleAssignment => {
    switch (role) {
      case 'imposter':
        return {
          playerId,
          role: 'imposter',
          secretWord: null,
          categoryName: hintInfo.categoryName,
          vagueHint: hintInfo.vagueHint,
          tabooWords: [], // Never leak taboo words to Imposter
          isImposterTeam: true,
          displayAsCivilianCard: false
        };
      case 'mr_white':
        return {
          playerId,
          role: 'mr_white',
          secretWord: null,
          categoryName: hintInfo.categoryName,
          vagueHint: null,
          tabooWords: [],
          isImposterTeam: false,
          displayAsCivilianCard: false
        };
      case 'undercover':
        return {
          playerId,
          role: 'undercover',
          secretWord: wordEntry.decoyWord,
          categoryName,
          vagueHint: null,
          tabooWords: showTaboo ? wordEntry.tabooWords : [],
          isImposterTeam: true,
          displayAsCivilianCard: true // Never expose Undercover label on secret card
        };
      case 'jester':
        return {
          playerId,
          role: 'jester',
          secretWord: wordEntry.word,
          categoryName,
          vagueHint: null,
          tabooWords: showTaboo ? wordEntry.tabooWords : [],
          isImposterTeam: false,
          displayAsCivilianCard: false
        };
      case 'detective':
        return {
          playerId,
          role: 'detective',
          secretWord: wordEntry.word,
          categoryName,
          vagueHint: null,
          tabooWords: showTaboo ? wordEntry.tabooWords : [],
          isImposterTeam: false,
          displayAsCivilianCard: false
        };
      case 'civilian':
      default:
        return {
          playerId,
          role: 'civilian',
          secretWord: wordEntry.word,
          categoryName,
          vagueHint: null,
          tabooWords: showTaboo ? wordEntry.tabooWords : [],
          isImposterTeam: false,
          displayAsCivilianCard: true
        };
    }
  };

  if (chaosEvent === 'all_imposters') {
    for (const id of shuffledIds) {
      assignments[id] = makeAssignment(id, 'imposter');
    }
  } else if (chaosEvent === 'zero_imposters') {
    for (const id of shuffledIds) {
      assignments[id] = makeAssignment(id, 'civilian');
    }
  } else {
    let cursor = 0;

    if (config.mode === 'undercover') {
      const ucCount = Math.min(config.undercoverCount, Math.max(1, players.length - 2));
      for (let i = 0; i < ucCount && cursor < shuffledIds.length; i++) {
        assignments[shuffledIds[cursor++]] = makeAssignment(shuffledIds[cursor - 1], 'undercover');
      }
      const impCount = Math.min(config.imposterCount, Math.max(0, players.length - cursor - 2));
      for (let i = 0; i < impCount && cursor < shuffledIds.length; i++) {
        assignments[shuffledIds[cursor++]] = makeAssignment(shuffledIds[cursor - 1], 'imposter');
      }
    } else {
      const targetImposters =
        chaosEvent === 'double_agents' && players.length >= 5
          ? 2
          : Math.min(config.imposterCount, Math.max(1, Math.floor((players.length - 1) / 2)));

      for (let i = 0; i < targetImposters && cursor < shuffledIds.length; i++) {
        assignments[shuffledIds[cursor++]] = makeAssignment(shuffledIds[cursor - 1], 'imposter');
      }
    }

    // Assign eligible special roles only if players >= 5 and at least 1 civilian remains
    const specialAllowed =
      players.length >= 5 && !(chaosEvent && CHAOS_EVENTS[chaosEvent].disablesSpecialRoles);

    if (specialAllowed) {
      for (const special of config.specialRoles) {
        if (shuffledIds.length - cursor <= 1) {
          break; // Keep at least 1 ordinary civilian
        }
        const pid = shuffledIds[cursor++];
        assignments[pid] = makeAssignment(pid, special);
      }
    }

    // Remaining players are Civilians
    while (cursor < shuffledIds.length) {
      const pid = shuffledIds[cursor++];
      assignments[pid] = makeAssignment(pid, 'civilian');
    }
  }

  // Speaker order: start with shuffled seating/order
  const speakerOrder = fisherYatesShuffle(
    players.map((p) => p.id),
    rng
  );

  if (
    config.preventImposterFirst &&
    chaosEvent !== 'random_speaker' &&
    chaosEvent !== 'all_imposters'
  ) {
    const firstSafeIdx = speakerOrder.findIndex((pid) => {
      const r = assignments[pid].role;
      return r !== 'imposter' && r !== 'mr_white' && r !== 'undercover';
    });
    if (firstSafeIdx > 0) {
      [speakerOrder[0], speakerOrder[firstSafeIdx]] = [
        speakerOrder[firstSafeIdx],
        speakerOrder[0]
      ];
    }
  }

  const hasDetective = Object.values(assignments).some((a) => a.role === 'detective');

  return {
    assignments,
    speakerOrder,
    handoffOrder: players.map((p) => p.id),
    chaosEvent,
    activeModifier,
    hasDetective
  };
}
