import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CATEGORIES } from './data/categories';
import { BUILT_IN_WORDS } from './data/words';
import {
  AVATAR_OPTIONS,
  createDefaultGameConfig,
  RANDOM_PLAYER_NAMES
} from './engine/constants';
import {
  addDrawingStroke,
  advanceClueSpeaker,
  castSecretBallotAndAdvance,
  completeCurrentPlayerRoleReveal,
  completeTournament,
  createGameSession,
  isTournamentComplete,
  openDetectivePeek,
  openRoleReveal,
  performDetectiveInvestigation,
  resolveRevealAndContinue,
  startNewRound,
  startVotingPhase,
  submitConsensusSuspect,
  submitLastChanceGuessAndFinalize,
  finishDetectivePhase
} from './engine/gameSessionEngine';
import { resetDeckHistory } from './engine/wordEngine';
import { TRANSLATIONS } from './i18n/translations';
import { hapticService } from './services/haptics';
import { soundService } from './services/audio';
import {
  initNativeMobileShell,
  registerAndroidBackButton,
  updateNativeStatusBar
} from './services/nativeMobile';
import {
  clearAllLocalData,
  loadAllAppData,
  loadUserSettings,
  saveActiveSession,
  saveCompletedSessions,
  saveCustomPacks,
  savePlayerGroups,
  saveUsedWordHistory,
  saveUserSettings
} from './services/storage';
import type {
  GameConfig,
  GameMode,
  GameSession,
  Player,
  PlayerGroup,
  ScreenRoute,
  UsedWordHistory,
  UserSettings,
  WordPack
} from './types/game';
import { ClueAndDiscussionPhase } from './components/game/ClueAndDiscussionPhase';
import { RevealAndResultsPhase } from './components/game/RevealAndResultsPhase';
import { RoleDistributionPhase } from './components/game/RoleDistributionPhase';
import { VotingPhase } from './components/game/VotingPhase';
import { HomeScreen } from './components/screens/HomeScreen';
import { HowToPlayScreen } from './components/screens/HowToPlayScreen';
import { OnboardingScreen } from './components/screens/OnboardingScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { SetupScreen } from './components/screens/SetupScreen';
import { SplashScreen } from './components/screens/SplashScreen';
import { StatsScreen } from './components/screens/StatsScreen';
import { WordPacksScreen } from './components/screens/WordPacksScreen';

function makeDefaultPlayers(count: number): Player[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `p_init_${idx + 1}`,
    name: RANDOM_PLAYER_NAMES[idx] ?? `Player ${idx + 1}`,
    avatar: AVATAR_OPTIONS[idx % AVATAR_OPTIONS.length]
  }));
}

