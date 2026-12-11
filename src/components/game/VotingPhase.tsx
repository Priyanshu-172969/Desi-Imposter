import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, Lock, Scale, ShieldAlert, Vote } from 'lucide-react';
import { CHAOS_EVENTS } from '../../engine/constants';
import type { UITranslations } from '../../i18n/translations';
import { hapticService } from '../../services/haptics';
import { soundService } from '../../services/audio';
import type { GameSession, LanguageCode } from '../../types/game';

interface VotingPhaseProps {
  t: UITranslations;
  language: LanguageCode;
  session: GameSession;
  onSubmitConsensus: (targetId: string) => void;
  onSubmitBallot: (voterId: string, targetId: string) => void;
}

export const VotingPhase: React.FC<VotingPhaseProps> = (props) => {
  const { session } = props;
  const round = session.currentRound;
  const isTieBreak = session.phase === 'TIE_BREAK';
  const runoffRound = round?.runoffRound ?? 0;
  const currentVoterIndex = round?.currentVoterIndex ?? 0;

  // Tie sound effect (called unconditionally before any early returns)
  useEffect(() => {
    if (round && isTieBreak) {
      soundService.play('tie');
      hapticService.trigger('warning');
    }
  }, [round, isTieBreak, runoffRound]);

  if (!round) return null;

  return (
    <VotingTurnView
      key={`${session.phase}_${currentVoterIndex}_${runoffRound}`}
      {...props}
    />
  );
};

