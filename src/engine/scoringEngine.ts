import type {
  AwardItem,
  ChaosEventId,
  CompletedRoundSummary,
  DetectiveCheck,
  Player,
  RoleAssignment,
  RoundOutcome,
  ScoreRecord
} from '../types/game';

export function normalizeGuess(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function isWordGuessCorrect(guess: string, secretWord: string): boolean {
  const cleanGuess = normalizeGuess(guess);
  const cleanSecret = normalizeGuess(secretWord);
  return cleanGuess.length > 0 && cleanGuess === cleanSecret;
}

export function createInitialScoreboard(players: Player[]): Record<string, ScoreRecord> {
  const board: Record<string, ScoreRecord> = {};
  for (const p of players) {
    board[p.id] = {
      playerId: p.id,
      points: 0,
      wins: 0,
      imposterRounds: 0,
      imposterEscapes: 0,
      timesSuspected: 0,
      jesterWins: 0,
      mrWhiteWins: 0,
      wordSteals: 0,
      detectiveHits: 0,
      chaosWins: 0
    };
  }
  return board;
}

export interface EvaluateOutcomeParams {
  players: Player[];
  assignments: Record<string, RoleAssignment>;
  chaosEvent: ChaosEventId | null;
  eliminatedPlayerId: string | null;
  wasTieNoElimination: boolean;
  wordStealEligiblePlayerId: string | null;
  wordStealAttempted: boolean;
  wordStealSuccess: boolean;
  wordStealGuess: string | null;
  mrWhiteGuessAttempted: boolean;
  mrWhiteGuessSuccess: boolean;
  mrWhiteGuess: string | null;
}

export function evaluateRoundOutcome(params: EvaluateOutcomeParams): RoundOutcome {
  const {
    players,
    assignments,
    chaosEvent,
    eliminatedPlayerId,
    wasTieNoElimination,
    wordStealEligiblePlayerId,
    wordStealAttempted,
    wordStealSuccess,
    wordStealGuess,
    mrWhiteGuessAttempted,
    mrWhiteGuessSuccess,
    mrWhiteGuess
  } = params;

  const scoreDeltas: Record<string, number> = {};
  for (const p of players) {
    scoreDeltas[p.id] = 0;
  }

  const nameOf = (id: string | null) =>
    players.find((p) => p.id === id)?.name ?? 'Unknown';

  // 1. Chaos: All Imposters
  if (chaosEvent === 'all_imposters') {
    if (eliminatedPlayerId) {
      for (const p of players) {
        if (p.id !== eliminatedPlayerId) {
          scoreDeltas[p.id] = 2;
        }
      }
      return {
        winnerTeam: 'chaos_bluff',
        headline: 'Chaos Bluffers Prevail!',
        explanation: `${nameOf(eliminatedPlayerId)} was voted the least convincing bluffer. Every other player earns +2 Chaos Bluff points.`,
        eliminatedPlayerId,
        wasTieNoElimination,
        wordStealEligiblePlayerId: null,
        wordStealAttempted: false,
        wordStealSuccess: false,
        wordStealGuess: null,
        mrWhiteGuessAttempted: false,
        mrWhiteGuessSuccess: false,
        mrWhiteGuess: null,
        scoreDeltas
      };
    }

    for (const p of players) {
      scoreDeltas[p.id] = 1;
    }
    return {
      winnerTeam: 'chaos_bluff',
      headline: 'Everyone Bluffed Through!',
      explanation: 'All players were Imposters and survived the deadlock! +1 Chaos point each.',
      eliminatedPlayerId: null,
      wasTieNoElimination: true,
      wordStealEligiblePlayerId: null,
      wordStealAttempted: false,
      wordStealSuccess: false,
      wordStealGuess: null,
      mrWhiteGuessAttempted: false,
      mrWhiteGuessSuccess: false,
      mrWhiteGuess: null,
      scoreDeltas
    };
  }

  // 2. Chaos: Zero Imposters
  if (chaosEvent === 'zero_imposters') {
    if (!eliminatedPlayerId) {
      for (const p of players) {
        scoreDeltas[p.id] = 2;
      }
      return {
        winnerTeam: 'chaos_survival',
        headline: 'Zero Imposters — All Survived!',
        explanation: 'There was no Imposter and nobody was falsely eliminated! +2 points to all players.',
        eliminatedPlayerId: null,
        wasTieNoElimination,
        wordStealEligiblePlayerId: null,
        wordStealAttempted: false,
        wordStealSuccess: false,
        wordStealGuess: null,
        mrWhiteGuessAttempted: false,
        mrWhiteGuessSuccess: false,
        mrWhiteGuess: null,
        scoreDeltas
      };
    }

    for (const p of players) {
      scoreDeltas[p.id] = -1;
    }
    return {
      winnerTeam: 'none',
      headline: 'Paranoia Strikes!',
      explanation: `There was NO Imposter! Eliminating innocent ${nameOf(eliminatedPlayerId)} triggers a -1 Chaos penalty for everyone.`,
      eliminatedPlayerId,
      wasTieNoElimination: false,
      wordStealEligiblePlayerId: null,
      wordStealAttempted: false,
      wordStealSuccess: false,
      wordStealGuess: null,
      mrWhiteGuessAttempted: false,
      mrWhiteGuessSuccess: false,
      mrWhiteGuess: null,
      scoreDeltas
    };
  }

  // 3. Repeated voting tie -> No elimination (Imposters survive)
  if (!eliminatedPlayerId) {
    const imposterTeam = Object.values(assignments).filter((a) => a.isImposterTeam);
    for (const imp of imposterTeam) {
      scoreDeltas[imp.playerId] = 3;
    }
    return {
      winnerTeam: 'imposters',
      headline: 'Deadlock — Imposters Escape!',
      explanation: 'Repeated voting ties spared everyone. Surviving Imposters earn +3 points.',
      eliminatedPlayerId: null,
      wasTieNoElimination: true,
      wordStealEligiblePlayerId: null,
      wordStealAttempted: false,
      wordStealSuccess: false,
      wordStealGuess: null,
      mrWhiteGuessAttempted: false,
      mrWhiteGuessSuccess: false,
      mrWhiteGuess: null,
      scoreDeltas
    };
  }

  const eliminatedAssignment = assignments[eliminatedPlayerId];

  // 4. Jester voted out -> Solo win
  if (eliminatedAssignment?.role === 'jester') {
    scoreDeltas[eliminatedPlayerId] = 4;
    return {
      winnerTeam: 'jester',
      headline: `${nameOf(eliminatedPlayerId)} Was the Jester!`,
      explanation: `${nameOf(eliminatedPlayerId)} fooled everyone into voting them out and claims +4 solo points!`,
      eliminatedPlayerId,
      wasTieNoElimination: false,
      wordStealEligiblePlayerId: null,
      wordStealAttempted: false,
      wordStealSuccess: false,
      wordStealGuess: null,
      mrWhiteGuessAttempted: false,
      mrWhiteGuessSuccess: false,
      mrWhiteGuess: null,
      scoreDeltas
    };
  }

  // 5. Mr. White voted out
  if (eliminatedAssignment?.role === 'mr_white') {
    if (mrWhiteGuessSuccess) {
      scoreDeltas[eliminatedPlayerId] = 4;
      return {
        winnerTeam: 'mr_white',
        headline: 'Mr. White Cracked the Word!',
        explanation: `${nameOf(eliminatedPlayerId)} guessed the secret word correctly and steals a +4 solo victory!`,
        eliminatedPlayerId,
        wasTieNoElimination: false,
        wordStealEligiblePlayerId: null,
        wordStealAttempted: false,
        wordStealSuccess: false,
        wordStealGuess: null,
        mrWhiteGuessAttempted,
        mrWhiteGuessSuccess: true,
        mrWhiteGuess,
        scoreDeltas
      };
    }

    // Mr. White failed -> normal winning team rules apply (Imposters escaped elimination)
    const imposterTeam = Object.values(assignments).filter((a) => a.isImposterTeam);
    if (imposterTeam.length > 0) {
      for (const imp of imposterTeam) {
        scoreDeltas[imp.playerId] = 3;
      }
      return {
        winnerTeam: 'imposters',
        headline: 'Mr. White Missed — Imposters Survive!',
        explanation: `${nameOf(eliminatedPlayerId)} failed the final guess. Remaining Imposters win the round (+3 points).`,
        eliminatedPlayerId,
        wasTieNoElimination: false,
        wordStealEligiblePlayerId: null,
        wordStealAttempted: false,
        wordStealSuccess: false,
        wordStealGuess: null,
        mrWhiteGuessAttempted,
        mrWhiteGuessSuccess: false,
        mrWhiteGuess,
        scoreDeltas
      };
    }

    // Fallback if no imposter existed
    for (const a of Object.values(assignments)) {
      if (a.role === 'civilian' || a.role === 'detective') {
        scoreDeltas[a.playerId] = 2;
      }
    }
    return {
      winnerTeam: 'civilians',
      headline: 'Mr. White Stopped!',
      explanation: `${nameOf(eliminatedPlayerId)} failed to guess the secret word. Civilians earn +2 points.`,
      eliminatedPlayerId,
      wasTieNoElimination: false,
      wordStealEligiblePlayerId: null,
      wordStealAttempted: false,
      wordStealSuccess: false,
      wordStealGuess: null,
      mrWhiteGuessAttempted,
      mrWhiteGuessSuccess: false,
      mrWhiteGuess,
      scoreDeltas
    };
  }

  // 6. Imposter or Undercover caught
  if (eliminatedAssignment?.isImposterTeam) {
    if (wordStealSuccess && wordStealEligiblePlayerId) {
      const imposterTeam = Object.values(assignments).filter((a) => a.isImposterTeam);
      for (const imp of imposterTeam) {
        scoreDeltas[imp.playerId] = imp.playerId === wordStealEligiblePlayerId ? 5 : 3;
      }
      return {
        winnerTeam: 'imposters',
        headline: 'Last-Chance Word Steal!',
        explanation: `${nameOf(eliminatedPlayerId)} was caught, but nailed the secret word and stole the victory (+5 points)!`,
        eliminatedPlayerId,
        wasTieNoElimination: false,
        wordStealEligiblePlayerId,
        wordStealAttempted,
        wordStealSuccess: true,
        wordStealGuess,
        mrWhiteGuessAttempted: false,
        mrWhiteGuessSuccess: false,
        mrWhiteGuess: null,
        scoreDeltas
      };
    }

    for (const a of Object.values(assignments)) {
      if (a.role === 'civilian' || a.role === 'detective') {
        scoreDeltas[a.playerId] = 2;
      }
    }
    const label = eliminatedAssignment.role === 'undercover' ? 'Undercover Agent' : 'Imposter';
    return {
      winnerTeam: 'civilians',
      headline: `${label} Caught!`,
      explanation: `${nameOf(eliminatedPlayerId)} was exposed as the ${label}. Eligible Civilians earn +2 points.`,
      eliminatedPlayerId,
      wasTieNoElimination: false,
      wordStealEligiblePlayerId,
      wordStealAttempted,
      wordStealSuccess: false,
      wordStealGuess,
      mrWhiteGuessAttempted: false,
      mrWhiteGuessSuccess: false,
      mrWhiteGuess: null,
      scoreDeltas
    };
  }

  // 7. Innocent Civilian or Detective voted out -> Imposters win
  const imposterTeam = Object.values(assignments).filter((a) => a.isImposterTeam);
  for (const imp of imposterTeam) {
    scoreDeltas[imp.playerId] = 3;
  }
  return {
    winnerTeam: 'imposters',
    headline: 'Wrong Suspect Eliminated!',
    explanation: `${nameOf(eliminatedPlayerId)} was innocent! The Imposter team slips away with +3 points each.`,
    eliminatedPlayerId,
    wasTieNoElimination: false,
    wordStealEligiblePlayerId: null,
    wordStealAttempted: false,
    wordStealSuccess: false,
    wordStealGuess: null,
    mrWhiteGuessAttempted: false,
    mrWhiteGuessSuccess: false,
    mrWhiteGuess: null,
    scoreDeltas
  };
}

/**
 * Applies round outcome to scoreboard immutably.
 */
export function applyOutcomeToScoreboard(
  currentBoard: Record<string, ScoreRecord>,
  assignments: Record<string, RoleAssignment>,
  outcome: RoundOutcome,
  chaosEvent: ChaosEventId | null,
  detectiveCheck: DetectiveCheck | null
): Record<string, ScoreRecord> {
  const next: Record<string, ScoreRecord> = {};

  for (const [playerId, rec] of Object.entries(currentBoard)) {
    const assignment = assignments[playerId];
    const delta = outcome.scoreDeltas[playerId] ?? 0;
    const isImposterRole = Boolean(assignment?.isImposterTeam);
    const wasEliminated = outcome.eliminatedPlayerId === playerId;

    const wonRound =
      delta > 0 &&
      ((outcome.winnerTeam === 'civilians' &&
        (assignment?.role === 'civilian' || assignment?.role === 'detective')) ||
        (outcome.winnerTeam === 'imposters' && isImposterRole) ||
        (outcome.winnerTeam === 'jester' && assignment?.role === 'jester') ||
        (outcome.winnerTeam === 'mr_white' && assignment?.role === 'mr_white') ||
        outcome.winnerTeam === 'chaos_survival' ||
        outcome.winnerTeam === 'chaos_bluff');

    const escaped =
      isImposterRole &&
      outcome.winnerTeam === 'imposters' &&
      !outcome.wordStealSuccess;

    const detectiveHit =
      detectiveCheck?.detectiveId === playerId &&
      ['imposter', 'undercover', 'mr_white'].includes(detectiveCheck.alignment);

    next[playerId] = {
      playerId,
      points: Math.max(0, rec.points + delta),
      wins: rec.wins + (wonRound ? 1 : 0),
      imposterRounds: rec.imposterRounds + (isImposterRole ? 1 : 0),
      imposterEscapes: rec.imposterEscapes + (escaped ? 1 : 0),
      timesSuspected: rec.timesSuspected + (wasEliminated ? 1 : 0),
      jesterWins:
        rec.jesterWins +
        (outcome.winnerTeam === 'jester' && assignment?.role === 'jester' ? 1 : 0),
      mrWhiteWins:
        rec.mrWhiteWins +
        (outcome.winnerTeam === 'mr_white' && assignment?.role === 'mr_white' ? 1 : 0),
      wordSteals:
        rec.wordSteals +
        (outcome.wordStealSuccess && outcome.wordStealEligiblePlayerId === playerId ? 1 : 0),
      detectiveHits: rec.detectiveHits + (detectiveHit ? 1 : 0),
      chaosWins:
        rec.chaosWins +
        (chaosEvent && wonRound ? 1 : 0)
    };
  }

  return next;
}

export interface TournamentStandingResult {
  sortedPlayers: Array<{ player: Player; score: ScoreRecord }>;
  leaders: Player[];
  isTie: boolean;
  topScore: number;
}

export function getTournamentStandings(
  players: Player[],
  scoreboard: Record<string, ScoreRecord>
): TournamentStandingResult {
  const combined = players.map((player) => ({
    player,
    score: scoreboard[player.id] ?? {
      playerId: player.id,
      points: 0,
      wins: 0,
      imposterRounds: 0,
      imposterEscapes: 0,
      timesSuspected: 0,
      jesterWins: 0,
      mrWhiteWins: 0,
      wordSteals: 0,
      detectiveHits: 0,
      chaosWins: 0
    }
  }));

  combined.sort((a, b) => {
    if (b.score.points !== a.score.points) return b.score.points - a.score.points;
    if (b.score.wins !== a.score.wins) return b.score.wins - a.score.wins;
    return a.player.name.localeCompare(b.player.name);
  });

  const topScore = combined[0]?.score.points ?? 0;
  const leaders = combined
    .filter((item) => item.score.points === topScore)
    .map((item) => item.player);

  return {
    sortedPlayers: combined,
    leaders,
    isTie: leaders.length > 1,
    topScore
  };
}

/**
 * Generates data-driven awards from actual recorded session history.
 * Skips any award without qualifying evidence.
 */
export function generateSessionAwards(
  players: Player[],
  scoreboard: Record<string, ScoreRecord>,
  roundHistory: CompletedRoundSummary[]
): AwardItem[] {
  if (roundHistory.length === 0) return [];

  const awards: AwardItem[] = [];
  const usedPlayers = new Set<string>();
  const playerMap = new Map(players.map((p) => [p.id, p]));

  const pickBest = (
    metric: (rec: ScoreRecord) => number,
    minThreshold = 1,
    allowReuse = false
  ): { player: Player; rec: ScoreRecord; value: number } | null => {
    let best: { player: Player; rec: ScoreRecord; value: number } | null = null;
    for (const p of players) {
      if (!allowReuse && usedPlayers.has(p.id)) continue;
      const rec = scoreboard[p.id];
      if (!rec) continue;
      const val = metric(rec);
      if (val >= minThreshold && (!best || val > best.value)) {
        best = { player: p, rec, value: val };
      }
    }
    return best;
  };

  // 1. Smoothest Imposter / Best Liar
  const bestLiar = pickBest((r) => r.imposterEscapes, 1);
  if (bestLiar) {
    usedPlayers.add(bestLiar.player.id);
    awards.push({
      id: 'smoothest_imposter',
      title: 'Smoothest Imposter',
      titleHi: 'शातिर इम्पोस्टर',
      description: 'Evaded suspicion and escaped elimination as Imposter.',
      descriptionHi: 'इम्पोस्टर रहते हुए शक से बचकर जीत हासिल की।',
      playerId: bestLiar.player.id,
      playerName: bestLiar.player.name,
      playerAvatar: bestLiar.player.avatar,
      metricLabel: `${bestLiar.value} escape${bestLiar.value > 1 ? 's' : ''}`,
      icon: 'Mask'
    });
  }

  // 2. Perfect Bluff (Word Steal or Mr. White)
  const wordStealer = pickBest((r) => r.wordSteals + r.mrWhiteWins, 1);
  if (wordStealer) {
    usedPlayers.add(wordStealer.player.id);
    awards.push({
      id: 'perfect_bluff',
      title: 'Clutch Word Thief',
      titleHi: 'मास्टरमाइंड गेस',
      description: 'Pulled off a high-pressure secret word guess under the spotlight.',
      descriptionHi: 'दबाव के बीच गुप्त शब्द का सही अंदाज़ा लगाकर जीत चुराई।',
      playerId: wordStealer.player.id,
      playerName: wordStealer.player.name,
      playerAvatar: wordStealer.player.avatar,
      metricLabel: `${wordStealer.value} clutch steal${wordStealer.value > 1 ? 's' : ''}`,
      icon: 'Zap'
    });
  }

  // 3. Jester Supreme
  const jesterWinner = pickBest((r) => r.jesterWins, 1);
  if (jesterWinner) {
    usedPlayers.add(jesterWinner.player.id);
    awards.push({
      id: 'jester_supreme',
      title: 'Jester Supreme',
      titleHi: 'जोकर सुप्रीम',
      description: 'Masterfully baited the entire table into voting them out.',
      descriptionHi: 'पूरे ग्रुप को चालाकी से अपने खिलाफ वोट करने पर मजबूर किया।',
      playerId: jesterWinner.player.id,
      playerName: jesterWinner.player.name,
      playerAvatar: jesterWinner.player.avatar,
      metricLabel: `${jesterWinner.value} Jester win${jesterWinner.value > 1 ? 's' : ''}`,
      icon: 'Sparkles'
    });
  }

  // 4. Master Detective
  const detectiveStar = pickBest((r) => r.detectiveHits, 1);
  if (detectiveStar) {
    usedPlayers.add(detectiveStar.player.id);
    awards.push({
      id: 'master_detective',
      title: 'Master Detective',
      titleHi: 'मास्टर जासूस',
      description: 'Zeroed in on a hidden threat during private investigation.',
      descriptionHi: 'गुप्त जांच में असली संदिग्ध की सही पहचान की।',
      playerId: detectiveStar.player.id,
      playerName: detectiveStar.player.name,
      playerAvatar: detectiveStar.player.avatar,
      metricLabel: `${detectiveStar.value} hit${detectiveStar.value > 1 ? 's' : ''}`,
      icon: 'Search'
    });
  }

  // 5. Most Suspected Innocent (from actual round history)
  const innocentSuspectCounts: Record<string, number> = {};
  for (const round of roundHistory) {
    const elimId = round.outcome.eliminatedPlayerId;
    if (!elimId) continue;
    const role = round.assignments[elimId]?.role;
    if (role === 'civilian' || role === 'detective') {
      innocentSuspectCounts[elimId] = (innocentSuspectCounts[elimId] ?? 0) + 1;
    }
  }
  let topInnocentId: string | null = null;
  let topInnocentCount = 0;
  for (const [pid, count] of Object.entries(innocentSuspectCounts)) {
    if (!usedPlayers.has(pid) && count > topInnocentCount) {
      topInnocentId = pid;
      topInnocentCount = count;
    }
  }
  if (topInnocentId && playerMap.has(topInnocentId)) {
    const p = playerMap.get(topInnocentId)!;
    usedPlayers.add(p.id);
    awards.push({
      id: 'most_suspected_innocent',
      title: 'Most Suspected Innocent',
      titleHi: 'सबसे संदिग्ध निर्दोष',
      description: 'Falsely voted out while genuinely knowing the secret word.',
      descriptionHi: 'शब्द जानने के बावजूद निर्दोष होते हुए भी वोट आउट हुए।',
      playerId: p.id,
      playerName: p.name,
      playerAvatar: p.avatar,
      metricLabel: `${topInnocentCount} false ban${topInnocentCount > 1 ? 's' : ''}`,
      icon: 'AlertTriangle'
    });
  }

  // 6. Chaos Champion
  const chaosChamp = pickBest((r) => r.chaosWins, 1);
  if (chaosChamp) {
    usedPlayers.add(chaosChamp.player.id);
    awards.push({
      id: 'chaos_champion',
      title: 'Chaos Champion',
      titleHi: 'कैओस चैंपियन',
      description: 'Thrived when Chaos twisted the rules upside down.',
      descriptionHi: 'जब कैओस ने नियम पलटे, तब भी शानदार जीत दर्ज की।',
      playerId: chaosChamp.player.id,
      playerName: chaosChamp.player.name,
      playerAvatar: chaosChamp.player.avatar,
      metricLabel: `${chaosChamp.value} chaos win${chaosChamp.value > 1 ? 's' : ''}`,
      icon: 'Flame'
    });
  }

  // 7. The Survivor (highest total wins if not already awarded)
  const survivor = pickBest((r) => r.wins, 1);
  if (survivor) {
    usedPlayers.add(survivor.player.id);
    awards.push({
      id: 'the_survivor',
      title: 'The Survivor',
      titleHi: 'सर्वश्रेष्ठ खिलाड़ी',
      description: 'Consistent winner across the toughest rounds.',
      descriptionHi: 'कठिन राउंड्स में लगातार सबसे ज्यादा जीत दर्ज की।',
      playerId: survivor.player.id,
      playerName: survivor.player.name,
      playerAvatar: survivor.player.avatar,
      metricLabel: `${survivor.value} round win${survivor.value > 1 ? 's' : ''}`,
      icon: 'Trophy'
    });
  }

  return awards;
}
