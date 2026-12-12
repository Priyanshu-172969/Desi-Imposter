import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { RoleDistributionPhase } from '../components/game/RoleDistributionPhase';
import { HowToPlayScreen } from '../components/screens/HowToPlayScreen';
import { OnboardingScreen } from '../components/screens/OnboardingScreen';
import { SettingsScreen } from '../components/screens/SettingsScreen';
import { WordPacksScreen } from '../components/screens/WordPacksScreen';
import { BUILT_IN_WORDS } from '../data/words';
import { createDefaultGameConfig, DEFAULT_USER_SETTINGS } from '../engine/constants';
import {
  createGameSession,
  openRoleReveal,
  startNewRound
} from '../engine/gameSessionEngine';
import { TRANSLATIONS } from '../i18n/translations';
import * as storageService from '../services/storage';
import { saveUserSettings } from '../services/storage';
import type { GameSession } from '../types/game';

function buildRevealSession(mode: 'classic' | 'undercover' = 'classic'): GameSession {
  const players = [
    { id: 'p1', name: 'Aarav', avatar: '🕵️' },
    { id: 'p2', name: 'Priya', avatar: '🦊' },
    { id: 'p3', name: 'Rohan', avatar: '🔥' }
  ];
  const cfg = {
    ...createDefaultGameConfig(),
    mode,
    imposterCount: mode === 'undercover' ? 0 : 1,
    undercoverCount: mode === 'undercover' ? 1 : 0
  };
  let session = createGameSession(players, cfg);
  session = startNewRound({
    session,
    builtInWords: BUILT_IN_WORDS,
    customPacks: [],
    categoryNamesById: { 'indian-food': 'Indian Food' },
    usedHistory: {}
  }).session;
  return openRoleReveal(session);
}

