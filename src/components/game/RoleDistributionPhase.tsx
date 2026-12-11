import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Fingerprint, Lock, Search, ShieldAlert, Sparkles } from 'lucide-react';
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

  // Anti-peek: hide immediately if tab/app goes into background
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setPrivacyBlurred(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  if (!round) return null;

  if (privacyBlurred) {
    return (
      <div
        className="screen-container"
        style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 18, minHeight: '85dvh' }}
      >
        <div className="surface-card" style={{ padding: 28, maxWidth: 420 }}>
          <Lock size={40} color="var(--accent-gold)" style={{ marginBottom: 12 }} />
          <h2 style={{ marginBottom: 8 }}>Privacy Shield Active</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 18 }}>
            The screen was hidden while the app moved to the background. Confirm you are alone before continuing.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={() => setPrivacyBlurred(false)}
          >
            Resume Safely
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
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="surface-card"
          style={{ padding: 28, width: '100%', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}
        >
          <Sparkles size={40} color="var(--accent-cyan)" />
          <h2 style={{ fontSize: '1.38rem' }}>{t.game.allRolesDistributed}</h2>
          {round.chaosEvent && (
            <div className="surface-elevated" style={{ padding: 14, width: '100%', borderColor: 'rgba(255, 46, 84, 0.35)' }}>
              <span className="pill-badge pill-crimson" style={{ marginBottom: 8 }}>
                CHAOS TWIST ACTIVE
              </span>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-crimson)' }}>
                {language === 'hi' ? CHAOS_EVENTS[round.chaosEvent].nameHi : CHAOS_EVENTS[round.chaosEvent].name}
              </h3>
              <p style={{ margin: '6px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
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
          <div className="surface-card" style={{ padding: 28, width: '100%', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
            <span className="pill-badge pill-gold">PRIVATE INVESTIGATION</span>
            <Search size={40} color="var(--accent-gold)" />
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>
              {t.game.passPhoneTo}
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
              {detectivePlayer.avatar} {detectivePlayer.name}
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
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

    return (
      <div className="screen-container" style={{ justifyContent: 'center', gap: 18, minHeight: '85dvh' }}>
        <div className="surface-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="pill-badge pill-gold">
              <Search size={14} /> DETECTIVE SCAN
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onQuickHide}>
              <EyeOff size={15} /> {t.game.quickHide}
            </button>
          </div>

          {!check ? (
            <>
              <h2 style={{ fontSize: '1.25rem' }}>
                {detectivePlayer.name}, pick 1 player to verify privately:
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
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Alignment Report for <strong>{checkedPlayer?.name}</strong>:
              </div>
              <div
                style={{
                  fontSize: '1.65rem',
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
                {check.alignment.replace('_', ' ')}
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  soundService.play('card_hide');
                  onFinishDetective();
                }}
              >
                Hide & Begin Clue Circle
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
          className="surface-card"
          style={{
            width: '100%',
            padding: '32px 22px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16
          }}
        >
          <span className="pill-badge">
            Player {round.currentHandoffIndex + 1} of {round.handoffOrder.length}
          </span>
          <div style={{ fontSize: '3.2rem' }}>{currentPlayer.avatar}</div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', letterSpacing: '0.1em' }}>
            {t.game.passPhoneTo}
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>{currentPlayer.name}</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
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

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setIsPeeking(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const startPeek = () => {
    if (!isPeeking) {
      setIsPeeking(true);
      setHasPeekedThisTurn(true);
      soundService.play('card_reveal');
      hapticService.trigger('reveal');
    }
  };

  const stopPeek = () => {
    if (isPeeking) {
      setIsPeeking(false);
      soundService.play('card_hide');
    }
  };

  const isHostile = assignment.role === 'imposter';
  const isSpecial = assignment.role === 'mr_white' || assignment.role === 'jester' || assignment.role === 'detective';

  const cardAccent = isHostile
    ? 'var(--accent-crimson)'
    : isSpecial
      ? 'var(--accent-gold)'
      : 'var(--accent-cyan)';

  return (
    <div className="screen-container no-select" style={{ justifyContent: 'space-between', minHeight: '88dvh', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="pill-badge">
          {currentPlayer.avatar} {currentPlayer.name}
        </span>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setIsPeeking(false);
            onQuickHide();
          }}
        >
          <EyeOff size={16} /> {t.game.quickHide}
        </button>
      </div>

      {/* Hold-to-peek Interactive Card */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`${t.game.holdToPeek} for ${currentPlayer.name}`}
        className="surface-card no-select"
        onPointerDown={(e) => {
          e.preventDefault();
          startPeek();
        }}
        onPointerUp={stopPeek}
        onPointerLeave={stopPeek}
        onPointerCancel={stopPeek}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.code === 'Space' || e.code === 'Enter') {
            e.preventDefault();
            startPeek();
          }
        }}
        onKeyUp={(e) => {
          if (e.code === 'Space' || e.code === 'Enter') {
            e.preventDefault();
            stopPeek();
          }
        }}
        style={{
          flex: 1,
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
          borderColor: isPeeking ? cardAccent : 'var(--border-strong)',
          background: isPeeking
            ? isHostile
              ? 'linear-gradient(160deg, rgba(255,46,84,0.18), var(--bg-secondary))'
              : isSpecial
                ? 'linear-gradient(160deg, rgba(255,184,0,0.16), var(--bg-secondary))'
                : 'linear-gradient(160deg, rgba(0,229,255,0.16), var(--bg-secondary))'
            : 'var(--bg-secondary)'
        }}
      >
        {!isPeeking ? (
          <>
            <div
              style={{
                width: 82,
                height: 82,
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
            <h2 style={{ fontSize: '1.3rem', letterSpacing: '0.04em' }}>{t.game.holdToPeek}</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem', maxWidth: 280 }}>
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
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  You do NOT know the secret word. Listen closely and blend in!
                </p>
                {assignment.categoryName && (
                  <div className="surface-elevated" style={{ padding: '8px 14px', fontSize: '0.88rem' }}>
                    Category: <strong>{assignment.categoryName}</strong>
                  </div>
                )}
                {assignment.vagueHint && (
                  <div className="surface-elevated" style={{ padding: '8px 14px', fontSize: '0.88rem', color: 'var(--accent-gold)' }}>
                    Hint: <strong>{assignment.vagueHint}</strong>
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
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  You receive NO word. If voted out, you win solo if you guess the secret word!
                </p>
                {assignment.categoryName && (
                  <div className="surface-elevated" style={{ padding: '8px 14px', fontSize: '0.88rem' }}>
                    Category: <strong>{assignment.categoryName}</strong>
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
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Category: <strong>{assignment.categoryName}</strong>
                  </div>
                )}

                {assignment.role === 'jester' && (
                  <p style={{ margin: 0, color: 'var(--accent-gold)', fontSize: '0.86rem' }}>
                    Goal: Trick the group into voting YOU out!
                  </p>
                )}

                {assignment.role === 'detective' && (
                  <p style={{ margin: 0, color: 'var(--accent-gold)', fontSize: '0.86rem' }}>
                    You are on the Civilian team and will get 1 private scan before clues begin.
                  </p>
                )}

                {assignment.tabooWords.length > 0 && (
                  <div className="surface-elevated" style={{ padding: '10px 14px', width: '100%', borderColor: 'rgba(255,46,84,0.35)' }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--accent-crimson)', fontWeight: 700, marginBottom: 4 }}>
                      {t.game.tabooWarning}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      {assignment.tabooWords.join(' · ')}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      <button
        type="button"
        className="btn btn-primary btn-lg"
        disabled={!hasPeekedThisTurn}
        onClick={() => {
          setIsPeeking(false);
          onFinishTurn(isLastPlayer && !hasDetective);
        }}
      >
        {isLastPlayer ? 'Done — Hide & Finish Distribution' : 'Done — Hide & Pass Phone'}
      </button>
    </div>
  );
};
