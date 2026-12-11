import type {
  ActiveRoundState,
  ChaosEventId,
  CompletedRoundSummary,
  DetectiveCheck,
  GameConfig,
  GameSession,
  Player,
  UsedWordHistory,
  WordEntry,
  WordPack
} from '../types/game';
import { getTournamentTargetRounds, SCHEMA_VERSION } from './constants';
import { assignRolesForRound } from './roleAssignment';
import {
  applyOutcomeToScoreboard,
  createInitialScoreboard,
  evaluateRoundOutcome,
  isWordGuessCorrect
} from './scoringEngine';
import { assertTransition } from './stateMachine';
import { calculateVoteTallies, submitSecretBallot } from './votingEngine';
import { markWordUsed, selectWordFairly } from './wordEngine';

export function createGameSession(
  players: Player[],
  config: GameConfig
): GameSession {
  const now = new Date().toISOString();
  return {
    id: `session_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    schemaVersion: SCHEMA_VERSION,
    status: 'active',
    phase: 'SETUP',
    players,
    config,
    currentRound: null,
    scoreboard: createInitialScoreboard(players),
    roundHistory: [],
    targetRounds: getTournamentTargetRounds(config.tournamentFormat),
    createdAt: now,
    updatedAt: now
  };
}

export interface StartRoundInput {
  session: GameSession;
  builtInWords: WordEntry[];
  customPacks: WordPack[];
  categoryNamesById: Record<string, string>;
  usedHistory: UsedWordHistory;
  rng?: () => number;
  forcedChaosEvent?: ChaosEventId | null;
}

export interface StartRoundOutput {
  session: GameSession;
  updatedHistory: UsedWordHistory;
}

export function startNewRound({
  session,
  builtInWords,
  customPacks,
  categoryNamesById,
  usedHistory,
  rng = Math.random,
  forcedChaosEvent
}: StartRoundInput): StartRoundOutput {
  const nextPhase = assertTransition(session.phase, 'ROLE_HANDOFF');
  const picked = selectWordFairly(
    session.config.selectedCategoryIds,
    session.config.selectedCustomPackIds,
    builtInWords,
    customPacks,
    usedHistory,
    session.config.difficulty,
    rng
  );

  if (!picked) {
    throw new Error('WORD_DECK_EXHAUSTED');
  }

  const categoryName =
    categoryNamesById[picked.deckId] ??
    customPacks.find((p) => p.id === picked.deckId)?.name ??
    'General';

  const roundNumber = session.roundHistory.length + 1;
  const distribution = assignRolesForRound(
    session.players,
    session.config,
    picked.word,
    categoryName,
    rng,
    forcedChaosEvent
  );

  const activeRound: ActiveRoundState = {
    roundNumber,
    wordEntry: picked.word,
    categoryName,
    assignments: distribution.assignments,
    chaosEvent: distribution.chaosEvent,
    activeModifier: distribution.activeModifier,
    handoffOrder: distribution.handoffOrder,
    currentHandoffIndex: 0,
    detectiveCheck: null,
    speakerOrder: distribution.speakerOrder,
    currentSpeakerIndex: 0,
    currentClueRound: 1,
    eligibleCandidates: session.players.map((p) => p.id),
    ballots: [],
    currentVoterIndex: 0,
    runoffRound: 0,
    voteTallies: {},
    eliminatedPlayerId: null,
    outcome: null,
    scored: false,
    drawingStrokes: []
  };

  const updatedHistory = markWordUsed(usedHistory, picked.deckId, picked.word.id);

  return {
    session: {
      ...session,
      phase: nextPhase,
      currentRound: activeRound,
      updatedAt: new Date().toISOString()
    },
    updatedHistory
  };
}

export function openRoleReveal(session: GameSession): GameSession {
  const nextPhase = assertTransition(session.phase, 'ROLE_REVEAL');
  return {
    ...session,
    phase: nextPhase,
    updatedAt: new Date().toISOString()
  };
}

export function completeCurrentPlayerRoleReveal(session: GameSession): GameSession {
  const round = session.currentRound;
  if (!round) throw new Error('No active round.');

  const nextIndex = round.currentHandoffIndex + 1;
  if (nextIndex < round.handoffOrder.length) {
    const nextPhase = assertTransition(session.phase, 'ROLE_HANDOFF');
    return {
      ...session,
      phase: nextPhase,
      currentRound: {
        ...round,
        currentHandoffIndex: nextIndex
      },
      updatedAt: new Date().toISOString()
    };
  }

  // All players have seen their roles. Check if Detective is in play.
  const hasDetective = Object.values(round.assignments).some((a) => a.role === 'detective');
  if (hasDetective && !round.detectiveCheck) {
    const nextPhase = assertTransition(session.phase, 'DETECTIVE_HANDOFF');
    return {
      ...session,
      phase: nextPhase,
      updatedAt: new Date().toISOString()
    };
  }

  const nextPhase = assertTransition(session.phase, 'CLUE_CIRCLE');
  return {
    ...session,
    phase: nextPhase,
    updatedAt: new Date().toISOString()
  };
}

export function openDetectivePeek(session: GameSession): GameSession {
  const nextPhase = assertTransition(session.phase, 'DETECTIVE_PEEK');
  return {
    ...session,
    phase: nextPhase,
    updatedAt: new Date().toISOString()
  };
}

export function performDetectiveInvestigation(
  session: GameSession,
  detectiveId: string,
  targetId: string
): GameSession {
  const round = session.currentRound;
  if (!round) throw new Error('No active round.');
  if (round.detectiveCheck) {
    throw new Error('Detective has already used their investigation this round.');
  }
  const detectiveAssignment = round.assignments[detectiveId];
  if (!detectiveAssignment || detectiveAssignment.role !== 'detective') {
    throw new Error('Only the Detective can perform an investigation.');
  }
  if (detectiveId === targetId) {
    throw new Error('Detective must investigate another player.');
  }
  const targetAssignment = round.assignments[targetId];
  if (!targetAssignment) {
    throw new Error('Target player not found.');
  }

  const alignment: DetectiveCheck['alignment'] =
    targetAssignment.role === 'detective' ? 'civilian' : targetAssignment.role;

  const check: DetectiveCheck = {
    detectiveId,
    targetId,
    alignment,
    timestamp: new Date().toISOString()
  };

  return {
    ...session,
    currentRound: {
      ...round,
      detectiveCheck: check
    },
    updatedAt: new Date().toISOString()
  };
}

export function finishDetectivePhase(session: GameSession): GameSession {
  const nextPhase = assertTransition(session.phase, 'CLUE_CIRCLE');
  return {
    ...session,
    phase: nextPhase,
    updatedAt: new Date().toISOString()
  };
}

export function addDrawingStroke(
  session: GameSession,
  playerId: string,
  points: Array<{ x: number; y: number }>,
  color: string
): GameSession {
  const round = session.currentRound;
  if (!round || points.length === 0) return session;
  return {
    ...session,
    currentRound: {
      ...round,
      drawingStrokes: [...round.drawingStrokes, { playerId, points, color }]
    },
    updatedAt: new Date().toISOString()
  };
}

export function advanceClueSpeaker(session: GameSession): GameSession {
  const round = session.currentRound;
  if (!round) throw new Error('No active round.');

  const nextSpeakerIdx = round.currentSpeakerIndex + 1;
  if (nextSpeakerIdx < round.speakerOrder.length) {
    const nextPhase = assertTransition(session.phase, 'CLUE_CIRCLE');
    return {
      ...session,
      phase: nextPhase,
      currentRound: {
        ...round,
        currentSpeakerIndex: nextSpeakerIdx
      },
      updatedAt: new Date().toISOString()
    };
  }

  if (round.currentClueRound < session.config.clueRounds) {
    const nextPhase = assertTransition(session.phase, 'CLUE_CIRCLE');
    return {
      ...session,
      phase: nextPhase,
      currentRound: {
        ...round,
        currentClueRound: round.currentClueRound + 1,
        currentSpeakerIndex: 0
      },
      updatedAt: new Date().toISOString()
    };
  }

  const nextPhase = assertTransition(session.phase, 'DISCUSSION');
  return {
    ...session,
    phase: nextPhase,
    updatedAt: new Date().toISOString()
  };
}

export function startVotingPhase(session: GameSession): GameSession {
  const round = session.currentRound;
  if (!round) throw new Error('No active round.');
  const nextPhase = assertTransition(session.phase, 'VOTING');
  return {
    ...session,
    phase: nextPhase,
    currentRound: {
      ...round,
      eligibleCandidates: session.players.map((p) => p.id),
      ballots: [],
      currentVoterIndex: 0,
      runoffRound: 0,
      voteTallies: {},
      eliminatedPlayerId: null
    },
    updatedAt: new Date().toISOString()
  };
}

export function submitConsensusSuspect(
  session: GameSession,
  targetId: string
): GameSession {
  const round = session.currentRound;
  if (!round) throw new Error('No active round.');
  if (session.phase !== 'VOTING' && session.phase !== 'TIE_BREAK') {
    throw new Error(`Cannot submit consensus vote in phase ${session.phase}`);
  }
  if (!round.eligibleCandidates.includes(targetId)) {
    throw new Error('Selected suspect is not an eligible candidate.');
  }

  const tallies: Record<string, number> = {};
  for (const cid of round.eligibleCandidates) {
    tallies[cid] = cid === targetId ? session.players.length : 0;
  }

  const nextPhase = assertTransition(session.phase, 'ROLE_REVEAL_RESULTS');
  return {
    ...session,
    phase: nextPhase,
    currentRound: {
      ...round,
      voteTallies: tallies,
      eliminatedPlayerId: targetId
    },
    updatedAt: new Date().toISOString()
  };
}

export function castSecretBallotAndAdvance(
  session: GameSession,
  voterId: string,
  targetId: string
): GameSession {
  const round = session.currentRound;
  if (!round) throw new Error('No active round.');
  if (session.phase !== 'VOTING' && session.phase !== 'TIE_BREAK') {
    throw new Error(`Cannot submit secret ballot in phase ${session.phase}`);
  }

  const validVoterIds = session.players.map((p) => p.id);
  const updatedBallots = submitSecretBallot(
    round.ballots,
    voterId,
    targetId,
    round.eligibleCandidates,
    validVoterIds
  );

  const nextVoterIndex = round.currentVoterIndex + 1;
  if (nextVoterIndex < session.players.length) {
    return {
      ...session,
      currentRound: {
        ...round,
        ballots: updatedBallots,
        currentVoterIndex: nextVoterIndex
      },
      updatedAt: new Date().toISOString()
    };
  }

  // All ballots cast -> Tally!
  const result = calculateVoteTallies(updatedBallots, round.eligibleCandidates);
  if (result.isTie) {
    if (round.runoffRound < 2) {
      const nextPhase = assertTransition(session.phase, 'TIE_BREAK');
      return {
        ...session,
        phase: nextPhase,
        currentRound: {
          ...round,
          ballots: [],
          currentVoterIndex: 0,
          eligibleCandidates: result.topCandidates,
          runoffRound: round.runoffRound + 1,
          voteTallies: result.tallies
        },
        updatedAt: new Date().toISOString()
      };
    }

    // Repeated tie resolution -> No elimination
    const nextPhase = assertTransition(session.phase, 'ROLE_REVEAL_RESULTS');
    return {
      ...session,
      phase: nextPhase,
      currentRound: {
        ...round,
        ballots: updatedBallots,
        voteTallies: result.tallies,
        eliminatedPlayerId: null
      },
      updatedAt: new Date().toISOString()
    };
  }

  const nextPhase = assertTransition(session.phase, 'ROLE_REVEAL_RESULTS');
  return {
    ...session,
    phase: nextPhase,
    currentRound: {
      ...round,
      ballots: updatedBallots,
      voteTallies: result.tallies,
      eliminatedPlayerId: result.eliminatedPlayerId
    },
    updatedAt: new Date().toISOString()
  };
}

export function resolveRevealAndContinue(session: GameSession): GameSession {
  const round = session.currentRound;
  if (!round) throw new Error('No active round.');

  const elimId = round.eliminatedPlayerId;
  const elimRole = elimId ? round.assignments[elimId]?.role : null;

  // Mr. White dedicated guess mechanic
  if (elimId && elimRole === 'mr_white') {
    const nextPhase = assertTransition(session.phase, 'LAST_CHANCE_GUESS');
    return {
      ...session,
      phase: nextPhase,
      updatedAt: new Date().toISOString()
    };
  }

  // Imposter / Undercover Last-Chance Word Steal mechanic
  if (
    elimId &&
    (elimRole === 'imposter' || elimRole === 'undercover') &&
    session.config.lastChanceWordSteal &&
    round.chaosEvent !== 'all_imposters'
  ) {
    const nextPhase = assertTransition(session.phase, 'LAST_CHANCE_GUESS');
    return {
      ...session,
      phase: nextPhase,
      updatedAt: new Date().toISOString()
    };
  }

  return finalizeRoundAndScore(session, { guessText: null, timedOut: false });
}

export function submitLastChanceGuessAndFinalize(
  session: GameSession,
  guessText: string,
  timedOut = false
): GameSession {
  if (session.phase !== 'LAST_CHANCE_GUESS') {
    throw new Error(`Cannot submit last-chance guess in phase ${session.phase}`);
  }
  return finalizeRoundAndScore(session, { guessText, timedOut });
}

function finalizeRoundAndScore(
  session: GameSession,
  guessInfo: { guessText: string | null; timedOut: boolean }
): GameSession {
  const round = session.currentRound;
  if (!round) throw new Error('No active round.');

  // Idempotency guard: never score the same round twice
  if (round.scored && round.outcome) {
    const nextPhase = assertTransition(session.phase, 'ROUND_RESULTS');
    return {
      ...session,
      phase: nextPhase,
      updatedAt: new Date().toISOString()
    };
  }

  const elimId = round.eliminatedPlayerId;
  const elimRole = elimId ? round.assignments[elimId]?.role : null;

  const isMrWhite = elimId !== null && elimRole === 'mr_white';
  const isWordSteal =
    elimId !== null &&
    (elimRole === 'imposter' || elimRole === 'undercover') &&
    session.config.lastChanceWordSteal &&
    round.chaosEvent !== 'all_imposters';

  const guessValid =
    !guessInfo.timedOut &&
    guessInfo.guessText !== null &&
    isWordGuessCorrect(guessInfo.guessText, round.wordEntry.word);

  const outcome = evaluateRoundOutcome({
    players: session.players,
    assignments: round.assignments,
    chaosEvent: round.chaosEvent,
    eliminatedPlayerId: elimId,
    wasTieNoElimination: elimId === null,
    wordStealEligiblePlayerId: isWordSteal ? elimId : null,
    wordStealAttempted: isWordSteal,
    wordStealSuccess: isWordSteal && guessValid,
    wordStealGuess: isWordSteal ? guessInfo.guessText : null,
    mrWhiteGuessAttempted: isMrWhite,
    mrWhiteGuessSuccess: isMrWhite && guessValid,
    mrWhiteGuess: isMrWhite ? guessInfo.guessText : null
  });

  const nextScoreboard = applyOutcomeToScoreboard(
    session.scoreboard,
    round.assignments,
    outcome,
    round.chaosEvent,
    round.detectiveCheck
  );

  const summary: CompletedRoundSummary = {
    roundNumber: round.roundNumber,
    word: round.wordEntry.word,
    decoyWord: round.wordEntry.decoyWord,
    categoryName: round.categoryName,
    chaosEvent: round.chaosEvent,
    activeModifier: round.activeModifier,
    assignments: round.assignments,
    voteTallies: round.voteTallies,
    outcome
  };

  const nextPhase = assertTransition(session.phase, 'ROUND_RESULTS');
  const nextHistory = [...session.roundHistory, summary];

  return {
    ...session,
    phase: nextPhase,
    currentRound: {
      ...round,
      outcome,
      scored: true
    },
    scoreboard: nextScoreboard,
    roundHistory: nextHistory,
    updatedAt: new Date().toISOString()
  };
}

export function isTournamentComplete(session: GameSession): boolean {
  if (session.targetRounds === null) return false;
  return session.roundHistory.length >= session.targetRounds;
}

export function completeTournament(session: GameSession): GameSession {
  const nextPhase = assertTransition(session.phase, 'TOURNAMENT_RESULTS');
  return {
    ...session,
    status: 'completed',
    phase: nextPhase,
    updatedAt: new Date().toISOString()
  };
}