export const App: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [route, setRoute] = useState<ScreenRoute>('splash');
  const [packsInitialTab, setPacksInitialTab] = useState<'builtin' | 'custom' | 'ai'>('builtin');

  const [playerGroups, setPlayerGroups] = useState<PlayerGroup[]>([]);
  const [customPacks, setCustomPacks] = useState<WordPack[]>([]);
  const [usedHistory, setUsedHistory] = useState<UsedWordHistory>({});
  const [completedSessions, setCompletedSessions] = useState<GameSession[]>([]);
  const [activeSession, setActiveSession] = useState<GameSession | null>(null);

  const [draftPlayers, setDraftPlayers] = useState<Player[]>(() =>
    makeDefaultPlayers(loadUserSettings().defaultPlayerCount)
  );
  const [draftConfig, setDraftConfig] = useState<GameConfig>(() =>
    createDefaultGameConfig(loadUserSettings())
  );

  const [deckExhaustedModal, setDeckExhaustedModal] = useState(false);
  const [quickHideScreen, setQuickHideScreen] = useState(false);

  const t = TRANSLATIONS[settings.language];

  const categoryNamesById = useMemo(
    () =>
      Object.fromEntries(
        CATEGORIES.map((c) => [c.id, settings.language === 'hi' ? c.nameHi : c.name])
      ),
    [settings.language]
  );

  // Sync audio, haptics & native status bar
  useEffect(() => {
    soundService.configure(
      settings.soundEnabled,
      settings.soundVolume,
      settings.ambienceEnabled
    );
    hapticService.configure(settings.hapticsEnabled);
    void updateNativeStatusBar(settings.theme);
  }, [settings]);

  // Initialize native mobile shell once on mount
  useEffect(() => {
    void initNativeMobileShell(settings.theme);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Register Android hardware back button handler
  useEffect(() => {
    return registerAndroidBackButton(() => {
      if (quickHideScreen) {
        setQuickHideScreen(false);
        return;
      }
      if (
        route === 'setup' ||
        route === 'word_packs' ||
        route === 'custom_packs' ||
        route === 'stats' ||
        route === 'settings' ||
        route === 'how_to_play'
      ) {
        setRoute('home');
      } else if (route === 'game') {
        // Quick-hide sensitive screens on back button press during a match
        setQuickHideScreen(true);
      }
    });
  }, [route, quickHideScreen]);

  // Load persisted IndexedDB data cleanly in async callback
  const applyLoadedAppData = useCallback((data: Awaited<ReturnType<typeof loadAllAppData>>) => {
    setPlayerGroups(data.playerGroups);
    setCustomPacks(data.customPacks);
    setUsedHistory(data.usedWordHistory);
    setCompletedSessions(data.completedSessions);
    setActiveSession(data.activeSession);
    if (data.playerGroups[0]?.players.length >= 3) {
      setDraftPlayers(data.playerGroups[0].players.map((p) => ({ ...p })));
    }
  }, []);

  const reloadPersistedData = useCallback(async () => {
    const data = await loadAllAppData();
    applyLoadedAppData(data);
  }, [applyLoadedAppData]);

  useEffect(() => {
    let cancelled = false;
    void loadAllAppData().then((data) => {
      if (!cancelled) {
        applyLoadedAppData(data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [applyLoadedAppData]);

  // Persist activeSession changes
  const commitSession = useCallback((nextSession: GameSession | null) => {
    setActiveSession(nextSession);
    void saveActiveSession(nextSession);
  }, []);

  const updateSettings = useCallback((next: UserSettings) => {
    setSettings(next);
    saveUserSettings(next);
    setDraftConfig((prev) => ({
      ...prev,
      maxPlayers: next.maxPlayersLimit
    }));
  }, []);

  const handleSplashFinish = useCallback(() => {
    setRoute(settings.onboardingCompleted ? 'home' : 'onboarding');
  }, [settings.onboardingCompleted]);

  const handleCompleteOnboarding = useCallback(() => {
    if (!settings.onboardingCompleted) {
      updateSettings({ ...settings, onboardingCompleted: true });
    }
    setRoute('home');
  }, [settings, updateSettings]);

  const beginRoundForSession = useCallback(
    (session: GameSession, historySnapshot: UsedWordHistory) => {
      try {
        soundService.play('card_shuffle');
        const { session: nextSession, updatedHistory } = startNewRound({
          session,
          builtInWords: BUILT_IN_WORDS,
          customPacks,
          categoryNamesById,
          usedHistory: historySnapshot
        });
        setUsedHistory(updatedHistory);
        void saveUsedWordHistory(updatedHistory);
        commitSession(nextSession);
        setRoute('game');
        setDeckExhaustedModal(false);
      } catch (err) {
        if (err instanceof Error && err.message === 'WORD_DECK_EXHAUSTED') {
          setDeckExhaustedModal(true);
        }
      }
    },
    [customPacks, categoryNamesById, commitSession]
  );

  const handleStartMatchFromSetup = useCallback(() => {
    const session = createGameSession(draftPlayers, draftConfig);
    beginRoundForSession(session, usedHistory);
  }, [draftPlayers, draftConfig, usedHistory, beginRoundForSession]);

  const handleQuickPlay = useCallback(
    (group?: PlayerGroup) => {
      const playersToUse =
        group && group.players.length >= 3
          ? group.players.map((p) => ({ ...p }))
          : draftPlayers.length >= 3
            ? draftPlayers
            : makeDefaultPlayers(5);

      const safeConfig: GameConfig = {
        ...createDefaultGameConfig(settings),
        selectedCategoryIds:
          draftConfig.selectedCategoryIds.length > 0
            ? draftConfig.selectedCategoryIds
            : CATEGORIES.slice(0, 4).map((c) => c.id)
      };

      setDraftPlayers(playersToUse);
      setDraftConfig(safeConfig);
      const session = createGameSession(playersToUse, safeConfig);
      beginRoundForSession(session, usedHistory);
    },
    [draftPlayers, draftConfig.selectedCategoryIds, settings, usedHistory, beginRoundForSession]
  );

  const handleResumeSession = useCallback(() => {
    if (!activeSession) return;
    // Privacy guard: never resume directly onto an exposed role card
    if (activeSession.phase === 'ROLE_REVEAL') {
      commitSession({ ...activeSession, phase: 'ROLE_HANDOFF' });
    } else if (activeSession.phase === 'DETECTIVE_PEEK') {
      commitSession({ ...activeSession, phase: 'DETECTIVE_HANDOFF' });
    }
    setRoute('game');
  }, [activeSession, commitSession]);

  const archiveSessionIfPlayed = useCallback(
    (session: GameSession) => {
      if (session.roundHistory.length === 0) return;
      const exists = completedSessions.some((s) => s.id === session.id);
      const finalized: GameSession = { ...session, status: 'completed' };
      const next = exists
        ? completedSessions.map((s) => (s.id === session.id ? finalized : s))
        : [finalized, ...completedSessions].slice(0, 100);
      setCompletedSessions(next);
      void saveCompletedSessions(next);
    },
    [completedSessions]
  );

  const handleResetSelectedDecks = useCallback(() => {
    if (!activeSession && draftConfig.selectedCategoryIds.length === 0) return;
    const targetIds = activeSession
      ? [...activeSession.config.selectedCategoryIds, ...activeSession.config.selectedCustomPackIds]
      : [...draftConfig.selectedCategoryIds, ...draftConfig.selectedCustomPackIds];

    let nextHistory = { ...usedHistory };
    for (const id of targetIds) {
      nextHistory = resetDeckHistory(nextHistory, id);
    }
    setUsedHistory(nextHistory);
    void saveUsedWordHistory(nextHistory);
    setDeckExhaustedModal(false);

    if (activeSession && route === 'game') {
      beginRoundForSession(activeSession, nextHistory);
    } else {
      const session = createGameSession(draftPlayers, draftConfig);
      beginRoundForSession(session, nextHistory);
    }
  }, [activeSession, draftConfig, draftPlayers, usedHistory, route, beginRoundForSession]);

  const handleSaveGroup = useCallback(
    (name: string, players: Player[]) => {
      const now = new Date().toISOString();
      const newGroup: PlayerGroup = {
        id: `grp_${Date.now()}`,
        name,
        players: players.map((p) => ({ ...p })),
        createdAt: now,
        updatedAt: now
      };
      const next = [...playerGroups, newGroup];
      setPlayerGroups(next);
      void savePlayerGroups(next);
    },
    [playerGroups]
  );

  const handleRenameGroup = useCallback(
    (groupId: string, newName: string) => {
      const next = playerGroups.map((g) =>
        g.id === groupId ? { ...g, name: newName, updatedAt: new Date().toISOString() } : g
      );
      setPlayerGroups(next);
      void savePlayerGroups(next);
    },
    [playerGroups]
  );

  const handleDeleteGroup = useCallback(
    (groupId: string) => {
      const next = playerGroups.filter((g) => g.id !== groupId);
      setPlayerGroups(next);
      void savePlayerGroups(next);
    },
    [playerGroups]
  );

  const handleSaveCustomPacks = useCallback((packs: WordPack[]) => {
    setCustomPacks(packs);
    void saveCustomPacks(packs);
  }, []);

  const handleResetSingleDeck = useCallback(
    (deckId: string) => {
      const next = resetDeckHistory(usedHistory, deckId);
      setUsedHistory(next);
      void saveUsedWordHistory(next);
    },
    [usedHistory]
  );

  const handleResetAllDecks = useCallback(() => {
    setUsedHistory({});
    void saveUsedWordHistory({});
  }, []);

  const totalWordCount = useMemo(
    () =>
      BUILT_IN_WORDS.length +
      customPacks.reduce((sum, p) => sum + p.words.length, 0),
    [customPacks]
  );

  // Quick Hide Neutral Screen
  if (quickHideScreen) {
    return (
      <div className="app-shell" data-theme={settings.theme}>
        <div
          className="screen-container"
          style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', minHeight: '90dvh' }}
        >
          <div className="surface-card" style={{ padding: 28, maxWidth: 400 }}>
            <h2 style={{ marginBottom: 10 }}>Screen Hidden</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 18 }}>
              Secret dossier masked. Make sure the correct player is holding the device before resuming.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => setQuickHideScreen(false)}
            >
              Return to Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`app-shell ${settings.reducedMotion ? 'reduced-motion' : ''}`}
      data-theme={settings.theme}
    >
      {/* Deck Exhausted Overlay */}
      {deckExhaustedModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(5, 7, 14, 0.84)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 60
          }}
        >
          <div className="surface-card" style={{ maxWidth: 420, width: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="pill-badge pill-gold" style={{ alignSelf: 'flex-start' }}>
              Deck Complete
            </span>
            <h2 style={{ fontSize: '1.3rem' }}>All Selected Words Played!</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.45 }}>
              Every word in your chosen categories/difficulty has been played without repeats. Choose how to continue:
            </p>
            <button type="button" className="btn btn-primary" onClick={handleResetSelectedDecks}>
              Reset & Shuffle Selected Decks
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setDeckExhaustedModal(false);
                setRoute('setup');
              }}
            >
              Continue With Other Categories
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setDeckExhaustedModal(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {route === 'splash' && (
        <SplashScreen
          t={t}
          reducedMotion={settings.reducedMotion}
          onFinish={handleSplashFinish}
        />
      )}

      {route === 'onboarding' && (
        <OnboardingScreen
          t={t}
          reducedMotion={settings.reducedMotion}
          onComplete={handleCompleteOnboarding}
        />
      )}

      {route === 'home' && (
        <HomeScreen
          t={t}
          totalWordCount={totalWordCount}
          activeSession={activeSession}
          playerGroups={playerGroups}
          onNavigate={(r) => {
            if (r === 'custom_packs') {
              setPacksInitialTab('custom');
              setRoute('word_packs');
            } else if (r === 'word_packs') {
              setPacksInitialTab('builtin');
              setRoute('word_packs');
            } else {
              setRoute(r);
            }
          }}
          onStartSetupWithMode={(mode: GameMode) => {
            setDraftConfig((prev) => ({
              ...prev,
              mode,
              imposterCount: mode === 'undercover' ? 0 : Math.max(1, prev.imposterCount),
              undercoverCount: mode === 'undercover' ? 1 : 0
            }));
            setRoute('setup');
          }}
          onQuickPlay={handleQuickPlay}
          onResumeSession={handleResumeSession}
          onDiscardSession={() => commitSession(null)}
        />
      )}

      {route === 'how_to_play' && (
        <HowToPlayScreen
          t={t}
          onBack={() => setRoute('home')}
          onReplayOnboarding={() => setRoute('onboarding')}
        />
      )}

      {route === 'setup' && (
        <SetupScreen
          t={t}
          language={settings.language}
          players={draftPlayers}
          config={draftConfig}
          playerGroups={playerGroups}
          builtInWords={BUILT_IN_WORDS}
          customPacks={customPacks}
          usedHistory={usedHistory}
          onChangePlayers={setDraftPlayers}
          onChangeConfig={setDraftConfig}
          onSaveGroup={handleSaveGroup}
          onRenameGroup={handleRenameGroup}
          onDeleteGroup={handleDeleteGroup}
          onStartMatch={handleStartMatchFromSetup}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'word_packs' && (
        <WordPacksScreen
          t={t}
          language={settings.language}
          initialTab={packsInitialTab}
          builtInWords={BUILT_IN_WORDS}
          customPacks={customPacks}
          usedHistory={usedHistory}
          onResetDeck={handleResetSingleDeck}
          onResetAllDecks={handleResetAllDecks}
          onSaveCustomPacks={handleSaveCustomPacks}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'stats' && (
        <StatsScreen
          t={t}
          completedSessions={completedSessions}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'settings' && (
        <SettingsScreen
          t={t}
          settings={settings}
          onUpdateSettings={updateSettings}
          onClearAllData={async () => {
            await clearAllLocalData();
            const freshSettings = loadUserSettings();
            setSettings(freshSettings);
            setDraftConfig(createDefaultGameConfig(freshSettings));
            setDraftPlayers(makeDefaultPlayers(freshSettings.defaultPlayerCount));
            await reloadPersistedData();
          }}
          onReloadAfterImport={async () => {
            setSettings(loadUserSettings());
            await reloadPersistedData();
          }}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'game' && activeSession && (
        <>
          {(activeSession.phase === 'ROLE_HANDOFF' ||
            activeSession.phase === 'ROLE_REVEAL' ||
            activeSession.phase === 'DETECTIVE_HANDOFF' ||
            activeSession.phase === 'DETECTIVE_PEEK') && (
            <RoleDistributionPhase
              t={t}
              language={settings.language}
              session={activeSession}
              reducedMotion={settings.reducedMotion}
              onOpenReveal={() => commitSession(openRoleReveal(activeSession))}
              onCompletePlayerReveal={() =>
                commitSession(completeCurrentPlayerRoleReveal(activeSession))
              }
              onOpenDetectivePeek={() => commitSession(openDetectivePeek(activeSession))}
              onPerformDetectiveCheck={(detId, targetId) =>
                commitSession(performDetectiveInvestigation(activeSession, detId, targetId))
              }
              onFinishDetective={() => commitSession(finishDetectivePhase(activeSession))}
              onQuickHide={() => setQuickHideScreen(true)}
            />
          )}

          {(activeSession.phase === 'CLUE_CIRCLE' || activeSession.phase === 'DISCUSSION') && (
            <ClueAndDiscussionPhase
              t={t}
              language={settings.language}
              session={activeSession}
              onAdvanceSpeaker={() => commitSession(advanceClueSpeaker(activeSession))}
              onStartVoting={() => commitSession(startVotingPhase(activeSession))}
              onAddDrawingStroke={(pid, pts, color) =>
                commitSession(addDrawingStroke(activeSession, pid, pts, color))
              }
            />
          )}

          {(activeSession.phase === 'VOTING' || activeSession.phase === 'TIE_BREAK') && (
            <VotingPhase
              t={t}
              language={settings.language}
              session={activeSession}
              onSubmitConsensus={(targetId) =>
                commitSession(submitConsensusSuspect(activeSession, targetId))
              }
              onSubmitBallot={(voterId, targetId) =>
                commitSession(castSecretBallotAndAdvance(activeSession, voterId, targetId))
              }
            />
          )}

          {(activeSession.phase === 'ROLE_REVEAL_RESULTS' ||
            activeSession.phase === 'LAST_CHANCE_GUESS' ||
            activeSession.phase === 'ROUND_RESULTS' ||
            activeSession.phase === 'TOURNAMENT_RESULTS') && (
            <RevealAndResultsPhase
              t={t}
              language={settings.language}
              session={activeSession}
              reducedMotion={settings.reducedMotion}
              isTournamentOver={isTournamentComplete(activeSession)}
              onContinueAfterReveal={() =>
                commitSession(resolveRevealAndContinue(activeSession))
              }
              onSubmitLastChanceGuess={(guess, timedOut) =>
                commitSession(submitLastChanceGuessAndFinalize(activeSession, guess, timedOut))
              }
              onStartNextRound={() => beginRoundForSession(activeSession, usedHistory)}
              onViewTournamentResults={() => {
                const done = completeTournament(activeSession);
                archiveSessionIfPlayed(done);
                commitSession(done);
              }}
              onPlayTieBreakerRound={() => {
                const extended: GameSession = {
                  ...activeSession,
                  status: 'active',
                  targetRounds: activeSession.roundHistory.length + 1
                };
                beginRoundForSession(extended, usedHistory);
              }}
              onPlayAgain={() => {
                archiveSessionIfPlayed(activeSession);
                const fresh = createGameSession(activeSession.players, activeSession.config);
                beginRoundForSession(fresh, usedHistory);
              }}
              onChangePlayers={() => {
                archiveSessionIfPlayed(activeSession);
                setDraftPlayers(activeSession.players.map((p) => ({ ...p })));
                setDraftConfig(activeSession.config);
                commitSession(null);
                setRoute('setup');
              }}
              onBackHome={() => {
                archiveSessionIfPlayed(activeSession);
                commitSession(null);
                setRoute('home');
              }}
            />
          )}
        </>
      )}
    </div>
  );
};

export default App;