const VotingTurnView: React.FC<VotingPhaseProps> = ({
  t,
  language,
  session,
  onSubmitConsensus,
  onSubmitBallot
}) => {
  const round = session.currentRound!;
  const isTieBreak = session.phase === 'TIE_BREAK';

  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [confirmConsensus, setConfirmConsensus] = useState(false);
  const [voterReady, setVoterReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const eligiblePlayers = session.players.filter((p) =>
    round.eligibleCandidates.includes(p.id)
  );
  const chaosDef = round.chaosEvent ? CHAOS_EVENTS[round.chaosEvent] : null;

  // CONSENSUS VOTING
  if (session.config.votingMethod === 'consensus') {
    const selectedPlayer = session.players.find((p) => p.id === selectedTargetId);

    return (
      <div className="screen-container" style={{ gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="pill-badge pill-crimson">
            <Vote size={14} /> {isTieBreak ? `RUNOFF #${round.runoffRound}` : 'GROUP CONSENSUS'}
          </span>
        </div>

        {isTieBreak && (
          <div className="surface-card" style={{ borderColor: 'var(--accent-gold)', background: 'var(--accent-gold-dim)' }}>
            <h2 style={{ fontSize: '1.15rem', color: 'var(--accent-gold)' }}>{t.game.tieTitle}</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {t.game.tieBody}
            </p>
          </div>
        )}

        {chaosDef && (round.chaosEvent === 'zero_imposters' || round.chaosEvent === 'all_imposters') && (
          <div className="surface-elevated" style={{ padding: 12, borderColor: 'rgba(255,46,84,0.35)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent-crimson)' }}>
              {language === 'hi' ? chaosDef.nameHi : chaosDef.name}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              {language === 'hi' ? chaosDef.ruleSummaryHi : chaosDef.ruleSummary}
            </div>
          </div>
        )}

        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.15rem' }}>{t.game.consensusPrompt}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: 10 }}>
            {eligiblePlayers.map((p) => {
              const selected = selectedTargetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedTargetId(p.id);
                    setConfirmConsensus(false);
                  }}
                  className="surface-elevated"
                  style={{
                    padding: 14,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    borderColor: selected ? 'var(--accent-crimson)' : 'var(--border-subtle)',
                    background: selected ? 'var(--accent-crimson-dim)' : undefined
                  }}
                >
                  <span style={{ fontSize: '2rem' }}>{p.avatar}</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {selectedPlayer && confirmConsensus && (
          <div className="surface-elevated" style={{ padding: 14, borderColor: 'var(--accent-crimson)', display: 'flex', gap: 10, alignItems: 'center' }}>
            <AlertTriangle size={20} color="var(--accent-crimson)" />
            <span style={{ fontSize: '0.88rem' }}>
              Confirm elimination of <strong>{selectedPlayer.name}</strong>? This reveals their role immediately.
            </span>
          </div>
        )}

        <div className="sticky-bottom-bar" style={{ display: 'flex', gap: 10 }}>
          {!confirmConsensus ? (
            <button
              type="button"
              className="btn btn-crimson btn-lg"
              style={{ width: '100%' }}
              disabled={!selectedTargetId}
              onClick={() => setConfirmConsensus(true)}
            >
              {t.game.confirmSuspect}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                style={{ flex: 1 }}
                onClick={() => setConfirmConsensus(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-crimson btn-lg"
                style={{ flex: 2 }}
                disabled={isSubmitting || !selectedTargetId}
                onClick={() => {
                  if (!selectedTargetId || isSubmitting) return;
                  setIsSubmitting(true);
                  soundService.play('vote_complete');
                  hapticService.trigger('vote');
                  onSubmitConsensus(selectedTargetId);
                }}
              >
                <Check size={18} /> Lock Elimination
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // SECRET PASS-AND-VOTE BALLOT
  const currentVoter = session.players[round.currentVoterIndex];
  if (!currentVoter) return null;

  if (!voterReady) {
    return (
      <div
        className="screen-container"
        style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 18, minHeight: '85dvh' }}
      >
        {isTieBreak && (
          <div className="surface-card" style={{ width: '100%', borderColor: 'var(--accent-gold)', background: 'var(--accent-gold-dim)' }}>
            <Scale size={24} color="var(--accent-gold)" style={{ marginBottom: 6 }} />
            <h3 style={{ color: 'var(--accent-gold)', fontSize: '1.1rem' }}>{t.game.tieTitle}</h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {t.game.tieBody}
            </p>
          </div>
        )}

        <div className="surface-card" style={{ width: '100%', padding: '30px 22px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <span className="pill-badge">
            <Lock size={13} /> Ballot {round.currentVoterIndex + 1} of {session.players.length}
          </span>
          <div style={{ fontSize: '2.8rem' }}>{currentVoter.avatar}</div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>
            {t.game.passPhoneTo}
          </div>
          <h2 style={{ fontSize: '1.9rem', fontWeight: 800 }}>{currentVoter.name}</h2>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Cast your secret vote privately. Previous ballots are locked and hidden.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: 6 }}
            onClick={() => {
              soundService.play('handoff');
              setVoterReady(true);
            }}
          >
            Open My Secret Ballot
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="pill-badge pill-crimson">
          <ShieldAlert size={14} /> {currentVoter.avatar} {currentVoter.name}
        </span>
        {isTieBreak && <span className="pill-badge pill-gold">RUNOFF #{round.runoffRound}</span>}
      </div>

      {chaosDef && (round.chaosEvent === 'zero_imposters' || round.chaosEvent === 'all_imposters') && (
        <div className="surface-elevated" style={{ padding: 12, borderColor: 'rgba(255,46,84,0.35)' }}>
          <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--accent-crimson)' }}>
            {language === 'hi' ? chaosDef.nameHi : chaosDef.name}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {language === 'hi' ? chaosDef.ruleSummaryHi : chaosDef.ruleSummary}
          </div>
        </div>
      )}

      <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: '1.25rem' }}>{t.game.whoSuspect}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: 10 }}>
          {eligiblePlayers.map((candidate) => {
            const isSelf = candidate.id === currentVoter.id;
            const selected = selectedTargetId === candidate.id;
            return (
              <button
                key={candidate.id}
                type="button"
                disabled={isSelf && eligiblePlayers.length > 1}
                onClick={() => setSelectedTargetId(candidate.id)}
                className="surface-elevated"
                style={{
                  padding: 14,
                  cursor: isSelf && eligiblePlayers.length > 1 ? 'not-allowed' : 'pointer',
                  opacity: isSelf && eligiblePlayers.length > 1 ? 0.4 : 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  borderColor: selected ? 'var(--accent-crimson)' : 'var(--border-subtle)',
                  background: selected ? 'var(--accent-crimson-dim)' : undefined
                }}
              >
                <span style={{ fontSize: '1.9rem' }}>{candidate.avatar}</span>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  {candidate.name} {isSelf ? '(You)' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="sticky-bottom-bar">
        <button
          type="button"
          className="btn btn-crimson btn-lg"
          style={{ width: '100%' }}
          disabled={!selectedTargetId || isSubmitting}
          onClick={() => {
            if (!selectedTargetId || isSubmitting) return;
            setIsSubmitting(true);
            const isLastVoter = round.currentVoterIndex === session.players.length - 1;
            soundService.play(isLastVoter ? 'vote_complete' : 'vote_submit');
            hapticService.trigger('vote');
            onSubmitBallot(currentVoter.id, selectedTargetId);
          }}
        >
          <Lock size={18} />
          {t.game.confirmBallot}
        </button>
      </div>
    </div>
  );
};
