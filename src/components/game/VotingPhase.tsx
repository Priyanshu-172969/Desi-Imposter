import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, Lock, Scale, ShieldAlert, Users, Vote } from 'lucide-react';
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

  // 1. GROUP CONSENSUS VOTING (open table selection + explicit confirmation banner)
  if (session.config.votingMethod === 'consensus') {
    const selectedPlayer = session.players.find((p) => p.id === selectedTargetId);

    return (
      <div className="screen-container" style={{ gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="pill-badge pill-crimson">
            <Users size={14} />{' '}
            {isTieBreak ? `${t.game.runoffBadge} #${round.runoffRound}` : t.game.groupConsensusBadge}
          </span>
        </div>

        {isTieBreak && (
          <div
            className="surface-card"
            style={{ borderColor: 'var(--accent-gold-border)', background: 'var(--accent-gold-dim)' }}
          >
            <h2 style={{ fontSize: '1.15rem', color: 'var(--accent-gold)' }}>{t.game.tieTitle}</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {t.game.tieBody}
            </p>
          </div>
        )}

        {chaosDef && (round.chaosEvent === 'zero_imposters' || round.chaosEvent === 'all_imposters') && (
          <div
            className="surface-elevated"
            style={{ padding: 12, borderColor: 'var(--accent-crimson-border)', background: 'var(--accent-crimson-dim)' }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--accent-crimson)' }}>
              {language === 'hi' ? chaosDef.nameHi : chaosDef.name}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              {language === 'hi' ? chaosDef.ruleSummaryHi : chaosDef.ruleSummary}
            </div>
          </div>
        )}

        <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.18rem' }}>{t.game.consensusPrompt}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: 10 }}>
            {eligiblePlayers.map((p) => {
              const selected = selectedTargetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setSelectedTargetId(p.id);
                    setConfirmConsensus(false);
                  }}
                  className="surface-elevated"
                  style={{
                    position: 'relative',
                    minHeight: 96,
                    padding: 14,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    borderWidth: selected ? 2 : 1,
                    borderColor: selected ? 'var(--accent-crimson)' : 'var(--border-subtle)',
                    background: selected ? 'var(--accent-crimson-dim)' : undefined
                  }}
                >
                  {selected && (
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: 'var(--accent-crimson)',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Check size={14} />
                    </span>
                  )}
                  <span style={{ fontSize: '2.1rem', lineHeight: 1 }}>{p.avatar}</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {selectedPlayer && confirmConsensus && (
          <div
            role="alert"
            className="surface-elevated"
            style={{
              padding: 14,
              borderColor: 'var(--accent-crimson)',
              background: 'var(--accent-crimson-dim)',
              display: 'flex',
              gap: 10,
              alignItems: 'center'
            }}
          >
            <AlertTriangle size={20} color="var(--accent-crimson)" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              {t.game.consensusConfirmPrefix} <strong>{selectedPlayer.name}</strong> —{' '}
              {t.game.consensusConfirmSuffix}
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
              <Vote size={18} />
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
                {t.common.cancel}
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
                <Check size={18} /> {t.game.lockElimination}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // 2. SECRET PASS-AND-VOTE BALLOT (individual dossier handoff + sealed selection)
  const currentVoter = session.players[round.currentVoterIndex];
  if (!currentVoter) return null;

  if (!voterReady) {
    return (
      <div
        className="screen-container"
        style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 18, minHeight: '85dvh' }}
      >
        {isTieBreak && (
          <div
            className="surface-card"
            style={{ width: '100%', borderColor: 'var(--accent-gold-border)', background: 'var(--accent-gold-dim)' }}
          >
            <Scale size={24} color="var(--accent-gold)" style={{ marginBottom: 6 }} />
            <h3 style={{ color: 'var(--accent-gold)', fontSize: '1.1rem' }}>{t.game.tieTitle}</h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {t.game.tieBody}
            </p>
          </div>
        )}

        <div
          className="surface-dossier"
          style={{
            width: '100%',
            padding: '30px 22px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14
          }}
        >
          <span className="pill-badge pill-gold tabular-nums">
            <Lock size={13} /> {t.game.ballotProgress} {round.currentVoterIndex + 1} {t.game.ofLabel}{' '}
            {session.players.length}
          </span>
          <div style={{ fontSize: '3.1rem', lineHeight: 1 }}>{currentVoter.avatar}</div>
          <div className="section-kicker">{t.game.passPhoneTo}</div>
          <h2 style={{ fontSize: 'clamp(1.7rem, 5.5vw, 2rem)', fontWeight: 800 }}>{currentVoter.name}</h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: 320 }}>
            {t.game.secretBallotPrivacyHint}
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
            <Lock size={18} />
            {t.game.openSecretBallot}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="pill-badge pill-crimson">
          <ShieldAlert size={14} /> {currentVoter.avatar} {currentVoter.name}
        </span>
        <span className="pill-badge pill-gold">
          <Lock size={13} />{' '}
          {isTieBreak ? `${t.game.runoffBadge} #${round.runoffRound}` : t.game.secretBallotBadge}
        </span>
      </div>

      {chaosDef && (round.chaosEvent === 'zero_imposters' || round.chaosEvent === 'all_imposters') && (
        <div
          className="surface-elevated"
          style={{ padding: 12, borderColor: 'var(--accent-crimson-border)', background: 'var(--accent-crimson-dim)' }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--accent-crimson)' }}>
            {language === 'hi' ? chaosDef.nameHi : chaosDef.name}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {language === 'hi' ? chaosDef.ruleSummaryHi : chaosDef.ruleSummary}
          </div>
        </div>
      )}

      <div className="surface-dossier" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ fontSize: '1.25rem' }}>{t.game.whoSuspect}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: 10 }}>
          {eligiblePlayers.map((candidate) => {
            const isSelf = candidate.id === currentVoter.id;
            const disabledSelf = isSelf && eligiblePlayers.length > 1;
            const selected = selectedTargetId === candidate.id;
            return (
              <button
                key={candidate.id}
                type="button"
                aria-pressed={selected}
                disabled={disabledSelf}
                onClick={() => setSelectedTargetId(candidate.id)}
                className="surface-elevated"
                style={{
                  position: 'relative',
                  minHeight: 96,
                  padding: 14,
                  cursor: disabledSelf ? 'not-allowed' : 'pointer',
                  opacity: disabledSelf ? 0.42 : 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? 'var(--accent-crimson)' : 'var(--border-subtle)',
                  background: selected ? 'var(--accent-crimson-dim)' : undefined
                }}
              >
                {selected && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: 'var(--accent-crimson)',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Check size={14} />
                  </span>
                )}
                <span style={{ fontSize: '2rem', lineHeight: 1 }}>{candidate.avatar}</span>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  {candidate.name} {isSelf ? t.game.youTag : ''}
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
