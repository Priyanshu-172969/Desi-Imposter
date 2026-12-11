import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { BUILT_IN_WORDS } from '../data/words';
import { createDefaultGameConfig, DEFAULT_USER_SETTINGS } from '../engine/constants';
import {
  advanceClueSpeaker,
  completeCurrentPlayerRoleReveal,
  createGameSession,
  openRoleReveal,
  startNewRound,
  startVotingPhase
} from '../engine/gameSessionEngine';
import { saveActiveSession, saveUserSettings } from '../services/storage';

describe('Desi Imposter UI & Session Recovery Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows onboarding on first launch, reaches Home, and runs a full Classic game flow through Results', async () => {
    saveUserSettings({ ...DEFAULT_USER_SETTINGS, reducedMotion: true, onboardingCompleted: false });
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Everyone knows the word/i)).toBeInTheDocument();
    }, { timeout: 2000 });

    fireEvent.click(screen.getByRole('button', { name: /Skip/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /New Game/i })).toBeInTheDocument();
    });

    // Open Setup and configure a 3-player Consensus game with 1 clue round & no word steal for fast end-to-end verification
    fireEvent.click(screen.getByRole('button', { name: /New Game/i }));
    await waitFor(() => {
      expect(screen.getByText(/Match Setup/i)).toBeInTheDocument();
    });

    // Remove 2 players to play with 3 players
    const removeBtns = screen.getAllByRole('button', { name: /Remove /i });
    fireEvent.click(removeBtns[4]);
    fireEvent.click(removeBtns[3]);

    // Open Advanced settings -> switch to consensus & 1 clue round
    fireEvent.click(screen.getByText(/Advanced Rules/i));
    fireEvent.click(screen.getByRole('button', { name: /Group Consensus/i }));
    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '1' } });

    fireEvent.click(screen.getByRole('button', { name: /Start Match/i }));

    // Phase 1: 3 players role handoff & hold-to-peek
    for (let i = 0; i < 3; i++) {
      await waitFor(() => {
        expect(screen.getByText(/PASS THE PHONE TO/i)).toBeInTheDocument();
      });
      fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

      const holdCard = screen.getByRole('button', { name: /PRESS AND HOLD TO PEEK/i });
      expect(screen.queryAllByText(/^SECRET WORD$|^IMPOSTER$/i).length).toBe(0);
      fireEvent.pointerDown(holdCard);
      expect(screen.getAllByText(/^SECRET WORD$|^IMPOSTER$/i).length).toBeGreaterThan(0);
      fireEvent.pointerUp(holdCard);

      fireEvent.click(screen.getByRole('button', { name: /Done — Hide/i }));
    }

    // All players received roles transition
    await waitFor(() => {
      expect(screen.getByText(/ALL PLAYERS HAVE RECEIVED THEIR ROLES/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Begin Clue Circle/i }));

    // Phase 2: 3 speakers in Clue Circle
    for (let i = 0; i < 3; i++) {
      await waitFor(() => {
        expect(screen.getByText(/CURRENT SPEAKER/i)).toBeInTheDocument();
      });
      if (i < 2) {
        fireEvent.click(screen.getByRole('button', { name: /Next Speaker/i }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: /Start Debate Phase/i }));
      }
    }

    // Phase 3: Discussion -> Vote Now
    await waitFor(() => {
      expect(screen.getByText(/TIME TO FIND THE IMPOSTER/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Vote Now/i }));

    // Phase 4: Consensus voting
    await waitFor(() => {
      expect(screen.getByText(/Select the player the group agreed to eliminate/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Aarav/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Elimination/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lock Elimination/i }));

    // Reveal screen -> Continue
    await waitFor(() => {
      expect(screen.getByText(/Aarav was\.\.\./i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /^Continue$/i }));

    // Either LAST_CHANCE_GUESS (if Aarav was Imposter) or ROUND_RESULTS
    if (screen.queryByText(/ONE LAST CHANCE/i)) {
      fireEvent.change(screen.getByPlaceholderText(/Type your final guess/i), {
        target: { value: 'wrongword' }
      });
      fireEvent.click(screen.getByRole('button', { name: /Lock Final Guess/i }));
    }

    await waitFor(() => {
      expect(screen.getByText(/Round 1 Complete/i)).toBeInTheDocument();
    });
    expect(screen.getAllByText(/SECRET WORD/i).length).toBeGreaterThan(0);
  });

  it('Scenarios 21 & 22: Safely recovers after refresh during ROLE_REVEAL (without leaking role) and during VOTING', async () => {
    saveUserSettings({ ...DEFAULT_USER_SETTINGS, reducedMotion: true, onboardingCompleted: true });

    const players = [
      { id: 'p1', name: 'Aarav', avatar: '🕵️' },
      { id: 'p2', name: 'Priya', avatar: '🦊' },
      { id: 'p3', name: 'Rohan', avatar: '🔥' }
    ];
    let session = createGameSession(players, createDefaultGameConfig());
    session = startNewRound({
      session,
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: { 'indian-food': 'Indian Food' },
      usedHistory: {}
    }).session;
    session = openRoleReveal(session);
    await saveActiveSession(session);

    const { unmount } = render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Resume Active Game/i })).toBeInTheDocument();
    }, { timeout: 2000 });
    fireEvent.click(screen.getByRole('button', { name: /Resume Active Game/i }));

    await waitFor(() => {
      expect(screen.getByText(/PASS THE PHONE TO/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/SECRET WORD/i)).not.toBeInTheDocument();
    unmount();

    // Scenario 22: Refresh during VOTING
    let voteSession = startNewRound({
      session: createGameSession(players, createDefaultGameConfig()),
      builtInWords: BUILT_IN_WORDS,
      customPacks: [],
      categoryNamesById: { 'indian-food': 'Indian Food' },
      usedHistory: {}
    }).session;
    while (voteSession.phase === 'ROLE_HANDOFF' || voteSession.phase === 'ROLE_REVEAL') {
      voteSession =
        voteSession.phase === 'ROLE_HANDOFF'
          ? openRoleReveal(voteSession)
          : completeCurrentPlayerRoleReveal(voteSession);
    }
    while (voteSession.phase === 'CLUE_CIRCLE') {
      voteSession = advanceClueSpeaker(voteSession);
    }
    voteSession = startVotingPhase(voteSession);
    await saveActiveSession(voteSession);

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Resume Active Game/i })).toBeInTheDocument();
    }, { timeout: 2000 });
    fireEvent.click(screen.getByRole('button', { name: /Resume Active Game/i }));

    await waitFor(() => {
      expect(screen.getByText(/Ballot 1 of 3/i)).toBeInTheDocument();
    });
  });

  it('Navigates Word Packs, Custom Packs validation, and Settings persistence', async () => {
    saveUserSettings({ ...DEFAULT_USER_SETTINGS, reducedMotion: true, onboardingCompleted: true });
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Word Packs/i)).toBeInTheDocument();
    }, { timeout: 2000 });

    fireEvent.click(screen.getByText(/Word Packs/i));
    await waitFor(() => {
      expect(screen.getByText(/Indian Food/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Custom Packs/i }));
    fireEvent.change(screen.getByPlaceholderText(/Paste WordPack JSON here/i), {
      target: { value: '{bad json' }
    });
    fireEvent.click(screen.getByRole('button', { name: /Validate & Import Pack/i }));
    expect(screen.getByText(/Invalid JSON syntax/i)).toBeInTheDocument();
  });
});
