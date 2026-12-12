import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Check,
  Crown,
  Home,
  Play,
  RotateCcw,
  Share2,
  ShieldAlert,
  Sparkles,
  Trophy,
  Zap
} from 'lucide-react';
import { generateSessionAwards, getTournamentStandings } from '../../engine/scoringEngine';
import type { UITranslations } from '../../i18n/translations';
import { hapticService } from '../../services/haptics';
import { soundService } from '../../services/audio';
import type { GameSession, LanguageCode, RoleType } from '../../types/game';

interface RevealAndResultsPhaseProps {
  t: UITranslations;
  language: LanguageCode;
  session: GameSession;
  reducedMotion: boolean;
  isTournamentOver: boolean;
  onContinueAfterReveal: () => void;
  onSubmitLastChanceGuess: (guess: string, timedOut: boolean) => void;
  onStartNextRound: () => void;
  onViewTournamentResults: () => void;
  onPlayTieBreakerRound: () => void;
  onPlayAgain: () => void;
  onChangePlayers: () => void;
  onBackHome: () => void;
}

export const RevealAndResultsPhase: React.FC<RevealAndResultsPhaseProps> = (props) => {
  return <RevealAndResultsInner key={props.session.phase} {...props} />;
};

const RevealAndResultsInner: React.FC<RevealAndResultsPhaseProps> = ({
  t,
  language,
  session,
  reducedMotion,
  isTournamentOver,
  onContinueAfterReveal,
  onSubmitLastChanceGuess,
  onStartNextRound,
  onViewTournamentResults,
  onPlayTieBreakerRound,
  onPlayAgain,
  onChangePlayers,
  onBackHome
}) => {
  const round = session.currentRound;
  const [revealStep, setRevealStep] = useState<'countdown' | 'revealed'>(
    reducedMotion ? 'revealed' : 'countdown'
  );
  const [countdownNum, setCountdownNum] = useState(2);

  // Last-chance guess state
  const [guessText, setGuessText] = useState('');
  const guessTextRef = useRef('');
  const [guessSeconds, setGuessSeconds] = useState(session.config.wordStealTimerSeconds);
  const [guessSubmitted, setGuessSubmitted] = useState(false);
  const prevGuessTickRef = useRef<number | null>(session.config.wordStealTimerSeconds);
  const guessTimeoutHandledRef = useRef(false);

  // Confirmation & sharing
  const [confirmExit, setConfirmExit] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const getRoleLabel = (role: RoleType): string => {
    switch (role) {
      case 'imposter':
        return t.game.imposterRoleLabel;
      case 'undercover':
        return t.game.undercoverRoleLabel;
      case 'mr_white':
        return t.game.mrWhiteRoleLabel;
      case 'jester':
        return t.game.jesterRoleLabel;
      case 'detective':
        return t.game.detectiveRoleLabel;
      default:
        return t.game.civilianRoleLabel;
    }
  };

  useEffect(() => {
    guessTextRef.current = guessText;
  }, [guessText]);

  useEffect(() => {
    if (session.phase === 'ROLE_REVEAL_RESULTS') {
      if (reducedMotion) {
        soundService.play('role_reveal');
        return;
      }
      const t1 = window.setTimeout(() => setCountdownNum(1), 650);
      const t2 = window.setTimeout(() => {
        setRevealStep('revealed');
        soundService.play('role_reveal');
        hapticService.trigger('special');
      }, 1300);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
  }, [session.phase, reducedMotion]);

  // Pure countdown interval
  useEffect(() => {
    if (session.phase !== 'LAST_CHANCE_GUESS' || guessSubmitted || guessSeconds <= 0) return;
    const id = window.setInterval(() => {
      setGuessSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [session.phase, guessSubmitted, guessSeconds]);

  // Countdown audio warnings and timeout auto-submission (outside state updaters)
  useEffect(() => {
    if (session.phase !== 'LAST_CHANCE_GUESS' || guessSubmitted) return;
    if (guessSeconds > 0) {
      if (prevGuessTickRef.current !== guessSeconds) {
        prevGuessTickRef.current = guessSeconds;
        soundService.play('timer_warning');
      }
      return;
    }
    if (!guessTimeoutHandledRef.current) {
      guessTimeoutHandledRef.current = true;
      onSubmitLastChanceGuess(guessTextRef.current, true);
    }
  }, [session.phase, guessSubmitted, guessSeconds, onSubmitLastChanceGuess]);

  useEffect(() => {
    if (session.phase === 'ROUND_RESULTS' && round?.outcome) {
      if (round.outcome.wordStealSuccess || round.outcome.mrWhiteGuessSuccess) {
        soundService.play('word_steal');
        hapticService.trigger('victory');
      } else if (round.outcome.winnerTeam === 'civilians') {
        soundService.play('imposter_caught');
        hapticService.trigger('victory');
      } else {
        soundService.play('imposter_escape');
        hapticService.trigger('special');
      }
    } else if (session.phase === 'TOURNAMENT_RESULTS') {
      soundService.play('victory');
      hapticService.trigger('victory');
    }
  }, [session.phase, round?.outcome]);

  // 1. DRAMATIC REVEAL
  if (session.phase === 'ROLE_REVEAL_RESULTS' && round) {
    const elimPlayer = session.players.find((p) => p.id === round.eliminatedPlayerId);
    const elimAssignment = round.eliminatedPlayerId
      ? round.assignments[round.eliminatedPlayerId]
      : null;

    const roleColor = !elimAssignment
      ? 'var(--accent-gold)'
      : elimAssignment.isImposterTeam
        ? 'var(--accent-crimson)'
        : elimAssignment.role === 'jester' || elimAssignment.role === 'mr_white'
          ? 'var(--accent-gold)'
          : 'var(--accent-cyan)';

    return (
      <div
        className="screen-container"
        style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 20, minHeight: '88dvh' }}
      >
        {revealStep === 'countdown' ? (
          <div className="surface-dossier" style={{ width: '100%', padding: 34 }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
              {t.game.revealCountdown}
            </div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: 18 }}>
              {elimPlayer ? `${elimPlayer.avatar} ${elimPlayer.name}` : t.game.tieTitle}
            </h2>
            <div className="tabular-nums" style={{ fontSize: '3.6rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
              {countdownNum}
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ marginTop: 18 }}
              onClick={() => setRevealStep('revealed')}
            >
              {t.game.skipAnimation}
            </button>
          </div>
        ) : (
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, rotateY: 90 }}
            animate={{ opacity: 1, rotateY: 0 }}
            transition={{ duration: 0.42 }}
            className="surface-dossier"
            style={{
              width: '100%',
              padding: '30px 22px',
              borderColor: roleColor,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14
            }}
          >
            {elimPlayer && elimAssignment ? (
              <>
                <div style={{ fontSize: '3.2rem', lineHeight: 1 }}>{elimPlayer.avatar}</div>
                <h2 style={{ fontSize: '1.6rem' }}>
                  {elimPlayer.name} {t.game.wasSuffix}
                </h2>
                <div
                  style={{
                    fontSize: '2.15rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                    color: roleColor,
                    textTransform: 'uppercase'
                  }}
                >
                  {getRoleLabel(elimAssignment.role)}
                </div>
              </>
            ) : (
              <>
                <Sparkles size={40} color="var(--accent-gold)" />
                <h2 style={{ fontSize: '1.5rem' }}>{t.game.repeatedTieTitle}</h2>
              </>
            )}

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              {Object.entries(round.voteTallies).map(([pid, count]) => {
                const pl = session.players.find((p) => p.id === pid);
                return (
                  <span key={pid} className="pill-badge tabular-nums">
                    {pl?.name}: {count}
                  </span>
                );
              })}
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 10 }}
              onClick={onContinueAfterReveal}
            >
              {t.game.continuePlain}
            </button>
          </motion.div>
        )}
      </div>
    );
  }

  // 2. LAST CHANCE WORD STEAL / MR. WHITE GUESS
  if (session.phase === 'LAST_CHANCE_GUESS' && round) {
    const elimPlayer = session.players.find((p) => p.id === round.eliminatedPlayerId);
    const isMrWhite =
      round.eliminatedPlayerId &&
      round.assignments[round.eliminatedPlayerId]?.role === 'mr_white';
    const maxGuessSec = Math.max(1, session.config.wordStealTimerSeconds);
    const pct = Math.max(0, Math.min(100, (guessSeconds / maxGuessSec) * 100));

    return (
      <div
        className="screen-container"
        style={{ justifyContent: 'center', gap: 18, minHeight: '86dvh' }}
      >
        <div
          className="surface-dossier"
          style={{
            padding: 26,
            borderColor: isMrWhite ? 'var(--accent-gold)' : 'var(--accent-crimson)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            textAlign: 'center'
          }}
        >
          <span className={`pill-badge ${isMrWhite ? 'pill-gold' : 'pill-crimson'}`} style={{ alignSelf: 'center' }}>
            <Zap size={14} /> {isMrWhite ? t.game.mrWhiteChance : t.game.oneLastChance}
          </span>

          <h2 style={{ fontSize: '1.52rem' }}>
            {elimPlayer?.avatar} {elimPlayer?.name}, {t.game.guessSecretPrompt}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {t.game.categoryLabel}: <strong>{round.categoryName}</strong> · {t.game.singleAttemptHint}
          </p>

          <div
            className="tabular-nums"
            style={{
              fontSize: '2.7rem',
              fontWeight: 800,
              color: guessSeconds <= 3 ? 'var(--accent-crimson)' : 'var(--accent-gold)',
              lineHeight: 1.05
            }}
          >
            {guessSeconds}s
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${pct}%`,
                background: guessSeconds <= 3 ? 'var(--accent-crimson)' : 'var(--accent-gold)'
              }}
            />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (guessSubmitted || guessSeconds <= 0) return;
              setGuessSubmitted(true);
              onSubmitLastChanceGuess(guessText, false);
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 4 }}
          >
            <input
              type="text"
              className="input-field"
              placeholder={t.game.typeFinalGuess}
              value={guessText}
              onChange={(e) => setGuessText(e.target.value)}
              disabled={guessSubmitted || guessSeconds <= 0}
              autoFocus
            />
            <button
              type="submit"
              className={`btn btn-lg ${isMrWhite ? 'btn-gold' : 'btn-crimson'}`}
              disabled={guessSubmitted || guessSeconds <= 0 || !guessText.trim()}
            >
              <Check size={18} />
              {t.game.submitGuess}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 3. ROUND RESULTS
  if (session.phase === 'ROUND_RESULTS' && round && round.outcome) {
    const { outcome } = round;
    const standings = getTournamentStandings(session.players, session.scoreboard);

    return (
      <div className="screen-container" style={{ gap: 16 }}>
        <div
          className="surface-dossier"
          style={{
            textAlign: 'center',
            padding: '22px 18px',
            borderColor:
              outcome.winnerTeam === 'civilians'
                ? 'var(--accent-cyan)'
                : outcome.winnerTeam === 'jester' || outcome.winnerTeam === 'mr_white'
                  ? 'var(--accent-gold)'
                  : 'var(--accent-crimson)'
          }}
        >
          <span className="pill-badge tabular-nums" style={{ marginBottom: 10 }}>
            {t.common.roundWord} {round.roundNumber} {t.game.roundCompleteBadge}
          </span>
          <h1 style={{ fontSize: '1.6rem', marginBottom: 8 }}>{outcome.headline}</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.48 }}>
            {outcome.explanation}
          </p>

          <div
            className="surface-elevated"
            style={{ marginTop: 16, padding: 14, display: 'flex', justifyContent: 'space-around', gap: 12, flexWrap: 'wrap' }}
          >
            <div>
              <div className="section-kicker">{t.game.secretWordLabel}</div>
              <div style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--accent-cyan)', marginTop: 2 }}>
                {round.wordEntry.word}
              </div>
            </div>
            {session.config.mode === 'undercover' && (
              <div>
                <div className="section-kicker">{t.game.decoyWordLabel}</div>
                <div style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--accent-gold)', marginTop: 2 }}>
                  {round.wordEntry.decoyWord}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Role Dossier Recap */}
        <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: '0.98rem', color: 'var(--text-secondary)' }}>{t.game.roundRolesPoints}</h3>
          {session.players.map((p) => {
            const role = round.assignments[p.id]?.role ?? 'civilian';
            const delta = outcome.scoreDeltas[p.id] ?? 0;
            return (
              <div
                key={p.id}
                className="surface-elevated"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 12px', flexWrap: 'wrap' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flexWrap: 'wrap' }}>
                  <span>{p.avatar}</span>
                  <span style={{ fontWeight: 700 }}>{p.name}</span>
                  <span
                    className={`pill-badge ${
                      role === 'imposter' || role === 'undercover'
                        ? 'pill-crimson'
                        : role === 'civilian'
                          ? 'pill-cyan'
                          : 'pill-gold'
                    }`}
                  >
                    {getRoleLabel(role)}
                  </span>
                </div>
                <span
                  className="tabular-nums"
                  style={{
                    fontWeight: 800,
                    color: delta > 0 ? 'var(--accent-emerald)' : delta < 0 ? 'var(--accent-crimson)' : 'var(--text-muted)'
                  }}
                >
                  {delta > 0 ? `+${delta}` : delta}
                </span>
              </div>
            );
          })}
        </section>

        {/* Live Tournament Standings */}
        <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: '0.98rem', color: 'var(--text-secondary)' }}>
            {t.game.scoreboardTitle}{' '}
            <span className="tabular-nums">
              ({session.targetRounds ? `${session.roundHistory.length}/${session.targetRounds}` : t.game.endlessTag})
            </span>
          </h3>
          {standings.sortedPlayers.map(({ player, score }, idx) => (
            <div
              key={player.id}
              className="surface-elevated"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                borderColor: idx === 0 && score.points > 0 ? 'var(--accent-gold-border)' : undefined
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span className="tabular-nums" style={{ width: 24, color: 'var(--text-muted)' }}>
                  #{idx + 1}
                </span>
                <span>{player.avatar}</span>
                <span style={{ fontWeight: 700 }}>{player.name}</span>
                {idx === 0 && score.points > 0 && <Crown size={14} color="var(--accent-gold)" />}
              </div>
              <span className="tabular-nums" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                {score.points} {t.common.ptsUnit}
              </span>
            </div>
          ))}
        </section>

        <div className="sticky-bottom-bar" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {isTournamentOver ? (
            <button type="button" className="btn btn-gold btn-lg" onClick={onViewTournamentResults}>
              <Trophy size={19} /> {t.game.viewTournament}
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-lg" onClick={onStartNextRound}>
              <Play size={19} /> {t.game.nextRound}
            </button>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!isTournamentOver && session.roundHistory.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: '1 1 130px' }}
                onClick={onViewTournamentResults}
              >
                {t.game.finishEarly}
              </button>
            )}
            {!confirmExit ? (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ flex: '1 1 130px' }}
                onClick={() => setConfirmExit(true)}
              >
                <Home size={16} /> {t.game.backHome}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-crimson"
                style={{ flex: '1 1 130px' }}
                onClick={onBackHome}
              >
                {t.game.confirmExitSession}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 4. TOURNAMENT RESULTS
  const standings = getTournamentStandings(session.players, session.scoreboard);
  const awards = generateSessionAwards(session.players, session.scoreboard, session.roundHistory);

  const shareText = [
    `DESI IMPOSTER — ${session.config.mode.toUpperCase()} (${session.roundHistory.length} Rounds)`,
    standings.isTie
      ? `Co-Champions: ${standings.leaders.map((l) => l.name).join(' & ')} (${standings.topScore} pts)`
      : `Champion: ${standings.leaders[0]?.name} (${standings.topScore} pts)`,
    ...standings.sortedPlayers.map(
      (s, i) => `${i + 1}. ${s.player.avatar} ${s.player.name} — ${s.score.points} pts`
    ),
    ...(awards.length > 0
      ? ['', 'Awards:', ...awards.map((a) => `• ${a.title}: ${a.playerName} (${a.metricLabel})`)]
      : [])
  ].join('\n');

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="screen-container" style={{ gap: 18 }}>
      <div
        className="surface-dossier"
        style={{
          textAlign: 'center',
          padding: '28px 20px',
          borderColor: 'var(--accent-gold)',
          background: 'linear-gradient(160deg, var(--accent-gold-dim), var(--bg-secondary) 65%)'
        }}
      >
        <Crown size={44} color="var(--accent-gold)" style={{ marginBottom: 8 }} />
        <div>
          <span className="pill-badge pill-gold tabular-nums" style={{ marginBottom: 10 }}>
            {session.roundHistory.length}{' '}
            {session.roundHistory.length > 1 ? t.common.roundsWord : t.common.roundWord}
          </span>
        </div>
        {standings.isTie ? (
          <>
            <h1 style={{ fontSize: '1.65rem' }}>{t.game.championshipTie}</h1>
            <p style={{ margin: '6px 0 14px', color: 'var(--text-secondary)' }}>
              {standings.leaders.map((l) => `${l.avatar} ${l.name}`).join(' & ')} —{' '}
              {t.game.tieShareTop} <strong>{standings.topScore} {t.common.ptsUnit}</strong>
            </p>
            <button type="button" className="btn btn-gold" onClick={onPlayTieBreakerRound}>
              <ShieldAlert size={17} /> {t.game.playTieBreaker}
            </button>
          </>
        ) : (
          <>
            <h1 style={{ fontSize: '1.8rem' }}>
              {standings.leaders[0]?.avatar} {standings.leaders[0]?.name} {t.game.winsSuffix}
            </h1>
            <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)' }}>
              {t.game.masterOfBluff} <strong>{standings.topScore} {t.common.ptsUnit}</strong>
            </p>
          </>
        )}
      </div>

      {/* Final Scoreboard */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ fontSize: '1.08rem' }}>{t.game.finalStandings}</h2>
        {standings.sortedPlayers.map(({ player, score }, idx) => (
          <div
            key={player.id}
            className="surface-elevated"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 12px' }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700 }}>
                #{idx + 1} {player.avatar} {player.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {score.wins} {t.game.winsStat} · {score.imposterRounds} {t.game.imposterStat} ·{' '}
                {score.imposterEscapes} {t.game.escapesStat} · {score.timesSuspected} {t.game.suspectedStat}
              </div>
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--accent-gold)', flexShrink: 0 }}>
              {score.points}
            </div>
          </div>
        ))}
      </section>

      {/* Awards (Real Session Data Only) */}
      {awards.length > 0 && (
        <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={18} color="var(--accent-gold)" /> {t.game.sessionAwards}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
            {awards.map((award) => (
              <div
                key={award.id}
                className="surface-elevated"
                style={{
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  borderColor: 'var(--accent-gold-border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 800, color: 'var(--accent-gold)', fontSize: '0.92rem' }}>
                    {language === 'hi' ? award.titleHi : award.title}
                  </span>
                  <span className="pill-badge tabular-nums">{award.metricLabel}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  {award.playerAvatar} {award.playerName}
                </div>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? award.descriptionHi : award.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Share & Replay */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button type="button" className="btn btn-secondary" onClick={handleCopyShare}>
          <Share2 size={17} />
          {copiedShare ? t.game.resultCopied : t.game.copyShareResult}
        </button>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-lg" style={{ flex: '2 1 180px' }} onClick={onPlayAgain}>
            <RotateCcw size={18} /> {t.game.playAgain}
          </button>
          <button type="button" className="btn btn-secondary btn-lg" style={{ flex: '1 1 110px' }} onClick={onChangePlayers}>
            {t.common.setup}
          </button>
        </div>

        <button type="button" className="btn btn-ghost" onClick={onBackHome}>
          <Home size={17} /> {t.game.backHome}
        </button>
      </div>
    </div>
  );
};
