import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VotingPhase } from '../components/game/VotingPhase';
import { RevealAndResultsPhase } from '../components/game/RevealAndResultsPhase';
import { BUILT_IN_WORDS } from '../data/words';
import { createDefaultGameConfig } from '../engine/constants';
import {
  advanceClueSpeaker,
  completeCurrentPlayerRoleReveal,
  createGameSession,
  openRoleReveal,
  resolveRevealAndContinue,
  startNewRound,
  startVotingPhase,
  submitConsensusSuspect
} from '../engine/gameSessionEngine';
import { TRANSLATIONS } from '../i18n/translations';
import type { GameSession } from '../types/game';

describe('Audit Regression Tests', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('VotingPhase handles null -> VOTING -> TIE_BREAK -> null transitions without React Hooks violations', () => {
    const players = [
      { id: 'p1', name: 'Aarav', avatar: '🕵️' },
      { id: 'p2', name: 'Priya', avatar: '🦊' },
      { id: 'p3', name: 'Rohan', avatar: '🔥' }
    ];
    const baseSession = createGameSession(players, createDefaultGameConfig());
    const t = TRANSLATIONS.en;

    // 1. Initially currentRound is null
    const { rerender, container } = render(
      <VotingPhase
        t={t}
        language="en"
        session={baseSession}
        onSubmitConsensus={vi.fn()}
        onSubmitBallot={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();

    // 2. Round becomes available in VOTING phase
    let active = startNewRound({
      session: baseSession,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: { 'indian-food': 'Indian Food' },
      usedHistory: {}
    }).session;
    while (active.phase === 'ROLE_HANDOFF' || active.phase === 'ROLE_REVEAL') {
      active =
        active.phase === 'ROLE_HANDOFF'
          ? openRoleReveal(active)
          : completeCurrentPlayerRoleReveal(active);
    }
    while (active.phase === 'CLUE_CIRCLE') {
      active = advanceClueSpeaker(active);
    }
    active = startVotingPhase(active);

    rerender(
      <VotingPhase
        t={t}
        language="en"
        session={active}
        onSubmitConsensus={vi.fn()}
        onSubmitBallot={vi.fn()}
      />
    );
    expect(screen.getByText(/Ballot 1 of 3/i)).toBeInTheDocument();

    // 3. Phase switches to TIE_BREAK
    const tieSession: GameSession = {
      ...active,
      phase: 'TIE_BREAK',
      currentRound: {
        ...active.currentRound!,
        runoffRound: 1,
        eligibleCandidates: ['p1', 'p2']
      }
    };
    rerender(
      <VotingPhase
        t={t}
        language="en"
        session={tieSession}
        onSubmitConsensus={vi.fn()}
        onSubmitBallot={vi.fn()}
      />
    );
    expect(screen.getByText(/IT'S A TIE/i)).toBeInTheDocument();

    // 4. Round becomes null again
    rerender(
      <VotingPhase
        t={t}
        language="en"
        session={{ ...tieSession, currentRound: null }}
        onSubmitConsensus={vi.fn()}
        onSubmitBallot={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('RevealAndResultsPhase countdown continues smoothly while typing in LAST_CHANCE_GUESS', () => {
    vi.useFakeTimers();
    const players = [
      { id: 'p1', name: 'Aarav', avatar: '🕵️' },
      { id: 'p2', name: 'Priya', avatar: '🦊' },
      { id: 'p3', name: 'Rohan', avatar: '🔥' }
    ];
    let session = createGameSession(players, {
      ...createDefaultGameConfig(),
      wordStealTimerSeconds: 5
    });
    session = startNewRound({
      session,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: { 'indian-food': 'Indian Food' },
      usedHistory: {}
    }).session;
    while (session.phase === 'ROLE_HANDOFF' || session.phase === 'ROLE_REVEAL') {
      session =
        session.phase === 'ROLE_HANDOFF'
          ? openRoleReveal(session)
          : completeCurrentPlayerRoleReveal(session);
    }
    while (session.phase === 'CLUE_CIRCLE') {
      session = advanceClueSpeaker(session);
    }
    session = startVotingPhase(session);
    const imp = Object.values(session.currentRound!.assignments).find((a) => a.role === 'imposter')!;
    session = submitConsensusSuspect(session, imp.playerId);
    session = resolveRevealAndContinue(session);
    expect(session.phase).toBe('LAST_CHANCE_GUESS');

    const onGuess = vi.fn();
    render(
      <RevealAndResultsPhase
        t={TRANSLATIONS.en}
        language="en"
        session={session}
        reducedMotion
        isTournamentOver={false}
        onContinueAfterReveal={vi.fn()}
        onSubmitLastChanceGuess={onGuess}
        onStartNextRound={vi.fn()}
        onViewTournamentResults={vi.fn()}
        onPlayTieBreakerRound={vi.fn()}
        onPlayAgain={vi.fn()}
        onChangePlayers={vi.fn()}
        onBackHome={vi.fn()}
      />
    );

    const input = screen.getByPlaceholderText(/Type your final guess/i);
    // Advance 2s while typing every 500ms
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.change(input, { target: { value: 's' } });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.change(input, { target: { value: 'sa' } });
    expect(screen.getByText('3s')).toBeInTheDocument();

    // Advance remaining 3s so guessSeconds reaches 0 -> auto-submits latest typed value
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onGuess).toHaveBeenCalledWith('sa', true);
  });

  it('Android project configuration, manifest security, viewport, and workflow checks pass', () => {
    const root = process.cwd();
    const buildGradle = fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8');
    expect(buildGradle).toContain('applicationId "com.desiimposter.partygame"');
    expect(buildGradle).toContain('namespace = "com.desiimposter.partygame"');

    const instrumentedTestPath = path.join(
      root,
      'android/app/src/androidTest/java/com/desiimposter/partygame/ExampleInstrumentedTest.java'
    );
    expect(fs.existsSync(instrumentedTestPath)).toBe(true);
    const instrumentedTest = fs.readFileSync(instrumentedTestPath, 'utf8');
    expect(instrumentedTest).toContain('package com.desiimposter.partygame;');
    expect(instrumentedTest).toContain('assertEquals("com.desiimposter.partygame"');
    expect(
      fs.existsSync(path.join(root, 'android/app/src/androidTest/java/com/getcapacitor'))
    ).toBe(false);

    const manifest = fs.readFileSync(
      path.join(root, 'android/app/src/main/AndroidManifest.xml'),
      'utf8'
    );
    expect(manifest).toContain('android:allowBackup="false"');

    const filePaths = fs.readFileSync(
      path.join(root, 'android/app/src/main/res/xml/file_paths.xml'),
      'utf8'
    );
    expect(filePaths).not.toContain('<external-path');
    expect(filePaths).toContain('<cache-path');
    expect(filePaths).toContain('<external-files-path');

    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    expect(html).not.toContain('user-scalable=no');

    const workflow = fs.readFileSync(
      path.join(root, '.github/workflows/build-apk.yml'),
      'utf8'
    );
    expect(workflow).toContain('android-actions/setup-android@v4');
    expect(workflow).not.toContain('@v3');
    expect(workflow).toContain('npm ci');
    expect(workflow).toContain('./gradlew testDebugUnitTest assembleDebug');
  });
});
