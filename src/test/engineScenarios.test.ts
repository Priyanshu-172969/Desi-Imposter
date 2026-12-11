import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../data/categories';
import { BUILT_IN_WORDS } from '../data/words';
import { createDefaultGameConfig } from '../engine/constants';
import {
  advanceClueSpeaker,
  castSecretBallotAndAdvance,
  completeCurrentPlayerRoleReveal,
  completeTournament,
  createGameSession,
  finishDetectivePhase,
  isTournamentComplete,
  openDetectivePeek,
  openRoleReveal,
  performDetectiveInvestigation,
  resolveRevealAndContinue,
  startNewRound,
  startVotingPhase,
  submitConsensusSuspect,
  submitLastChanceGuessAndFinalize
} from '../engine/gameSessionEngine';
import { assignRolesForRound } from '../engine/roleAssignment';
import { generateSessionAwards, getTournamentStandings } from '../engine/scoringEngine';
import { assertTransition, canTransition } from '../engine/stateMachine';
import { validateImportedWordPack, validateSetup } from '../engine/validation';
import type { GameConfig, Player, UsedWordHistory } from '../types/game';

const catNames = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));

function makePlayers(count: number): Player[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `p_${i + 1}`,
    name: `Player ${i + 1}`,
    avatar: '🕵️'
  }));
}

function advanceThroughRolesAndClues(sessionStart: ReturnType<typeof createGameSession>) {
  let s = sessionStart;
  while (s.phase === 'ROLE_HANDOFF' || s.phase === 'ROLE_REVEAL') {
    if (s.phase === 'ROLE_HANDOFF') s = openRoleReveal(s);
    else s = completeCurrentPlayerRoleReveal(s);
  }
  if (s.phase === 'DETECTIVE_HANDOFF') {
    s = openDetectivePeek(s);
    const det = Object.values(s.currentRound!.assignments).find((a) => a.role === 'detective')!;
    const target = s.players.find((p) => p.id !== det.playerId)!;
    s = performDetectiveInvestigation(s, det.playerId, target.id);
    s = finishDetectivePhase(s);
  }
  while (s.phase === 'CLUE_CIRCLE') {
    s = advanceClueSpeaker(s);
  }
  if (s.phase === 'DISCUSSION') {
    s = startVotingPhase(s);
  }
  return s;
}

