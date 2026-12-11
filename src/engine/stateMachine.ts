import type { GamePhase } from '../types/game';

/**
 * Explicit finite state machine transition table for Desi Imposter.
 * Prevents illegal phase jumps (e.g., submitting votes before voting begins).
 */
export const ALLOWED_TRANSITIONS: Record<GamePhase, GamePhase[]> = {
  IDLE: ['SETUP', 'ROLE_HANDOFF'],
  SETUP: ['IDLE', 'ROLE_HANDOFF'],
  ROLE_HANDOFF: ['ROLE_REVEAL', 'IDLE'],
  ROLE_REVEAL: ['ROLE_HANDOFF', 'DETECTIVE_HANDOFF', 'CLUE_CIRCLE', 'IDLE'],
  DETECTIVE_HANDOFF: ['DETECTIVE_PEEK', 'CLUE_CIRCLE', 'IDLE'],
  DETECTIVE_PEEK: ['CLUE_CIRCLE', 'IDLE'],
  CLUE_CIRCLE: ['CLUE_CIRCLE', 'DISCUSSION', 'VOTING', 'IDLE'],
  DISCUSSION: ['VOTING', 'IDLE'],
  VOTING: ['TIE_BREAK', 'ROLE_REVEAL_RESULTS', 'IDLE'],
  TIE_BREAK: ['TIE_BREAK', 'ROLE_REVEAL_RESULTS', 'IDLE'],
  ROLE_REVEAL_RESULTS: ['LAST_CHANCE_GUESS', 'ROUND_RESULTS', 'IDLE'],
  LAST_CHANCE_GUESS: ['ROUND_RESULTS', 'IDLE'],
  ROUND_RESULTS: ['ROLE_HANDOFF', 'TOURNAMENT_RESULTS', 'SETUP', 'IDLE'],
  TOURNAMENT_RESULTS: ['ROLE_HANDOFF', 'SETUP', 'IDLE']
};

export function canTransition(from: GamePhase, to: GamePhase): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(from: GamePhase, to: GamePhase): GamePhase {
  if (!canTransition(from, to)) {
    throw new Error(`Illegal game state transition: ${from} -> ${to}`);
  }
  return to;
}
