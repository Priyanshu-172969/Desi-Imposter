import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ClueAndDiscussionPhase } from '../components/game/ClueAndDiscussionPhase';
import { RevealAndResultsPhase } from '../components/game/RevealAndResultsPhase';
import { VotingPhase } from '../components/game/VotingPhase';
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
import { soundService } from '../services/audio';
import { hapticService } from '../services/haptics';
import type { GameSession } from '../types/game';

describe('Audit Regression Tests', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('VotingPhase handles null -> VOTING -> TIE_BREAK -> null transitions without React Hooks violations', () => {
    const players = [
      { id: 'p1', name: 'Aarav', avatar: '🕵️' },
      { id: 'p2', name: 'Priya', avatar: '🦊' },
      { id: 'p3', name: 'Rohan', avatar: '🔥' }
    ];
    const baseSession = createGameSession(players, createDefaultGameConfig());
    const t = TRANSLATIONS.en;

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

  it('Clue countdown plays final-3-second warnings once per tick and auto-advances speaker exactly once', () => {
    vi.useFakeTimers();
    const soundSpy = vi.spyOn(soundService, 'play');
    const hapticSpy = vi.spyOn(hapticService, 'trigger');

    const players = [
      { id: 'p1', name: 'Aarav', avatar: '🕵️' },
      { id: 'p2', name: 'Priya', avatar: '🦊' },
      { id: 'p3', name: 'Rohan', avatar: '🔥' }
    ];
    let session = createGameSession(players, {
      ...createDefaultGameConfig(),
      clueTimerSeconds: 5,
      autoAdvanceClueTimer: true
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

    const onAdvance = vi.fn();
    render(
      <ClueAndDiscussionPhase
        t={TRANSLATIONS.en}
        language="en"
        session={session}
        onAdvanceSpeaker={onAdvance}
        onStartVoting={vi.fn()}
        onAddDrawingStroke={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Start Timer/i }));
    expect(soundSpy).toHaveBeenCalledWith('timer_start');
    soundSpy.mockClear();

    // Tick 5 -> 4 (no warning)
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('4s')).toBeInTheDocument();
    expect(soundSpy).not.toHaveBeenCalled();

    // Tick 4 -> 3 -> 2 -> 1 (3 warnings)
    for (let i = 0; i < 3; i++) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }
    expect(screen.getByText('1s')).toBeInTheDocument();
    expect(soundSpy).toHaveBeenCalledTimes(3);
    expect(soundSpy).toHaveBeenCalledWith('timer_warning');

    // Tick 1 -> 0 (expiration warning + haptic + single auto-advance)
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('0s')).toBeInTheDocument();
    expect(soundSpy).toHaveBeenCalledTimes(4);
    expect(hapticSpy).toHaveBeenCalledWith('warning');
    expect(hapticSpy).toHaveBeenCalledTimes(1);
    expect(onAdvance).toHaveBeenCalledTimes(1);
  });

  it('Discussion countdown emits heartbeat in last 15s and warning haptics at 15s and 5s without duplicates', () => {
    vi.useFakeTimers();
    const soundSpy = vi.spyOn(soundService, 'play');
    const hapticSpy = vi.spyOn(hapticService, 'trigger');

    const players = [
      { id: 'p1', name: 'Aarav', avatar: '🕵️' },
      { id: 'p2', name: 'Priya', avatar: '🦊' },
      { id: 'p3', name: 'Rohan', avatar: '🔥' }
    ];
    let session = createGameSession(players, {
      ...createDefaultGameConfig(),
      discussionTimerSeconds: 17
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
    expect(session.phase).toBe('DISCUSSION');

    render(
      <ClueAndDiscussionPhase
        t={TRANSLATIONS.en}
        language="en"
        session={session}
        onAdvanceSpeaker={vi.fn()}
        onStartVoting={vi.fn()}
        onAddDrawingStroke={vi.fn()}
      />
    );

    expect(soundSpy).toHaveBeenCalledWith('timer_start');
    soundSpy.mockClear();

    // 17 -> 16 (no heartbeat)
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(soundSpy).not.toHaveBeenCalled();

    // 16 -> 15 (heartbeat + warning haptic)
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(soundSpy).toHaveBeenCalledWith('heartbeat');
    expect(hapticSpy).toHaveBeenCalledTimes(1);

    // Advance 10 more seconds down to 5s (heartbeats 14..5 -> 10 more heartbeats; haptic at 5s)
    for (let i = 0; i < 10; i++) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }
    expect(screen.getByText('0:05')).toBeInTheDocument();
    expect(soundSpy).toHaveBeenCalledTimes(11);
    expect(hapticSpy).toHaveBeenCalledTimes(2);
  });

  it('RevealAndResultsPhase countdown continues smoothly while typing and triggers audio + auto-submit once', () => {
    vi.useFakeTimers();
    const soundSpy = vi.spyOn(soundService, 'play');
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
    soundSpy.mockClear();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.change(input, { target: { value: 's' } });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.change(input, { target: { value: 'sa' } });
    expect(screen.getByText('3s')).toBeInTheDocument();
    expect(soundSpy).toHaveBeenCalledTimes(2);

    for (let i = 0; i < 3; i++) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }
    expect(onGuess).toHaveBeenCalledTimes(1);
    expect(onGuess).toHaveBeenCalledWith('sa', true);
  });

  it('Android project configuration, targetSdk, manifest security, viewport, and workflow checks pass', () => {
    const root = process.cwd();
    const buildGradle = fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8');
    expect(buildGradle).toContain('applicationId "com.desiimposter.partygame"');
    expect(buildGradle).toContain('namespace = "com.desiimposter.partygame"');
    expect(buildGradle).toContain('targetSdk rootProject.ext.targetSdkVersion');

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

    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as {
      engines?: { node?: string };
      scripts?: Record<string, string>;
    };
    expect(pkg.engines?.node).toBe('>=24.0.0');
    expect(pkg.scripts?.typecheck).toBe('tsc --noEmit');
    expect(pkg.scripts?.lint).toBe('eslint .');

    const workflow = fs.readFileSync(
      path.join(root, '.github/workflows/build-apk.yml'),
      'utf8'
    );
    expect(workflow).toContain('actions/checkout@v7');
    expect(workflow).toContain('actions/setup-node@v7');
    expect(workflow).toContain("node-version: '24'");
    expect(workflow).toContain('actions/setup-java@v6');
    expect(workflow).toContain('android-actions/setup-android@v4');
    expect(workflow).toContain('actions/upload-artifact@v7');
    expect(workflow).toContain('"platforms;android-37.0" "build-tools;36.0.0"');
    expect(workflow).toContain('npm ci');
    expect(workflow).toContain('npm run typecheck');
    expect(workflow).toContain('npm run lint -- --max-warnings=0');
    expect(workflow).toContain('./gradlew --no-daemon testDebugUnitTest assembleDebug');
    expect(workflow).toContain('test -s android/app/build/outputs/apk/debug/app-debug.apk');
  });
});