describe('Game Engine & All Required Gameplay Scenarios', () => {
  it('enforces explicit state machine transitions and prevents illegal jumps', () => {
    expect(canTransition('IDLE', 'VOTING')).toBe(false);
    expect(canTransition('ROLE_HANDOFF', 'ROUND_RESULTS')).toBe(false);
    expect(() => assertTransition('SETUP', 'VOTING')).toThrow();
  });

  it('validates setup edge cases (min players, duplicate names, too many imposters, special roles < 5)', () => {
    const config = createDefaultGameConfig();
    expect(validateSetup(makePlayers(2), config, 10).valid).toBe(false);

    const dupes: Player[] = [
      { id: '1', name: 'Aarav', avatar: '🕵️' },
      { id: '2', name: 'aarav', avatar: '🦊' },
      { id: '3', name: 'Priya', avatar: '🦉' }
    ];
    expect(validateSetup(dupes, config, 10).valid).toBe(false);

    const badImpConfig: GameConfig = { ...config, imposterCount: 2 };
    expect(validateSetup(makePlayers(4), badImpConfig, 10).valid).toBe(false);

    const specialTooSmall: GameConfig = { ...config, specialRoles: ['mr_white'] };
    expect(validateSetup(makePlayers(4), specialTooSmall, 10).valid).toBe(false);
  });

  it('Scenarios 1-3: Classic 3p/1imp, 5p/1imp Standard, and 8p/2imp role distribution', () => {
    const c1 = createDefaultGameConfig();
    const s1 = createGameSession(makePlayers(3), c1);
    const r1 = startNewRound({
      session: s1,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {}
    });
    const roles1 = Object.values(r1.session.currentRound!.assignments);
    expect(roles1.filter((a) => a.role === 'imposter').length).toBe(1);
    expect(roles1.filter((a) => a.role === 'civilian').length).toBe(2);

    const c2: GameConfig = { ...c1, hintAssistance: 'standard' };
    const r2 = assignRolesForRound(makePlayers(5), c2, BUILT_IN_WORDS[0], 'Indian Food');
    const imp2 = Object.values(r2.assignments).find((a) => a.role === 'imposter')!;
    expect(imp2.secretWord).toBeNull();
    expect(imp2.categoryName).toBe('Indian Food');
    expect(imp2.vagueHint).toBeNull();

    const c3: GameConfig = { ...c1, imposterCount: 2 };
    const r3 = assignRolesForRound(makePlayers(8), c3, BUILT_IN_WORDS[0], 'Indian Food');
    expect(Object.values(r3.assignments).filter((a) => a.role === 'imposter').length).toBe(2);
    expect(Object.values(r3.assignments).filter((a) => a.role === 'civilian').length).toBe(6);
  });

  it('Scenario 4: 6 players Undercover Mode hides Undercover classification on card', () => {
    const config: GameConfig = {
      ...createDefaultGameConfig(),
      mode: 'undercover',
      imposterCount: 0,
      undercoverCount: 1
    };
    const res = assignRolesForRound(makePlayers(6), config, BUILT_IN_WORDS[0], 'Indian Food');
    const uc = Object.values(res.assignments).find((a) => a.role === 'undercover')!;
    expect(uc).toBeDefined();
    expect(uc.secretWord).toBe(BUILT_IN_WORDS[0].decoyWord);
    expect(uc.secretWord).not.toBe(BUILT_IN_WORDS[0].word);
    expect(uc.displayAsCivilianCard).toBe(true);
  });

  it('Scenarios 5-7 & 15-16: Mr. White, Jester, and Detective mechanics & scoring', () => {
    // Mr. White guesses correctly -> +4 solo win
    const baseCfg = createDefaultGameConfig();
    const mwCfg: GameConfig = { ...baseCfg, specialRoles: ['mr_white'] };
    let session = createGameSession(makePlayers(6), mwCfg);
    session = startNewRound({
      session,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {}
    }).session;
    session = advanceThroughRolesAndClues(session);
    const mw = Object.values(session.currentRound!.assignments).find((a) => a.role === 'mr_white')!;
    expect(mw.secretWord).toBeNull();
    session = submitConsensusSuspect(session, mw.playerId);
    session = resolveRevealAndContinue(session);
    expect(session.phase).toBe('LAST_CHANCE_GUESS');
    session = submitLastChanceGuessAndFinalize(
      session,
      `  ${session.currentRound!.wordEntry.word.toUpperCase()}  `
    );
    expect(session.currentRound!.outcome!.winnerTeam).toBe('mr_white');
    expect(session.scoreboard[mw.playerId].points).toBe(4);

    // Jester voted out -> +4 solo win
    const jestCfg: GameConfig = { ...baseCfg, specialRoles: ['jester'] };
    let jSession = createGameSession(makePlayers(6), jestCfg);
    jSession = startNewRound({
      session: jSession,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {}
    }).session;
    jSession = advanceThroughRolesAndClues(jSession);
    const jester = Object.values(jSession.currentRound!.assignments).find((a) => a.role === 'jester')!;
    jSession = submitConsensusSuspect(jSession, jester.playerId);
    jSession = resolveRevealAndContinue(jSession);
    expect(jSession.phase).toBe('ROUND_RESULTS');
    expect(jSession.currentRound!.outcome!.winnerTeam).toBe('jester');
    expect(jSession.scoreboard[jester.playerId].points).toBe(4);

    // Detective single-check enforcement
    const detCfg: GameConfig = { ...baseCfg, specialRoles: ['detective'] };
    let dSession = createGameSession(makePlayers(7), detCfg);
    dSession = startNewRound({
      session: dSession,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {}
    }).session;
    while (dSession.phase === 'ROLE_HANDOFF' || dSession.phase === 'ROLE_REVEAL') {
      dSession =
        dSession.phase === 'ROLE_HANDOFF'
          ? openRoleReveal(dSession)
          : completeCurrentPlayerRoleReveal(dSession);
    }
    expect(dSession.phase).toBe('DETECTIVE_HANDOFF');
    dSession = openDetectivePeek(dSession);
    const det = Object.values(dSession.currentRound!.assignments).find((a) => a.role === 'detective')!;
    const target = dSession.players.find((p) => p.id !== det.playerId)!;
    expect(() => performDetectiveInvestigation(dSession, det.playerId, det.playerId)).toThrow();
    dSession = performDetectiveInvestigation(dSession, det.playerId, target.id);
    expect(() => performDetectiveInvestigation(dSession, det.playerId, target.id)).toThrow();
  });

  it('Scenarios 8-10: Chaos Mode All Imposters, Zero Imposters, and Double Agents', () => {
    const chaosCfg: GameConfig = { ...createDefaultGameConfig(), mode: 'chaos', chaosProbability: 100 };

    // All Imposters
    let sAll = createGameSession(makePlayers(5), chaosCfg);
    sAll = startNewRound({
      session: sAll,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {},
      forcedChaosEvent: 'all_imposters'
    }).session;
    expect(Object.values(sAll.currentRound!.assignments).every((a) => a.role === 'imposter')).toBe(true);
    sAll = advanceThroughRolesAndClues(sAll);
    sAll = submitConsensusSuspect(sAll, 'p_1');
    sAll = resolveRevealAndContinue(sAll);
    expect(sAll.currentRound!.outcome!.winnerTeam).toBe('chaos_bluff');
    expect(sAll.scoreboard['p_1'].points).toBe(0);
    expect(sAll.scoreboard['p_2'].points).toBe(2);

    // Zero Imposters -> false elimination penalty
    let sZero = createGameSession(makePlayers(5), chaosCfg);
    sZero = startNewRound({
      session: sZero,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {},
      forcedChaosEvent: 'zero_imposters'
    }).session;
    expect(Object.values(sZero.currentRound!.assignments).every((a) => a.role === 'civilian')).toBe(true);
    sZero = advanceThroughRolesAndClues(sZero);
    sZero = submitConsensusSuspect(sZero, 'p_1');
    sZero = resolveRevealAndContinue(sZero);
    expect(sZero.currentRound!.outcome!.winnerTeam).toBe('none');
    expect(sZero.currentRound!.outcome!.scoreDeltas['p_1']).toBe(-1);

    // Double Agents -> 2 imposters
    const daRes = assignRolesForRound(
      makePlayers(6),
      chaosCfg,
      BUILT_IN_WORDS[0],
      'Indian Food',
      Math.random,
      'double_agents'
    );
    expect(Object.values(daRes.assignments).filter((a) => a.role === 'imposter').length).toBe(2);
  });

  it('Scenarios 11-14: Civilian catch, innocent voted out, Imposter word steal success & fail', () => {
    const cfg = createDefaultGameConfig();

    // 11 & 14: Imposter caught + wrong guess -> Civilians win +2
    let s1 = createGameSession(makePlayers(5), cfg);
    s1 = startNewRound({
      session: s1,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {}
    }).session;
    s1 = advanceThroughRolesAndClues(s1);
    const imp1 = Object.values(s1.currentRound!.assignments).find((a) => a.role === 'imposter')!;
    s1 = submitConsensusSuspect(s1, imp1.playerId);
    s1 = resolveRevealAndContinue(s1);
    expect(s1.phase).toBe('LAST_CHANCE_GUESS');
    s1 = submitLastChanceGuessAndFinalize(s1, 'totally wrong guess');
    expect(s1.currentRound!.outcome!.winnerTeam).toBe('civilians');
    const civ1 = Object.values(s1.currentRound!.assignments).find((a) => a.role === 'civilian')!;
    expect(s1.scoreboard[civ1.playerId].points).toBe(2);

    // 13: Imposter caught + correct trimmed case-insensitive guess -> Steals win (+5)
    let s2 = createGameSession(makePlayers(5), cfg);
    s2 = startNewRound({
      session: s2,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {}
    }).session;
    s2 = advanceThroughRolesAndClues(s2);
    const imp2 = Object.values(s2.currentRound!.assignments).find((a) => a.role === 'imposter')!;
    s2 = submitConsensusSuspect(s2, imp2.playerId);
    s2 = resolveRevealAndContinue(s2);
    s2 = submitLastChanceGuessAndFinalize(
      s2,
      `  ${s2.currentRound!.wordEntry.word.toLowerCase()} `
    );
    expect(s2.currentRound!.outcome!.wordStealSuccess).toBe(true);
    expect(s2.currentRound!.outcome!.winnerTeam).toBe('imposters');
    expect(s2.scoreboard[imp2.playerId].points).toBe(5);

    // 12: Innocent voted out -> Imposter gets +3
    let s3 = createGameSession(makePlayers(5), cfg);
    s3 = startNewRound({
      session: s3,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {}
    }).session;
    s3 = advanceThroughRolesAndClues(s3);
    const imp3 = Object.values(s3.currentRound!.assignments).find((a) => a.role === 'imposter')!;
    const civ3 = Object.values(s3.currentRound!.assignments).find((a) => a.role === 'civilian')!;
    s3 = submitConsensusSuspect(s3, civ3.playerId);
    s3 = resolveRevealAndContinue(s3);
    expect(s3.currentRound!.outcome!.winnerTeam).toBe('imposters');
    expect(s3.scoreboard[imp3.playerId].points).toBe(3);
  });

  it('Scenario 17: Secret ballot tie triggers runoff of only tied candidates, and repeated tie ends with no elimination', () => {
    const cfg: GameConfig = { ...createDefaultGameConfig(), votingMethod: 'secret_ballot' };
    let s = createGameSession(makePlayers(4), cfg);
    s = startNewRound({
      session: s,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: catNames,
      usedHistory: {}
    }).session;
    s = advanceThroughRolesAndClues(s);

    // Tie 2-2 between p_1 and p_2
    s = castSecretBallotAndAdvance(s, 'p_1', 'p_2');
    s = castSecretBallotAndAdvance(s, 'p_2', 'p_1');
    s = castSecretBallotAndAdvance(s, 'p_3', 'p_1');
    s = castSecretBallotAndAdvance(s, 'p_4', 'p_2');
    expect(s.phase).toBe('TIE_BREAK');
    expect(s.currentRound!.eligibleCandidates.sort()).toEqual(['p_1', 'p_2']);

    // Cannot vote for ineligible p_3 in runoff
    expect(() => castSecretBallotAndAdvance(s, 'p_1', 'p_3')).toThrow();

    // Runoff 1 ties again
    s = castSecretBallotAndAdvance(s, 'p_1', 'p_2');
    s = castSecretBallotAndAdvance(s, 'p_2', 'p_1');
    s = castSecretBallotAndAdvance(s, 'p_3', 'p_1');
    s = castSecretBallotAndAdvance(s, 'p_4', 'p_2');
    expect(s.phase).toBe('TIE_BREAK');
    expect(s.currentRound!.runoffRound).toBe(2);

    // Runoff 2 ties again -> no elimination
    s = castSecretBallotAndAdvance(s, 'p_1', 'p_2');
    s = castSecretBallotAndAdvance(s, 'p_2', 'p_1');
    s = castSecretBallotAndAdvance(s, 'p_3', 'p_1');
    s = castSecretBallotAndAdvance(s, 'p_4', 'p_2');
    expect(s.phase).toBe('ROLE_REVEAL_RESULTS');
    expect(s.currentRound!.eliminatedPlayerId).toBeNull();
  });

  it('Scenarios 18-20: Deck exhaustion error, multi-round Best-of-5 tournament, standings & awards', () => {
    const cfg: GameConfig = {
      ...createDefaultGameConfig(),
      tournamentFormat: 'bo5',
      lastChanceWordSteal: false
    };
    let session = createGameSession(makePlayers(5), cfg);
    let history: UsedWordHistory = {};

    for (let round = 1; round <= 5; round++) {
      const started = startNewRound({
        session,
        builtInWords: BUILT_IN_WORDS,
        customPacks: [],
        categoryNamesById: catNames,
        usedHistory: history
      });
      session = started.session;
      history = started.updatedHistory;
      session = advanceThroughRolesAndClues(session);
      const imp = Object.values(session.currentRound!.assignments).find((a) => a.role === 'imposter')!;
      session = submitConsensusSuspect(session, imp.playerId);
      session = resolveRevealAndContinue(session);
      expect(session.phase).toBe('ROUND_RESULTS');
      expect(session.currentRound!.scored).toBe(true);
    }

    expect(isTournamentComplete(session)).toBe(true);
    session = completeTournament(session);
    expect(session.status).toBe('completed');
    const standings = getTournamentStandings(session.players, session.scoreboard);
    expect(standings.sortedPlayers.length).toBe(5);
    const awards = generateSessionAwards(session.players, session.scoreboard, session.roundHistory);
    expect(awards.length).toBeGreaterThan(0);

    // Verify deck exhaustion check
    const tinyHistory: UsedWordHistory = {};
    for (const w of BUILT_IN_WORDS) {
      if (!tinyHistory[w.categoryId]) tinyHistory[w.categoryId] = [];
      tinyHistory[w.categoryId].push(w.id);
    }
    const fresh = createGameSession(makePlayers(4), cfg);
    expect(() =>
      startNewRound({
        session: fresh,
        builtInWords: BUILT_IN_WORDS,
        customPacks: [],
        categoryNamesById: catNames,
        usedHistory: tinyHistory
      })
    ).toThrow('WORD_DECK_EXHAUSTED');
  });

  it('Scenarios 23-24: Custom JSON pack import accepts valid packs and reports detailed errors for invalid data', () => {
    const validJson = JSON.stringify({
      schemaVersion: 1,
      name: 'Hostel Legends',
      description: 'Late night stories',
      words: [
        {
          id: 'hl_1',
          word: 'Night Canteen',
          decoyWord: 'Maggi Point',
          difficulty: 'easy',
          vagueHint: '2 AM hunger spot',
          tabooWords: ['maggi', 'tea']
        }
      ]
    });
    const ok = validateImportedWordPack(validJson, []);
    expect(ok.valid).toBe(true);
    expect(ok.pack?.words.length).toBe(1);

    const invalidJson = JSON.stringify({
      schemaVersion: 99,
      name: '',
      words: [
        {
          id: 'dup',
          word: 'Chai',
          decoyWord: 'Chai',
          difficulty: 'impossible',
          vagueHint: ''
        },
        {
          id: 'dup',
          word: 'Chai',
          decoyWord: 'Coffee',
          difficulty: 'easy',
          vagueHint: 'Drink'
        }
      ]
    });
    const bad = validateImportedWordPack(invalidJson, []);
    expect(bad.valid).toBe(false);
    expect(bad.errors.length).toBeGreaterThanOrEqual(4);
  });
});