describe('Redesign UI & Privacy Regression Tests', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.lang = 'en';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  });

  it('HoldToPeekCard conceals secret immediately on pointer release, leave, cancel, lostpointercapture, and blur button focus', () => {
    const session = buildRevealSession('classic');
    const t = TRANSLATIONS.en;

    render(
      <RoleDistributionPhase
        t={t}
        language="en"
        session={session}
        reducedMotion={true}
        onOpenReveal={vi.fn()}
        onCompletePlayerReveal={vi.fn()}
        onOpenDetectivePeek={vi.fn()}
        onPerformDetectiveCheck={vi.fn()}
        onFinishDetective={vi.fn()}
        onQuickHide={vi.fn()}
      />
    );

    const card = screen.getByRole('button', { name: /PRESS AND HOLD TO PEEK/i });
    const doneBtn = screen.getByRole('button', { name: /Done — Hide/i });
    expect(doneBtn).toBeDisabled();

    // Plain click without hold must not reveal or enable done button
    fireEvent.click(card);
    expect(screen.queryByText(/^SECRET WORD$|^IMPOSTER$/i)).not.toBeInTheDocument();
    expect(doneBtn).toBeDisabled();

    // Pointer hold -> leave hides immediately
    fireEvent.pointerDown(card);
    expect(screen.getAllByText(/^SECRET WORD$|^IMPOSTER$/i).length).toBeGreaterThan(0);
    expect(doneBtn).not.toBeDisabled();
    fireEvent.pointerLeave(card);
    expect(screen.queryByText(/^SECRET WORD$|^IMPOSTER$/i)).not.toBeInTheDocument();

    // Pointer hold -> cancel hides immediately
    fireEvent.pointerDown(card);
    expect(screen.getAllByText(/^SECRET WORD$|^IMPOSTER$/i).length).toBeGreaterThan(0);
    fireEvent.pointerCancel(card);
    expect(screen.queryByText(/^SECRET WORD$|^IMPOSTER$/i)).not.toBeInTheDocument();

    // Pointer hold -> lostpointercapture hides immediately
    fireEvent.pointerDown(card);
    expect(screen.getAllByText(/^SECRET WORD$|^IMPOSTER$/i).length).toBeGreaterThan(0);
    fireEvent.lostPointerCapture(card);
    expect(screen.queryByText(/^SECRET WORD$|^IMPOSTER$/i)).not.toBeInTheDocument();

    // Pointer hold -> element blur hides immediately
    fireEvent.pointerDown(card);
    expect(screen.getAllByText(/^SECRET WORD$|^IMPOSTER$/i).length).toBeGreaterThan(0);
    fireEvent.blur(card);
    expect(screen.queryByText(/^SECRET WORD$|^IMPOSTER$/i)).not.toBeInTheDocument();
  });

  it('HoldToPeekCard supports Space/Enter press-hold and release without tap leak, and activates Privacy Shield on window blur, pagehide, and visibilitychange', () => {
    const session = buildRevealSession('classic');
    const t = TRANSLATIONS.en;

    render(
      <RoleDistributionPhase
        t={t}
        language="en"
        session={session}
        reducedMotion={true}
        onOpenReveal={vi.fn()}
        onCompletePlayerReveal={vi.fn()}
        onOpenDetectivePeek={vi.fn()}
        onPerformDetectiveCheck={vi.fn()}
        onFinishDetective={vi.fn()}
        onQuickHide={vi.fn()}
      />
    );

    const card = screen.getByRole('button', { name: /PRESS AND HOLD TO PEEK/i });

    // Keyboard Space hold & release
    fireEvent.keyDown(card, { code: 'Space' });
    expect(screen.getAllByText(/^SECRET WORD$|^IMPOSTER$/i).length).toBeGreaterThan(0);
    fireEvent.keyUp(card, { code: 'Space' });
    expect(screen.queryByText(/^SECRET WORD$|^IMPOSTER$/i)).not.toBeInTheDocument();

    // Keyboard Enter hold -> window blur raises Privacy Shield and hides secret
    fireEvent.keyDown(card, { code: 'Enter' });
    expect(screen.getAllByText(/^SECRET WORD$|^IMPOSTER$/i).length).toBeGreaterThan(0);
    act(() => {
      window.dispatchEvent(new Event('blur'));
    });
    expect(screen.getByText(/Privacy Shield Active/i)).toBeInTheDocument();
    expect(screen.queryByText(/^SECRET WORD$|^IMPOSTER$/i)).not.toBeInTheDocument();

    // Resume from shield
    fireEvent.click(screen.getByRole('button', { name: /Resume Safely/i }));
    const cardAfterBlur = screen.getByRole('button', { name: /PRESS AND HOLD TO PEEK/i });
    expect(screen.queryByText(/^SECRET WORD$|^IMPOSTER$/i)).not.toBeInTheDocument();

    // pagehide raises Privacy Shield and hides active reveal
    fireEvent.pointerDown(cardAfterBlur);
    expect(screen.getAllByText(/^SECRET WORD$|^IMPOSTER$/i).length).toBeGreaterThan(0);
    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(screen.getByText(/Privacy Shield Active/i)).toBeInTheDocument();

    // visibilitychange hidden raises Privacy Shield
    fireEvent.click(screen.getByRole('button', { name: /Resume Safely/i }));
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(screen.getByText(/Privacy Shield Active/i)).toBeInTheDocument();
  });

  it('Undercover player card conceals Undercover role label and displays as Civilian card', () => {
    const session = buildRevealSession('undercover');
    const round = session.currentRound!;
    const undercoverIdx = round.handoffOrder.findIndex(
      (pid) => round.assignments[pid].role === 'undercover'
    );
    expect(undercoverIdx).toBeGreaterThanOrEqual(0);

    const undercoverTurnSession: GameSession = {
      ...session,
      currentRound: {
        ...round,
        currentHandoffIndex: undercoverIdx
      }
    };

    render(
      <RoleDistributionPhase
        t={TRANSLATIONS.en}
        language="en"
        session={undercoverTurnSession}
        reducedMotion={true}
        onOpenReveal={vi.fn()}
        onCompletePlayerReveal={vi.fn()}
        onOpenDetectivePeek={vi.fn()}
        onPerformDetectiveCheck={vi.fn()}
        onFinishDetective={vi.fn()}
        onQuickHide={vi.fn()}
      />
    );

    const card = screen.getByRole('button', { name: /PRESS AND HOLD TO PEEK/i });
    fireEvent.pointerDown(card);
    expect(screen.getByText(/^SECRET WORD$/)).toBeInTheDocument();
    expect(screen.queryByText(/UNDERCOVER/i)).not.toBeInTheDocument();
  });

  it('Synchronizes document.documentElement.lang, theme attribute, reduced-motion class, and localized Hindi UI', async () => {
    saveUserSettings({
      ...DEFAULT_USER_SETTINGS,
      language: 'hi',
      theme: 'light',
      reducedMotion: true,
      onboardingCompleted: true
    });

    const { container } = render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /नया गेम/i })).toBeInTheDocument();
    }, { timeout: 2000 });

    expect(document.documentElement.lang).toBe('hi');
    const shell = container.querySelector('.app-shell');
    expect(shell).toHaveAttribute('data-theme', 'light');
    expect(shell).toHaveClass('reduced-motion');

    // Open How to Play and verify Hindi rules render instead of English hard-coding
    fireEvent.click(screen.getByRole('button', { name: TRANSLATIONS.hi.home.howToPlay }));
    await waitFor(() => {
      expect(screen.getByText(/5-चरणीय गेम प्रक्रिया/i)).toBeInTheDocument();
      expect(screen.getByText(/पास-एंड-प्ले गोपनीयता सूचना/i)).toBeInTheDocument();
    });

    // Switch back to English via Settings and verify document lang sync
    fireEvent.click(screen.getByRole('button', { name: TRANSLATIONS.hi.common.back }));
    fireEvent.click(screen.getByRole('button', { name: TRANSLATIONS.hi.home.settings }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'English' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(document.documentElement.lang).toBe('en');
  });

  it('OnboardingScreen updates accessible aria-current step dots and WordPacksScreen PillTabBar switches tabs cleanly', () => {
    const onComplete = vi.fn();
    const { rerender } = render(
      <OnboardingScreen t={TRANSLATIONS.en} reducedMotion={true} onComplete={onComplete} />
    );

    const slide2Dot = screen.getByRole('button', { name: /Slide 2/i });
    fireEvent.click(slide2Dot);
    expect(slide2Dot).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText(/Give clues\. Read the room/i)).toBeInTheDocument();

    rerender(
      <WordPacksScreen
        t={TRANSLATIONS.en}
        language="en"
        builtInWords={BUILT_IN_WORDS}
        customPacks={[]}
        usedHistory={{}}
        onResetDeck={vi.fn()}
        onResetAllDecks={vi.fn()}
        onSaveCustomPacks={vi.fn()}
        onBack={vi.fn()}
      />
    );

    const aiTab = screen.getByRole('button', { name: /AI Generator/i });
    fireEvent.click(aiTab);
    expect(aiTab).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Optional AI Theme Generator/i)).toBeInTheDocument();

    // Also render HowToPlayScreen directly in Hindi
    rerender(
      <HowToPlayScreen t={TRANSLATIONS.hi} onReplayOnboarding={vi.fn()} onBack={vi.fn()} />
    );
    expect(screen.getByText(TRANSLATIONS.hi.howToPlay.replayOnboarding)).toBeInTheDocument();
  });

  function makeJsonFile(contents: string, name = 'backup.json'): File {
    const file = new File([contents], name, { type: 'application/json' });
    Object.defineProperty(file, 'text', {
      configurable: true,
      value: () => Promise.resolve(contents)
    });
    return file;
  }

  function renderSettingsImport(
    lang: 'en' | 'hi' = 'en',
    onReloadAfterImport = vi.fn().mockResolvedValue(undefined)
  ) {
    const t = TRANSLATIONS[lang];
    const { container } = render(
      <SettingsScreen
        t={t}
        settings={{ ...DEFAULT_USER_SETTINGS, language: lang }}
        onUpdateSettings={vi.fn()}
        onClearAllData={vi.fn().mockResolvedValue(undefined)}
        onReloadAfterImport={onReloadAfterImport}
        onBack={vi.fn()}
      />
    );
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    return { t, fileInput, onReloadAfterImport };
  }

  it('SettingsScreen imports a valid backup, reloads app data, and shows success status', async () => {
    const { t, fileInput, onReloadAfterImport } = renderSettingsImport('en');
    const validPayload = JSON.stringify({
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      settings: { ...DEFAULT_USER_SETTINGS, language: 'en' },
      data: {
        playerGroups: [],
        customPacks: [],
        usedWordHistory: {},
        activeSession: null,
        completedSessions: []
      }
    });

    fireEvent.change(fileInput, { target: { files: [makeJsonFile(validPayload)] } });

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(t.settings.statusBackupImported);
    });
    expect(onReloadAfterImport).toHaveBeenCalledTimes(1);
  });

  it('SettingsScreen rejects malformed JSON without reloading or showing success status', async () => {
    const { t, fileInput, onReloadAfterImport } = renderSettingsImport('en');

    fireEvent.change(fileInput, { target: { files: [makeJsonFile('{not valid json')] } });

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(t.settings.statusImportFailed);
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Could not parse backup JSON/i);
    expect(screen.queryByText(t.settings.statusBackupImported)).not.toBeInTheDocument();
    expect(onReloadAfterImport).not.toHaveBeenCalled();
  });

  it('SettingsScreen rejects invalid backup structure without reloading or showing success status', async () => {
    const { t, fileInput, onReloadAfterImport } = renderSettingsImport('en');

    fireEvent.change(fileInput, { target: { files: [makeJsonFile('{"invalid":"payload"}')] } });

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(t.settings.statusImportFailed);
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Invalid backup format/i);
    expect(screen.queryByText(t.settings.statusBackupImported)).not.toBeInTheDocument();
    expect(onReloadAfterImport).not.toHaveBeenCalled();
  });

  it('SettingsScreen rejects unsupported future schema version without reloading or showing success status', async () => {
    const { t, fileInput, onReloadAfterImport } = renderSettingsImport('en');
    const futurePayload = JSON.stringify({
      schemaVersion: 99,
      data: { playerGroups: [] }
    });

    fireEvent.change(fileInput, { target: { files: [makeJsonFile(futurePayload)] } });

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(t.settings.statusImportFailed);
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Backup schema version 99 is newer than supported/i);
    expect(screen.queryByText(t.settings.statusBackupImported)).not.toBeInTheDocument();
    expect(onReloadAfterImport).not.toHaveBeenCalled();
  });

  it('SettingsScreen shows result.error cleanly and skips reload on importFullBackup ok: false and catches file read errors', async () => {
    vi.spyOn(storageService, 'importFullBackup').mockResolvedValue({
      ok: false,
      error: 'Simulated storage failure.'
    });
    const { t, fileInput, onReloadAfterImport } = renderSettingsImport('hi');

    fireEvent.change(fileInput, { target: { files: [makeJsonFile('{}')] } });

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(t.settings.statusImportFailed);
    });
    expect(screen.getByRole('status')).toHaveTextContent('Simulated storage failure.');
    expect(screen.queryByText(t.settings.statusBackupImported)).not.toBeInTheDocument();
    expect(onReloadAfterImport).not.toHaveBeenCalled();

    // Verify try/catch path for file-reading errors
    const unreadableFile = makeJsonFile('');
    Object.defineProperty(unreadableFile, 'text', {
      configurable: true,
      value: () => Promise.reject(new Error('Disk read failed'))
    });
    fireEvent.change(fileInput, { target: { files: [unreadableFile] } });

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(t.settings.statusImportFailed);
    });
    expect(screen.queryByText(t.settings.statusBackupImported)).not.toBeInTheDocument();
    expect(onReloadAfterImport).not.toHaveBeenCalled();
  });
});
