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
import type { GameSession, LanguageCode } from '../../types/game';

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
          <div className="surface-card" style={{ width: '100%', padding: 36 }}>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
              {t.game.revealCountdown}
            </div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: 18 }}>
              {elimPlayer ? `${elimPlayer.avatar} ${elimPlayer.name}` : 'Deadlock Tie!'}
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
              Skip Animation
            </button>
          </div>
        ) : (
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, rotateY: 90 }}
            animate={{ opacity: 1, rotateY: 0 }}
            transition={{ duration: 0.45 }}
            className="surface-card"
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
                <div style={{ fontSize: '3rem' }}>{elimPlayer.avatar}</div>
                <h2 style={{ fontSize: '1.6rem' }}>{elimPlayer.name} was...</h2>
                <div
                  style={{
                    fontSize: '2.1rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                    color: roleColor,
                    textTransform: 'uppercase'
                  }}
                >
                  {elimAssignment.role.replace('_', ' ')}
                </div>
              </>
            ) : (
              <>
                <Sparkles size={40} color="var(--accent-gold)" />
                <h2 style={{ fontSize: '1.5rem' }}>Repeated Tie — Nobody Eliminated!</h2>
              </>
            )}

            {/* Show vote tallies */}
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
              Continue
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

    return (
      <div
        className="screen-container"
        style={{ justifyContent: 'center', gap: 18, minHeight: '86dvh' }}
      >
        <div
          className="surface-card"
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

          <h2 style={{ fontSize: '1.55rem' }}>
            {elimPlayer?.avatar} {elimPlayer?.name}, guess the secret word!
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Category: <strong>{round.categoryName}</strong>. You have one single attempt!
          </p>

          <div
            className="tabular-nums"
            style={{
              fontSize: '2.6rem',
              fontWeight: 800,
              color: guessSeconds <= 3 ? 'var(--accent-crimson)' : 'var(--accent-gold)'
            }}
          >
            {guessSeconds}s
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (guessSubmitted || guessSeconds <= 0) return;
              setGuessSubmitted(true);
              onSubmitLastChanceGuess(guessText, false);
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <input
              type="text"
              className="input-field"
              placeholder="Type your final guess..."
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
          className="surface-card"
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
          <span className="pill-badge" style={{ marginBottom: 10 }}>
            Round {round.roundNumber} Complete
          </span>
          <h1 style={{ fontSize: '1.6rem', marginBottom: 8 }}>{outcome.headline}</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.45 }}>
            {outcome.explanation}
          </p>

          <div
            className="surface-elevated"
            style={{ marginTop: 16, padding: 14, display: 'flex', justifyContent: 'space-around', gap: 10, flexWrap: 'wrap' }}
          >
            <div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>SECRET WORD</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {round.wordEntry.word}
              </div>
            </div>
            {session.config.mode === 'undercover' && (
              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>DECOY WORD</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
                  {round.wordEntry.decoyWord}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Role Dossier Recap */}
        <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: '0.96rem', color: 'var(--text-secondary)' }}>Round Roles & Points</h3>
          {session.players.map((p) => {
            const role = round.assignments[p.id]?.role ?? 'civilian';
            const delta = outcome.scoreDeltas[p.id] ?? 0;
            return (
              <div
                key={p.id}
                className="surface-elevated"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>{p.avatar}</span>
                  <span style={{ fontWeight: 700 }}>{p.name}</span>
                  <span
                    className={`pill-badge ${role === 'imposter' || role === 'undercover'
                      ? 'pill-crimson'
                      : role === 'civilian'
                        ? 'pill-cyan'
                        : 'pill-gold'
                      }`}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {role.replace('_', ' ')}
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
          <h3 style={{ fontSize: '0.96rem', color: 'var(--text-secondary)' }}>
            Scoreboard {session.targetRounds ? `(${session.roundHistory.length}/${session.targetRounds})` : '(Endless)'}
          </h3>
          {standings.sortedPlayers.map(({ player, score }, idx) => (
            <div
              key={player.id}
              className="surface-elevated"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 12px',
                borderColor: idx === 0 && score.points > 0 ? 'rgba(255,184,0,0.4)' : undefined
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="tabular-nums" style={{ width: 20, color: 'var(--text-muted)' }}>
                  #{idx + 1}
                </span>
                <span>{player.avatar}</span>
                <span style={{ fontWeight: 700 }}>{player.name}</span>
                {idx === 0 && score.points > 0 && <Crown size={14} color="var(--accent-gold)" />}
              </div>
              <span className="tabular-nums" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                {score.points} pts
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

          <div style={{ display: 'flex', gap: 8 }}>
            {!isTournamentOver && session.roundHistory.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={onViewTournamentResults}
              >
                Finish Early
              </button>
            )}
            {!confirmExit ? (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ flex: 1 }}
                onClick={() => setConfirmExit(true)}
              >
                <Home size={16} /> {t.game.backHome}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-crimson"
                style={{ flex: 1 }}
                onClick={onBackHome}
              >
                Confirm Exit Session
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
        className="surface-card"
        style={{
          textAlign: 'center',
          padding: '28px 20px',
          borderColor: 'var(--accent-gold)',
          background: 'linear-gradient(160deg, rgba(255,184,0,0.14), var(--bg-secondary))'
        }}
      >
        <Crown size={44} color="var(--accent-gold)" style={{ marginBottom: 8 }} />
        <span className="pill-badge pill-gold" style={{ marginBottom: 8 }}>
          {session.roundHistory.length} Round{session.roundHistory.length > 1 ? 's' : ''} Played
        </span>
        {standings.isTie ? (
          <>
            <h1 style={{ fontSize: '1.65rem' }}>It&apos;s a Championship Tie!</h1>
            <p style={{ margin: '6px 0 12px', color: 'var(--text-secondary)' }}>
              {standings.leaders.map((l) => `${l.avatar} ${l.name}`).join(' & ')} share the top spot with{' '}
              <strong>{standings.topScore} pts</strong>.
            </p>
            <button type="button" className="btn btn-gold" onClick={onPlayTieBreakerRound}>
              <ShieldAlert size={17} /> Play Tie-Breaker Round
            </button>
          </>
        ) : (
          <>
            <h1 style={{ fontSize: '1.8rem' }}>
              {standings.leaders[0]?.avatar} {standings.leaders[0]?.name} Wins!
            </h1>
            <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)' }}>
              Master of bluff & deduction with <strong>{standings.topScore} points</strong>
            </p>
          </>
        )}
      </div>

      {/* Final Scoreboard */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ fontSize: '1.06rem' }}>Final Standings</h2>
        {standings.sortedPlayers.map(({ player, score }, idx) => (
          <div
            key={player.id}
            className="surface-elevated"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px' }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>
                #{idx + 1} {player.avatar} {player.name}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {score.wins} wins · {score.imposterRounds} imposter · {score.imposterEscapes} escapes · {score.timesSuspected} suspected
              </div>
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
              {score.points}
            </div>
          </div>
        ))}
      </section>

      {/* Awards */}
      {awards.length > 0 && (
        <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: '1.06rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={18} color="var(--accent-gold)" /> Session Awards
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
            {awards.map((award) => (
              <div
                key={award.id}
                className="surface-elevated"
                style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6, borderColor: 'rgba(255,184,0,0.28)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 800, color: 'var(--accent-gold)', fontSize: '0.92rem' }}>
                    {language === 'hi' ? award.titleHi : award.title}
                  </span>
                  <span className="pill-badge">{award.metricLabel}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  {award.playerAvatar} {award.playerName}
                </div>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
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
          {copiedShare ? 'Result Card Copied!' : 'Copy Shareable Result Card'}
        </button>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-primary btn-lg" style={{ flex: 2 }} onClick={onPlayAgain}>
            <RotateCcw size={18} /> {t.game.playAgain}
          </button>
          <button type="button" className="btn btn-secondary btn-lg" style={{ flex: 1 }} onClick={onChangePlayers}>
            Setup
          </button>
        </div>

        <button type="button" className="btn btn-ghost" onClick={onBackHome}>
          <Home size={17} /> {t.game.backHome}
        </button>
      </div>
    </div>
  );
};
