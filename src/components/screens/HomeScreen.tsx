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
  Zap
} from 'lucide-react';
import type { UITranslations } from '../../i18n/translations';
import type { GameMode, GameSession, PlayerGroup, ScreenRoute } from '../../types/game';
import { DesiImposterLogo } from '../ui/BrandArtwork';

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
    icon: React.ReactNode;
  }> = [
    {
      id: 'classic',
      name: t.home.classicName,
      desc: t.home.classicDesc,
      accent: 'var(--accent-cyan)',
      icon: <Shield size={18} color="var(--accent-cyan)" />
    },
    {
      id: 'undercover',
      name: t.home.undercoverName,
      desc: t.home.undercoverDesc,
      accent: 'var(--accent-gold)',
      icon: <Sparkles size={18} color="var(--accent-gold)" />
    },
    {
      id: 'chaos',
      name: t.home.chaosName,
      desc: t.home.chaosDesc,
      accent: 'var(--accent-crimson)',
      icon: <Flame size={18} color="var(--accent-crimson)" />
    }
  ];

  return (
    <div className="screen-container" style={{ gap: 18 }}>
      {/* Top Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <DesiImposterLogo size={48} />
          <div>
            <h1 style={{ fontSize: '1.38rem', fontWeight: 800, letterSpacing: '0.03em' }}>
              {t.appName}
            </h1>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--accent-gold)', fontWeight: 600 }}>
              {t.tagline}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('how_to_play')}
            aria-label={t.home.howToPlay}
          >
            <HelpCircle size={18} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('settings')}
            aria-label={t.home.settings}
          >
            <Settings size={18} />
          </button>
        </div>
      </header>

      {/* Active Session Recovery Banner */}
      {activeSession && activeSession.status === 'active' && (
        <section
          className="surface-card"
          style={{
            borderColor: 'rgba(255, 184, 0, 0.35)',
            background: 'linear-gradient(135deg, rgba(255, 184, 0, 0.08), var(--bg-secondary))'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <span className="pill-badge pill-gold" style={{ marginBottom: 8 }}>
                <RotateCcw size={12} /> {t.home.resumeTitle}
              </span>
              <h2 style={{ fontSize: '1.08rem', marginBottom: 4 }}>
                {activeSession.players.length} Players · Round {activeSession.currentRound?.roundNumber ?? activeSession.roundHistory.length + 1} ({activeSession.config.mode.toUpperCase()})
              </h2>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {t.home.resumeDesc}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button type="button" className="btn btn-gold" style={{ flex: 2 }} onClick={onResumeSession}>
              <Play size={17} />
              {t.home.resumeGame}
            </button>
            {!confirmDiscard ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setConfirmDiscard(true)}
                aria-label={t.home.discardSession}
              >
                <Trash2 size={17} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-crimson btn-sm"
                onClick={() => {
                  setConfirmDiscard(false);
                  onDiscardSession();
                }}
              >
                Confirm {t.home.discardSession}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Primary Hero Card */}
      <section
        className="surface-card"
        style={{
          padding: '22px 20px',
          background:
            'linear-gradient(155deg, rgba(0, 229, 255, 0.09) 0%, var(--bg-secondary) 48%, rgba(255, 46, 84, 0.08) 100%)',
          borderColor: 'var(--border-strong)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="pill-badge pill-cyan">
            {totalWordCount} {t.home.wordsReady}
          </span>
          <span className="pill-badge">Offline Ready</span>
        </div>

        <h2 style={{ fontSize: '1.52rem', lineHeight: 1.2, marginBottom: 8 }}>
          Pass one phone. Spot the bluff.
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          Built for college hostels, house parties, road trips & family nights. Zero accounts, instant rounds.
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ flex: '1 1 200px' }}
            onClick={() => onNavigate('setup')}
          >
            <Play size={20} fill="currentColor" />
            {t.home.newGame}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-lg"
            style={{ flex: '1 1 150px' }}
            onClick={() => onQuickPlay(playerGroups[0])}
          >
            <Zap size={18} color="var(--accent-gold)" />
            {t.home.quickPlay}
          </button>
        </div>

        {playerGroups.length > 0 && (
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Quick Crew:</span>
            {playerGroups.slice(0, 3).map((group) => (
              <button
                key={group.id}
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: '4px 10px', minHeight: 30, fontSize: '0.78rem' }}
                onClick={() => onQuickPlay(group)}
              >
                {group.name} ({group.players.length})
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Mode Preview */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {t.home.modePreviewTitle}
          </h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onStartSetupWithMode(m.id)}
              className="surface-card"
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                padding: 15,
                transition: 'border-color 0.15s ease, transform 0.12s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.04rem', color: m.accent }}>
                  {m.name}
                </span>
                {m.icon}
              </div>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.42 }}>
                {m.desc}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Secondary Navigation Grid */}
      <nav aria-label="Primary sections" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
        <button
          type="button"
          className="surface-elevated"
          style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: 'var(--text-primary)', textAlign: 'left' }}
          onClick={() => onNavigate('word_packs')}
        >
          <Layers size={20} color="var(--accent-cyan)" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.home.wordPacks}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>20 Decks & Progress</div>
          </div>
        </button>

        <button
          type="button"
          className="surface-elevated"
          style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: 'var(--text-primary)', textAlign: 'left' }}
          onClick={() => onNavigate('custom_packs')}
        >
          <FolderPlus size={20} color="var(--accent-gold)" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.home.customPacks}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Create, JSON & AI</div>
          </div>
        </button>

        <button
          type="button"
          className="surface-elevated"
          style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: 'var(--text-primary)', textAlign: 'left' }}
          onClick={() => onNavigate('stats')}
        >
          <BarChart3 size={20} color="var(--accent-emerald)" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.home.statistics}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>History & Leaders</div>
          </div>
        </button>

        <button
          type="button"
          className="surface-elevated"
          style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: 'var(--text-primary)', textAlign: 'left' }}
          onClick={() => onNavigate('how_to_play')}
        >
          <BookOpen size={20} color="var(--accent-crimson)" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{t.home.howToPlay}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rules & Roles</div>
          </div>
        </button>
      </nav>
    </div>
  );
};
