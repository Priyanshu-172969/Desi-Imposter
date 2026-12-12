import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Flame,
  FolderPlus,
  HelpCircle,
  Layers,
  Play,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  WifiOff,
  Zap
} from 'lucide-react';
import type { UITranslations } from '../../i18n/translations';
import type { GameMode, GameSession, PlayerGroup, ScreenRoute } from '../../types/game';
import { DesiImposterLockup } from '../ui/BrandArtwork';
import { SpotlightSurface } from '../ui/GameLoungePrimitives';

interface HomeScreenProps {
  t: UITranslations;
  totalWordCount: number;
  activeSession: GameSession | null;
  playerGroups: PlayerGroup[];
  onNavigate: (route: ScreenRoute) => void;
  onStartSetupWithMode: (mode: GameMode) => void;
  onQuickPlay: (group?: PlayerGroup) => void;
  onResumeSession: () => void;
  onDiscardSession: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  t,
  totalWordCount,
  activeSession,
  playerGroups,
  onNavigate,
  onStartSetupWithMode,
  onQuickPlay,
  onResumeSession,
  onDiscardSession
}) => {
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const modes: Array<{
    id: GameMode;
    name: string;
    desc: string;
    accent: string;
    border: string;
    pillClass: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'classic',
      name: t.home.classicName,
      desc: t.home.classicDesc,
      accent: 'var(--accent-cyan)',
      border: 'var(--accent-cyan-border)',
      pillClass: 'pill-cyan',
      icon: <Shield size={18} color="var(--accent-cyan)" aria-hidden="true" />
    },
    {
      id: 'undercover',
      name: t.home.undercoverName,
      desc: t.home.undercoverDesc,
      accent: 'var(--accent-gold)',
      border: 'var(--accent-gold-border)',
      pillClass: 'pill-gold',
      icon: <Sparkles size={18} color="var(--accent-gold)" aria-hidden="true" />
    },
    {
      id: 'chaos',
      name: t.home.chaosName,
      desc: t.home.chaosDesc,
      accent: 'var(--accent-crimson)',
      border: 'var(--accent-crimson-border)',
      pillClass: 'pill-crimson',
      icon: <Flame size={18} color="var(--accent-crimson)" aria-hidden="true" />
    }
  ];

  const getModeLabel = (mode: GameMode): string => {
    if (mode === 'undercover') return t.home.undercoverName;
    if (mode === 'chaos') return t.home.chaosName;
    return t.home.classicName;
  };

  return (
    <div className="screen-container" style={{ gap: 18 }}>
      {/* Top Brand Bar */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <DesiImposterLockup appName={t.appName} tagline={t.tagline} size="compact" />

        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={() => onNavigate('how_to_play')}
            aria-label={t.home.howToPlay}
          >
            <HelpCircle size={19} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={() => onNavigate('settings')}
            aria-label={t.home.settings}
          >
            <Settings size={19} />
          </button>
        </div>
      </header>

      {/* Active Session Recovery Panel */}
      {activeSession && activeSession.status === 'active' && (
        <section
          className="surface-card"
          style={{
            borderColor: 'var(--accent-gold-border)',
            background: 'linear-gradient(135deg, var(--accent-gold-dim), var(--bg-secondary) 65%)',
            padding: 16
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <span className="pill-badge pill-gold" style={{ marginBottom: 8 }}>
                <RotateCcw size={12} /> {t.home.resumeTitle}
              </span>
              <h2 style={{ fontSize: '1.04rem', marginBottom: 4 }}>
                {activeSession.players.length} {t.common.playersUnit} · {t.common.roundWord}{' '}
                {activeSession.currentRound?.roundNumber ?? activeSession.roundHistory.length + 1} ·{' '}
                {getModeLabel(activeSession.config.mode)}
              </h2>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {t.home.resumeDesc}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-gold" style={{ flex: '1 1 200px' }} onClick={onResumeSession}>
              <Play size={17} />
              {t.home.resumeGame}
            </button>
            {!confirmDiscard ? (
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setConfirmDiscard(true)}
                aria-label={t.home.discardSession}
              >
                <Trash2 size={17} />
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmDiscard(false)}
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  className="btn btn-crimson btn-sm"
                  onClick={() => {
                    setConfirmDiscard(false);
                    onDiscardSession();
                  }}
                >
                  {t.home.confirmDiscard} {t.home.discardSession}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Primary Game Lounge Hero */}
      <section className="surface-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <span className="pill-badge pill-cyan tabular-nums">
            {totalWordCount} {t.home.wordsReady}
          </span>
          <span className="pill-badge">
            <WifiOff size={12} /> {t.common.offlineReady}
          </span>
        </div>

        <h2 style={{ fontSize: 'clamp(1.42rem, 5vw, 1.72rem)', lineHeight: 1.2, marginBottom: 8 }}>
          {t.home.heroTitle}
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {t.home.heroSubtitle}
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ flex: '1 1 190px' }}
            onClick={() => onNavigate('setup')}
          >
            <Play size={20} fill="currentColor" />
            {t.home.newGame}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-lg"
            style={{ flex: '1 1 145px' }}
            onClick={() => onQuickPlay(playerGroups[0])}
          >
            <Zap size={18} color="var(--accent-gold)" />
            {t.home.quickPlay}
          </button>
        </div>

        {playerGroups.length > 0 && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              {t.home.quickCrewLabel}:
            </span>
            {playerGroups.slice(0, 3).map((group) => (
              <button
                key={group.id}
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onQuickPlay(group)}
              >
                {group.name} ({group.players.length})
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bento Mode Cards */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="section-header">
          <h3 className="section-kicker">{t.home.modePreviewTitle}</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: 10 }}>
          {modes.map((m) => (
            <SpotlightSurface key={m.id} className="surface-card" style={{ padding: 0, overflow: 'hidden' }}>
              <button
                type="button"
                onClick={() => onStartSetupWithMode(m.id)}
                style={{
                  width: '100%',
                  height: '100%',
                  padding: '15px 16px',
                  border: 'none',
                  borderTop: `3px solid ${m.accent}`,
                  background: 'transparent',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  color: 'inherit'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', color: m.accent }}>
                    {m.name}
                  </span>
                  {m.icon}
                </div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  {m.desc}
                </p>
              </button>
            </SpotlightSurface>
          ))}
        </div>
      </section>

      {/* Secondary Navigation Bento */}
      <nav
        aria-label={t.appName}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}
      >
        <SpotlightSurface className="surface-elevated" style={{ padding: 0, overflow: 'hidden' }}>
          <button
            type="button"
            style={{
              width: '100%',
              minHeight: 62,
              padding: 14,
              border: 'none',
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              color: 'var(--text-primary)',
              textAlign: 'left'
            }}
            onClick={() => onNavigate('word_packs')}
          >
            <Layers size={20} color="var(--accent-cyan)" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.home.wordPacks}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t.home.wordPacksHint}</div>
            </div>
          </button>
        </SpotlightSurface>

        <SpotlightSurface className="surface-elevated" style={{ padding: 0, overflow: 'hidden' }}>
          <button
            type="button"
            style={{
              width: '100%',
              minHeight: 62,
              padding: 14,
              border: 'none',
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              color: 'var(--text-primary)',
              textAlign: 'left'
            }}
            onClick={() => onNavigate('custom_packs')}
          >
            <FolderPlus size={20} color="var(--accent-gold)" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.home.customPacks}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t.home.customPacksHint}</div>
            </div>
          </button>
        </SpotlightSurface>

        <SpotlightSurface className="surface-elevated" style={{ padding: 0, overflow: 'hidden' }}>
          <button
            type="button"
            style={{
              width: '100%',
              minHeight: 62,
              padding: 14,
              border: 'none',
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              color: 'var(--text-primary)',
              textAlign: 'left'
            }}
            onClick={() => onNavigate('stats')}
          >
            <BarChart3 size={20} color="var(--accent-emerald)" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.home.statistics}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t.home.statisticsHint}</div>
            </div>
          </button>
        </SpotlightSurface>

        <SpotlightSurface className="surface-elevated" style={{ padding: 0, overflow: 'hidden' }}>
          <button
            type="button"
            style={{
              width: '100%',
              minHeight: 62,
              padding: 14,
              border: 'none',
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              color: 'var(--text-primary)',
              textAlign: 'left'
            }}
            onClick={() => onNavigate('how_to_play')}
          >
            <BookOpen size={20} color="var(--accent-crimson)" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.home.howToPlay}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t.home.howToPlayHint}</div>
            </div>
          </button>
        </SpotlightSurface>
      </nav>
    </div>
  );
};
