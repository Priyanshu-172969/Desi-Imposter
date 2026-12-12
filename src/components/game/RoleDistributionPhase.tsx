import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Eye, EyeOff, Fingerprint, Lock, Search, ShieldAlert, Sparkles } from 'lucide-react';
import { CHAOS_EVENTS } from '../../engine/constants';
import type { UITranslations } from '../../i18n/translations';
import { hapticService } from '../../services/haptics';
import { soundService } from '../../services/audio';
import type { GameSession, LanguageCode } from '../../types/game';

interface RoleDistributionPhaseProps {
  t: UITranslations;
  language: LanguageCode;
  session: GameSession;
  reducedMotion: boolean;
  onOpenReveal: () => void;
  onCompletePlayerReveal: () => void;
  onOpenDetectivePeek: () => void;
  onPerformDetectiveCheck: (detectiveId: string, targetId: string) => void;
  onFinishDetective: () => void;
  onQuickHide: () => void;
}

export const RoleDistributionPhase: React.FC<RoleDistributionPhaseProps> = ({
  t,
  language,
  session,
  reducedMotion,
  onOpenReveal,
  onCompletePlayerReveal,
  onOpenDetectivePeek,
  onPerformDetectiveCheck,
  onFinishDetective,
  onQuickHide
}) => {
  const [allDoneScreen, setAllDoneScreen] = useState(false);
  const [privacyBlurred, setPrivacyBlurred] = useState(false);

  const round = session.currentRound;

  // Anti-peek: immediately raise privacy curtain if tab/app goes into background or loses window focus
  useEffect(() => {
    const activateShield = () => setPrivacyBlurred(true);
    const onVisibility = () => {
      if (document.hidden) {
        activateShield();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', activateShield);
    window.addEventListener('pagehide', activateShield);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', activateShield);
      window.removeEventListener('pagehide', activateShield);
    };
  }, []);

  if (!round) return null;

  if (privacyBlurred) {
    return (
      <div
        className="screen-container"
        style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 18, minHeight: '85dvh' }}
      >
        <div className="surface-dossier" style={{ padding: 28, maxWidth: 420, width: '100%' }}>
          <Lock size={40} color="var(--accent-gold)" style={{ marginBottom: 12 }} />
          <h2 style={{ marginBottom: 8 }}>{t.common.privacyShieldTitle}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 18, lineHeight: 1.5 }}>
            {t.common.privacyShieldDesc}
          </p>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            onClick={() => setPrivacyBlurred(false)}
          >
            {t.common.resumeSafely}
          </button>
        </div>
      </div>
    );
  }

  // Transition card after all players have received roles
  if (allDoneScreen) {
    return (
      <div
        className="screen-container"
        style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 20, minHeight: '85dvh' }}
      >
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="surface-dossier"
          style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}
        >
          <Sparkles size={40} color="var(--accent-cyan)" />
          <h2 style={{ fontSize: '1.38rem' }}>{t.game.allRolesDistributed}</h2>
          {round.chaosEvent && (
            <div
              className="surface-elevated"
              style={{
                padding: 14,
                width: '100%',
                borderColor: 'var(--accent-crimson-border)',
                background: 'var(--accent-crimson-dim)'
              }}
            >
              <span className="pill-badge pill-crimson" style={{ marginBottom: 8 }}>
                {t.game.chaosTwistActive}
              </span>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-crimson)' }}>
                {language === 'hi' ? CHAOS_EVENTS[round.chaosEvent].nameHi : CHAOS_EVENTS[round.chaosEvent].name}
              </h3>
              <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {language === 'hi'
                  ? CHAOS_EVENTS[round.chaosEvent].ruleSummaryHi
                  : CHAOS_EVENTS[round.chaosEvent].ruleSummary}
              </p>
            </div>
          )}
          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            onClick={() => {
              setAllDoneScreen(false);
              onCompletePlayerReveal();
            }}
          >
            {t.game.startClueCircle}
          </button>
        </motion.div>
      </div>
    );
  }

  // Detective Hand-off & Peek
  if (session.phase === 'DETECTIVE_HANDOFF' || session.phase === 'DETECTIVE_PEEK') {
    const detectiveEntry = Object.values(round.assignments).find((a) => a.role === 'detective');
    const detectivePlayer = session.players.find((p) => p.id === detectiveEntry?.playerId);
    if (!detectivePlayer) return null;

    if (session.phase === 'DETECTIVE_HANDOFF') {
      return (
        <div
          className="screen-container"
          style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 20, minHeight: '85dvh' }}
        >
          <div className="surface-dossier" style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
            <span className="pill-badge pill-gold">{t.game.privateInvestigation}</span>
            <Search size={40} color="var(--accent-gold)" />
            <div className="section-kicker">{t.game.passPhoneTo}</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
              {detectivePlayer.avatar} {detectivePlayer.name}
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              {t.game.privacyWarning}
            </p>
            <button
              type="button"
              className="btn btn-gold btn-lg"
              style={{ width: '100%' }}
              onClick={() => {
                soundService.play('handoff');
                onOpenDetectivePeek();
              }}
            >
              {t.game.continueBtn}
            </button>
          </div>
        </div>
      );
    }

    const check = round.detectiveCheck;
    const checkedPlayer = check ? session.players.find((p) => p.id === check.targetId) : null;

    const getAlignmentLabel = (alignment: string): string => {
      if (alignment === 'civilian') return t.game.civilianRoleLabel;
      if (alignment === 'imposter') return t.game.imposterRoleLabel;
      if (alignment === 'undercover') return t.game.undercoverRoleLabel;
      if (alignment === 'mr_white') return t.game.mrWhiteRoleLabel;
      if (alignment === 'jester') return t.game.jesterRoleLabel;
      return alignment.replace('_', ' ');
    };

    return (
      <div className="screen-container" style={{ justifyContent: 'center', gap: 18, minHeight: '85dvh' }}>
        <div className="surface-dossier" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="pill-badge pill-gold">
              <Search size={14} /> {t.game.detectiveScanBadge}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onQuickHide}>
              <EyeOff size={16} /> {t.game.quickHide}
            </button>
          </div>

          {!check ? (
            <>
              <h2 style={{ fontSize: '1.25rem' }}>
                {detectivePlayer.name}, {t.game.detectivePickTarget}
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
                {session.players
                  .filter((p) => p.id !== detectivePlayer.id)
                  .map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        soundService.play('card_reveal');
                        hapticService.trigger('special');
                        onPerformDetectiveCheck(detectivePlayer.id, target.id);
                      }}
                    >
                      {target.avatar} {target.name}
                    </button>
                  ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14, padding: '12px 0' }}>
              <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                {t.game.alignmentReportFor} <strong>{checkedPlayer?.name}</strong>
              </div>
              <div
                style={{
                  fontSize: '1.7rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-display)',
                  color:
                    check.alignment === 'civilian'
                      ? 'var(--accent-cyan)'
                      : check.alignment === 'imposter' || check.alignment === 'undercover'
                        ? 'var(--accent-crimson)'
                        : 'var(--accent-gold)',
                  textTransform: 'uppercase'
                }}
              >
                {getAlignmentLabel(check.alignment)}
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  soundService.play('card_hide');
                  onFinishDetective();
                }}
              >
                {t.game.hideBeginClues}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Standard Role Handoff & Hold-to-Reveal
  const currentPlayerId = round.handoffOrder[round.currentHandoffIndex];
  const currentPlayer = session.players.find((p) => p.id === currentPlayerId);
  const assignment = round.assignments[currentPlayerId];
  if (!currentPlayer || !assignment) return null;

  if (session.phase === 'ROLE_HANDOFF') {
    return (
      <div
        className="screen-container"
        style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 20, minHeight: '85dvh' }}
      >
        <motion.div
          key={currentPlayer.id}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-dossier"
          style={{
            width: '100%',
            padding: '32px 22px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16
          }}
        >
          <span className="pill-badge tabular-nums">
            {t.game.playerProgress} {round.currentHandoffIndex + 1} / {round.handoffOrder.length}
          </span>
          <div style={{ fontSize: '3.4rem', lineHeight: 1 }}>{currentPlayer.avatar}</div>
          <div className="section-kicker">{t.game.passPhoneTo}</div>
          <h2 style={{ fontSize: 'clamp(1.7rem, 6vw, 2.15rem)', fontWeight: 800 }}>{currentPlayer.name}</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem', maxWidth: 320 }}>
            {t.game.privacyWarning}
          </p>

          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: 8 }}
            onClick={() => {
              soundService.play('handoff');
              onOpenReveal();
            }}
          >
            {t.game.continueBtn}
          </button>
        </motion.div>
      </div>
    );
  }

  // ROLE_REVEAL (Hold-to-Peek) keyed by player turn so state resets naturally without effect setState
  return (
    <HoldToPeekCard
      key={`${session.phase}_${round.currentHandoffIndex}_${currentPlayer.id}`}
      t={t}
      currentPlayer={currentPlayer}
      assignment={assignment}
      isLastPlayer={round.currentHandoffIndex === round.handoffOrder.length - 1}
      hasDetective={Object.values(round.assignments).some((a) => a.role === 'detective')}
      onQuickHide={onQuickHide}
      onFinishTurn={(showAllDone) => {
        if (showAllDone) {
          setAllDoneScreen(true);
        } else {
          onCompletePlayerReveal();
        }
      }}
    />
  );
};

