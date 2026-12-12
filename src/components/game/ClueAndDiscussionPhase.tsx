import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Flame,
  Pause,
  Play,
  Plus,
  SkipForward,
  Sparkles,
  Vote
} from 'lucide-react';
import { CHAOS_EVENTS, ROUND_MODIFIERS } from '../../engine/constants';
import type { UITranslations } from '../../i18n/translations';
import { hapticService } from '../../services/haptics';
import { soundService } from '../../services/audio';
import type { GameSession, LanguageCode } from '../../types/game';

interface ClueAndDiscussionPhaseProps {
  t: UITranslations;
  language: LanguageCode;
  session: GameSession;
  onAdvanceSpeaker: () => void;
  onStartVoting: () => void;
  onAddDrawingStroke: (
    playerId: string,
    points: Array<{ x: number; y: number }>,
    color: string
  ) => void;
}

const STROKE_COLORS = ['#00E5FF', '#FFB800', '#FF2E54', '#26DE81', '#F5F7FF', '#A29BFE'];

const CountdownRing: React.FC<{
  secondsLeft: number;
  totalSeconds: number;
  color: string;
  label: string;
  size?: number;
}> = ({ secondsLeft, totalSeconds, color, label, size = 128 }) => {
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = totalSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalSeconds)) : 0;
  const offset = circumference * (1 - ratio);

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bg-elevated)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.35s linear, stroke 0.2s ease' }}
        />
      </svg>
      <div
        className="tabular-nums"
        style={{
          position: 'absolute',
          fontSize: size >= 150 ? '2.8rem' : '2.2rem',
          fontWeight: 800,
          color,
          lineHeight: 1
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const ClueAndDiscussionPhase: React.FC<ClueAndDiscussionPhaseProps> = (props) => {
  const { session } = props;
  const round = session.currentRound;
  if (!round) return null;

  return (
    <ClueOrDiscussionTurn
      key={`${session.phase}_${round.currentClueRound}_${round.currentSpeakerIndex}`}
      {...props}
    />
  );
};

const ClueOrDiscussionTurn: React.FC<ClueAndDiscussionPhaseProps> = ({
  t,
  language,
  session,
  onAdvanceSpeaker,
  onStartVoting,
  onAddDrawingStroke
}) => {
  const round = session.currentRound!;
  const isClue = session.phase === 'CLUE_CIRCLE';
  const isDiscussion = session.phase === 'DISCUSSION';

  const modifierDef = round.activeModifier ? ROUND_MODIFIERS[round.activeModifier] : null;
  const chaosDef = round.chaosEvent ? CHAOS_EVENTS[round.chaosEvent] : null;

  const initialClueTime =
    session.config.clueTimerSeconds + (modifierDef?.timerAdjustmentSeconds ?? 0);

  const rawDiscussionTime = session.config.discussionTimerSeconds;
  const initialDiscussionTime =
    round.chaosEvent === 'sudden_vote'
      ? Math.max(30, Math.floor(rawDiscussionTime / 2))
      : rawDiscussionTime;

  const [secondsLeft, setSecondsLeft] = useState(
    isClue ? initialClueTime : initialDiscussionTime
  );
  const [isRunning, setIsRunning] = useState(isDiscussion);
  const prevTickSecondsRef = useRef<number | null>(
    isClue ? initialClueTime : initialDiscussionTime
  );
  const expiredHandledRef = useRef(false);

  // Canvas state for Draw One Stroke Each
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<Array<{ x: number; y: number }>>([]);
  const [drewThisTurn, setDrewThisTurn] = useState(false);

  // Play start sound once when entering DISCUSSION
  useEffect(() => {
    if (isDiscussion) {
      soundService.play('timer_start');
    }
  }, [isDiscussion]);

  // Single clean countdown interval (strictly pure state updater)
  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(id);
  }, [isRunning, secondsLeft]);

  // Countdown tick audio and haptic side effects (runs outside state updater)
  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    if (prevTickSecondsRef.current === secondsLeft) return;
    prevTickSecondsRef.current = secondsLeft;

    if (isDiscussion && secondsLeft <= 15) {
      soundService.play('heartbeat');
      if (secondsLeft === 15 || secondsLeft === 5) {
        hapticService.trigger('warning');
      }
    } else if (isClue && secondsLeft <= 3) {
      soundService.play('timer_warning');
    }
  }, [isRunning, secondsLeft, isClue, isDiscussion]);

  // Handle timer expiration cleanly outside state updaters
  useEffect(() => {
    if (!isRunning || secondsLeft > 0 || expiredHandledRef.current) return;
    expiredHandledRef.current = true;
    soundService.play('timer_warning');
    hapticService.trigger('warning');
    if (isClue && session.config.autoAdvanceClueTimer) {
      onAdvanceSpeaker();
    }
  }, [isRunning, secondsLeft, isClue, session.config.autoAdvanceClueTimer, onAdvanceSpeaker]);

  // Redraw strokes on shared canvas
  useEffect(() => {
    if (!canvasRef.current || !round) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;

    const drawPath = (pts: Array<{ x: number; y: number }>, color: string) => {
      if (pts.length < 2) return;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
    };

    for (const s of round.drawingStrokes) {
      drawPath(s.points, s.color);
    }
    if (currentStroke.length > 1) {
      const color = STROKE_COLORS[round.currentSpeakerIndex % STROKE_COLORS.length];
      drawPath(currentStroke, color);
    }
  }, [round, currentStroke]);

  if (!round) return null;

  if (isClue) {
    const currentSpeakerId = round.speakerOrder[round.currentSpeakerIndex];
    const currentSpeaker = session.players.find((p) => p.id === currentSpeakerId);
    const totalSpeakers = round.speakerOrder.length;
    const isLastTurn =
      round.currentClueRound === session.config.clueRounds &&
      round.currentSpeakerIndex === totalSpeakers - 1;

    const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
        y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height
      };
    };

    const clueTimerColor = secondsLeft <= 3 ? 'var(--accent-crimson)' : 'var(--accent-cyan)';

    return (
      <div className="screen-container" style={{ gap: 16 }}>
        {/* Header Progress */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="pill-badge pill-cyan tabular-nums">
            {t.game.roundLabel} {round.currentClueRound} {t.game.ofLabel} {session.config.clueRounds}
          </span>
          <span className="tabular-nums" style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            {t.game.speakerLabel} {round.currentSpeakerIndex + 1}/{totalSpeakers}
          </span>
        </div>

        {/* Active Twist / Modifier Banner */}
        {(chaosDef || modifierDef) && (
          <div
            className="surface-elevated"
            style={{
              padding: 12,
              borderColor: chaosDef ? 'var(--accent-crimson-border)' : 'var(--accent-gold-border)',
              background: chaosDef ? 'var(--accent-crimson-dim)' : 'var(--accent-gold-dim)',
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start'
            }}
          >
            {chaosDef ? (
              <Flame size={18} color="var(--accent-crimson)" style={{ flexShrink: 0, marginTop: 2 }} />
            ) : (
              <Sparkles size={18} color="var(--accent-gold)" style={{ flexShrink: 0, marginTop: 2 }} />
            )}
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: chaosDef ? 'var(--accent-crimson)' : 'var(--accent-gold)' }}>
                {chaosDef
                  ? language === 'hi'
                    ? chaosDef.nameHi
                    : chaosDef.name
                  : language === 'hi'
                    ? modifierDef!.nameHi
                    : modifierDef!.name}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                {chaosDef
                  ? language === 'hi'
                    ? chaosDef.ruleSummaryHi
                    : chaosDef.ruleSummary
                  : language === 'hi'
                    ? modifierDef!.descriptionHi
                    : modifierDef!.description}
              </div>
            </div>
          </div>
        )}

        {/* Current Speaker Spotlight */}
        <div
          className="surface-dossier"
          style={{
            textAlign: 'center',
            padding: '24px 18px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12
          }}
        >
          <div className="section-kicker">{t.game.currentSpeaker}</div>
          <div style={{ fontSize: '3rem', lineHeight: 1 }}>{currentSpeaker?.avatar}</div>
          <h2 style={{ fontSize: 'clamp(1.6rem, 5.5vw, 2rem)', fontWeight: 800 }}>{currentSpeaker?.name}</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 340 }}>
            {t.game.clueInstruction}
          </p>

          <div style={{ marginTop: 4 }}>
            <CountdownRing
              secondsLeft={secondsLeft}
              totalSeconds={Math.max(1, initialClueTime)}
              color={clueTimerColor}
              label={`${secondsLeft}s`}
              size={124}
            />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            {!isRunning || secondsLeft === 0 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (secondsLeft === 0) {
                    setSecondsLeft(initialClueTime);
                    prevTickSecondsRef.current = initialClueTime;
                    expiredHandledRef.current = false;
                  }
                  soundService.play('timer_start');
                  setIsRunning(true);
                }}
              >
                <Play size={16} />{' '}
                {secondsLeft === initialClueTime || secondsLeft === 0 ? t.game.startTimer : t.game.resumeTimer}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsRunning(false)}
              >
                <Pause size={16} /> {t.game.pauseTimer}
              </button>
            )}
          </div>
        </div>

        {/* Draw One Stroke Each Canvas */}
        {round.activeModifier === 'draw_stroke' && currentSpeaker && (
          <div className="surface-card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.84rem', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 600 }}>
                {t.game.sharedCanvasLabel} ({drewThisTurn ? t.game.strokeLocked : t.game.drawOneStroke})
              </span>
              <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {round.drawingStrokes.length} {t.game.strokesUnit}
              </span>
            </div>
            <canvas
              ref={canvasRef}
              width={520}
              height={220}
              style={{
                width: '100%',
                height: 200,
                background: 'var(--bg-primary)',
                borderRadius: 12,
                border: '1px solid var(--border-strong)',
                touchAction: 'none'
              }}
              onPointerDown={(e) => {
                if (drewThisTurn) return;
                setIsDrawing(true);
                setCurrentStroke([getCanvasPoint(e)]);
              }}
              onPointerMove={(e) => {
                if (!isDrawing) return;
                setCurrentStroke((prev) => [...prev, getCanvasPoint(e)]);
              }}
              onPointerUp={() => {
                if (!isDrawing) return;
                setIsDrawing(false);
                if (currentStroke.length > 1) {
                  const color = STROKE_COLORS[round.currentSpeakerIndex % STROKE_COLORS.length];
                  onAddDrawingStroke(currentSpeaker.id, currentStroke, color);
                  setDrewThisTurn(true);
                }
                setCurrentStroke([]);
              }}
              onPointerCancel={() => {
                setIsDrawing(false);
                setCurrentStroke([]);
              }}
            />
          </div>
        )}

        {/* Speaker Queue Pills */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {round.speakerOrder.map((pid, idx) => {
            const p = session.players.find((pl) => pl.id === pid);
            const active = idx === round.currentSpeakerIndex;
            const done = idx < round.currentSpeakerIndex;
            return (
              <span
                key={pid}
                className={`pill-badge ${active ? 'pill-cyan' : ''}`}
                style={{ opacity: done ? 0.52 : 1 }}
              >
                {done && <Check size={12} />}
                {p?.avatar} {p?.name}
              </span>
            );
          })}
        </div>

        <div className="sticky-bottom-bar" style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ flex: 1 }}
            onClick={onAdvanceSpeaker}
          >
            <SkipForward size={16} /> {t.game.skipTurn}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ flex: 2 }}
            onClick={onAdvanceSpeaker}
          >
            {isLastTurn ? t.game.startDebatePhase : t.game.nextSpeaker}
          </button>
        </div>
      </div>
    );
  }

  // DISCUSSION PHASE
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${mins}:${String(secs).padStart(2, '0')}`;
  const isTension = secondsLeft <= 15 && secondsLeft > 0;
  const maxRingTotal = Math.max(initialDiscussionTime, secondsLeft, 1);

  return (
    <div
      className={`screen-container ${isTension ? 'tension-vignette' : ''}`}
      style={{ justifyContent: 'space-between', minHeight: '88dvh', gap: 18, borderRadius: 20 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span className="pill-badge pill-gold">
          <Clock size={14} /> {t.game.liveDebateBadge}
        </span>
        {chaosDef && (
          <span className="pill-badge pill-crimson">
            {language === 'hi' ? chaosDef.nameHi : chaosDef.name}
          </span>
        )}
      </div>

      <div
        className="surface-dossier"
        style={{
          textAlign: 'center',
          padding: '28px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          borderColor: isTension ? 'var(--accent-crimson)' : 'var(--border-strong)'
        }}
      >
        <h2 style={{ fontSize: '1.42rem', letterSpacing: '0.02em' }}>{t.game.discussionTitle}</h2>

        <CountdownRing
          secondsLeft={secondsLeft}
          totalSeconds={maxRingTotal}
          color={isTension ? 'var(--accent-crimson)' : 'var(--accent-cyan)'}
          label={formattedTime}
          size={168}
        />

        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 340 }}>
          {t.game.discussionHint}
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={secondsLeft === 0}
            onClick={() => setIsRunning((r) => !r)}
          >
            {isRunning && secondsLeft > 0 ? <Pause size={16} /> : <Play size={16} />}
            {isRunning && secondsLeft > 0 ? t.game.pauseTimer : t.game.resumeTimer}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              expiredHandledRef.current = false;
              setSecondsLeft((s) => s + 30);
            }}
          >
            <Plus size={16} /> {t.game.addThirtySec}
          </button>
        </div>
      </div>

      {/* Participating Players */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {session.players.map((p) => (
          <span key={p.id} className="pill-badge">
            {p.avatar} {p.name}
          </span>
        ))}
      </div>

      <div className="sticky-bottom-bar">
        <button
          type="button"
          className="btn btn-crimson btn-lg"
          style={{ width: '100%' }}
          onClick={() => {
            setIsRunning(false);
            onStartVoting();
          }}
        >
          <Vote size={20} />
          {t.game.voteNow}
        </button>
      </div>
    </div>
  );
};