interface HoldToPeekCardProps {
  t: UITranslations;
  currentPlayer: GameSession['players'][number];
  assignment: NonNullable<GameSession['currentRound']>['assignments'][string];
  isLastPlayer: boolean;
  hasDetective: boolean;
  onQuickHide: () => void;
  onFinishTurn: (showAllDone: boolean) => void;
}

const HoldToPeekCard: React.FC<HoldToPeekCardProps> = ({
  t,
  currentPlayer,
  assignment,
  isLastPlayer,
  hasDetective,
  onQuickHide,
  onFinishTurn
}) => {
  const [isPeeking, setIsPeeking] = useState(false);
  const [hasPeekedThisTurn, setHasPeekedThisTurn] = useState(false);
  const isPeekingRef = useRef(false);

  const startPeek = useCallback(() => {
    if (!isPeekingRef.current) {
      isPeekingRef.current = true;
      setIsPeeking(true);
      setHasPeekedThisTurn(true);
      soundService.play('card_reveal');
      hapticService.trigger('reveal');
    }
  }, []);

  const stopPeek = useCallback((silent = false) => {
    if (isPeekingRef.current) {
      isPeekingRef.current = false;
      setIsPeeking(false);
      if (!silent) {
        soundService.play('card_hide');
      }
    }
  }, []);

  // Synchronous secret concealment across visibility loss, window blur, pagehide, and unmount
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        stopPeek(true);
      }
    };
    const onLoseFocus = () => stopPeek(true);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onLoseFocus);
    window.addEventListener('pagehide', onLoseFocus);
    return () => {
      isPeekingRef.current = false;
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onLoseFocus);
      window.removeEventListener('pagehide', onLoseFocus);
    };
  }, [stopPeek]);

  const isHostile = assignment.role === 'imposter';
  const isSpecial =
    assignment.role === 'mr_white' || assignment.role === 'jester' || assignment.role === 'detective';

  const cardAccent = isHostile
    ? 'var(--accent-crimson)'
    : isSpecial
      ? 'var(--accent-gold)'
      : 'var(--accent-cyan)';

  const liquidTint = isHostile
    ? 'var(--accent-crimson-dim)'
    : isSpecial
      ? 'var(--accent-gold-dim)'
      : 'var(--accent-cyan-dim)';

  return (
    <div className="screen-container no-select" style={{ justifyContent: 'space-between', minHeight: '88dvh', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span className="pill-badge">
          {currentPlayer.avatar} {currentPlayer.name}
        </span>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            stopPeek(true);
            onQuickHide();
          }}
        >
          <EyeOff size={16} /> {t.game.quickHide}
        </button>
      </div>

      {/* Hold-to-peek Interactive Card (native button; only reveals while actively held, never via tap/click) */}
      <button
        type="button"
        aria-label={`${t.game.holdToPeek} for ${currentPlayer.name}`}
        className="surface-card hold-card no-select"
        data-peeking={isPeeking ? 'true' : 'false'}
        onPointerDown={(e) => {
          e.preventDefault();
          try {
            e.currentTarget.setPointerCapture?.(e.pointerId);
          } catch {
            // Synthetic test events may lack active pointerId
          }
          startPeek();
        }}
        onPointerUp={() => stopPeek(false)}
        onPointerLeave={() => stopPeek(false)}
        onPointerCancel={() => stopPeek(false)}
        onLostPointerCapture={() => stopPeek(false)}
        onBlur={() => stopPeek(true)}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.code === 'Space' || e.code === 'Enter') {
            e.preventDefault();
            if (!e.repeat) {
              startPeek();
            }
          }
        }}
        onKeyUp={(e) => {
          if (e.code === 'Space' || e.code === 'Enter') {
            e.preventDefault();
            stopPeek(false);
          }
        }}
        style={{
          flex: 1,
          width: '100%',
          minHeight: 320,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          padding: 28,
          gap: 16,
          cursor: 'pointer',
          touchAction: 'none',
          color: 'var(--text-primary)',
          borderWidth: 2,
          borderColor: isPeeking ? cardAccent : 'var(--border-strong)',
          background: 'var(--bg-secondary)'
        }}
      >
        {/* Visual-only liquid-fill press feedback while actively held (no completion timer threshold) */}
        <span
          className="hold-liquid-fill"
          aria-hidden="true"
          style={{
            background: `linear-gradient(to top, ${liquidTint}, transparent 90%)`
          }}
        />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: '100%' }}>
          {!isPeeking ? (
            <>
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-strong)'
                }}
              >
                <Fingerprint size={40} color="var(--accent-cyan)" />
              </div>
              <h2 style={{ fontSize: '1.3rem', letterSpacing: '0.03em' }}>{t.game.holdToPeek}</h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 280 }}>
                {t.game.releaseToHide}
              </p>
            </>
          ) : (
            <>
              {assignment.role === 'imposter' && (
                <>
                  <span className="pill-badge pill-crimson">
                    <ShieldAlert size={14} /> {t.game.imposterRoleLabel}
                  </span>
                  <div style={{ fontSize: '2.1rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--accent-crimson)' }}>
                    {t.game.imposterRoleLabel}
                  </div>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 300 }}>
                    {t.game.imposterGoal}
                  </p>
                  {assignment.categoryName && (
                    <div className="surface-elevated" style={{ padding: '8px 14px', fontSize: '0.88rem' }}>
                      {t.game.categoryLabel}: <strong>{assignment.categoryName}</strong>
                    </div>
                  )}
                  {assignment.vagueHint && (
                    <div className="surface-elevated" style={{ padding: '8px 14px', fontSize: '0.88rem', color: 'var(--accent-gold)' }}>
                      {t.game.hintLabel}: <strong>{assignment.vagueHint}</strong>
                    </div>
                  )}
                </>
              )}

              {assignment.role === 'mr_white' && (
                <>
                  <span className="pill-badge pill-gold">{t.game.mrWhiteRoleLabel}</span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--accent-gold)' }}>
                    {t.game.mrWhiteRoleLabel}
                  </div>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 300 }}>
                    {t.game.mrWhiteGoal}
                  </p>
                  {assignment.categoryName && (
                    <div className="surface-elevated" style={{ padding: '8px 14px', fontSize: '0.88rem' }}>
                      {t.game.categoryLabel}: <strong>{assignment.categoryName}</strong>
                    </div>
                  )}
                </>
              )}

              {(assignment.role === 'civilian' ||
                assignment.role === 'undercover' ||
                assignment.role === 'jester' ||
                assignment.role === 'detective') && (
                <>
                  <span
                    className={`pill-badge ${assignment.displayAsCivilianCard ? 'pill-cyan' : 'pill-gold'}`}
                  >
                    <Eye size={14} />{' '}
                    {assignment.role === 'jester'
                      ? t.game.jesterRoleLabel
                      : assignment.role === 'detective'
                        ? t.game.detectiveRoleLabel
                        : t.game.secretWordLabel}
                  </span>

                  <div
                    style={{
                      fontSize: '2.2rem',
                      fontWeight: 800,
                      fontFamily: 'var(--font-display)',
                      color: assignment.displayAsCivilianCard ? 'var(--accent-cyan)' : 'var(--accent-gold)',
                      wordBreak: 'break-word'
                    }}
                  >
                    {assignment.secretWord}
                  </div>

                  {assignment.categoryName && (
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      {t.game.categoryLabel}: <strong>{assignment.categoryName}</strong>
                    </div>
                  )}

                  {assignment.role === 'jester' && (
                    <p style={{ margin: 0, color: 'var(--accent-gold)', fontSize: '0.88rem', maxWidth: 300 }}>
                      {t.game.jesterGoal}
                    </p>
                  )}

                  {assignment.role === 'detective' && (
                    <p style={{ margin: 0, color: 'var(--accent-gold)', fontSize: '0.88rem', maxWidth: 300 }}>
                      {t.game.detectiveGoal}
                    </p>
                  )}

                  {assignment.tabooWords.length > 0 && (
                    <div
                      className="surface-elevated"
                      style={{
                        padding: '10px 14px',
                        width: '100%',
                        borderColor: 'var(--accent-crimson-border)',
                        background: 'var(--accent-crimson-dim)'
                      }}
                    >
                      <div style={{ fontSize: '0.78rem', color: 'var(--accent-crimson)', fontWeight: 700, marginBottom: 4 }}>
                        {t.game.tabooWarning}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                        {assignment.tabooWords.join(' · ')}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </button>

      <div className="sticky-bottom-bar">
        <button
          type="button"
          className="btn btn-primary btn-lg"
          style={{ width: '100%' }}
          disabled={!hasPeekedThisTurn}
          onClick={() => {
            stopPeek(true);
            onFinishTurn(isLastPlayer && !hasDetective);
          }}
        >
          {hasPeekedThisTurn && <Check size={18} />}
          {isLastPlayer ? t.game.doneHideFinish : t.game.doneHidePass}
        </button>
      </div>
    </div>
  );
};
