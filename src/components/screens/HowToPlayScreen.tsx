import React from 'react';
import { Eye, Lock, MessageSquare, RotateCcw, Search, ShieldCheck, Sparkles, Vote, Zap } from 'lucide-react';
import type { UITranslations } from '../../i18n/translations';
import { ScreenHeader } from '../ui/GameLoungePrimitives';

interface HowToPlayScreenProps {
  t: UITranslations;
  onReplayOnboarding: () => void;
  onBack: () => void;
}

export const HowToPlayScreen: React.FC<HowToPlayScreenProps> = ({
  t,
  onReplayOnboarding,
  onBack
}) => {
  const sections = [
    {
      icon: <Eye size={20} color="var(--accent-cyan)" />,
      title: t.howToPlay.step1Title,
      body: t.howToPlay.step1Body
    },
    {
      icon: <MessageSquare size={20} color="var(--accent-gold)" />,
      title: t.howToPlay.step2Title,
      body: t.howToPlay.step2Body
    },
    {
      icon: <ShieldCheck size={20} color="var(--accent-crimson)" />,
      title: t.howToPlay.step3Title,
      body: t.howToPlay.step3Body
    },
    {
      icon: <Vote size={20} color="var(--accent-cyan)" />,
      title: t.howToPlay.step4Title,
      body: t.howToPlay.step4Body
    },
    {
      icon: <Zap size={20} color="var(--accent-gold)" />,
      title: t.howToPlay.step5Title,
      body: t.howToPlay.step5Body
    }
  ];

  const roles = [
    {
      name: t.game.civilianRoleLabel,
      desc: t.howToPlay.civilianDesc,
      pillClass: 'pill-cyan'
    },
    {
      name: t.game.imposterRoleLabel,
      desc: t.howToPlay.imposterDesc,
      pillClass: 'pill-crimson'
    },
    {
      name: t.game.undercoverRoleLabel,
      desc: t.howToPlay.undercoverDesc,
      pillClass: 'pill-gold'
    },
    {
      name: t.game.mrWhiteRoleLabel,
      desc: t.howToPlay.mrWhiteDesc,
      pillClass: 'pill-gold'
    },
    {
      name: t.game.detectiveRoleLabel,
      desc: t.howToPlay.detectiveDesc,
      pillClass: 'pill-cyan',
      icon: <Search size={12} />
    },
    {
      name: t.game.jesterRoleLabel,
      desc: t.howToPlay.jesterDesc,
      pillClass: 'pill-gold',
      icon: <Sparkles size={12} />
    }
  ];

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <ScreenHeader
        title={t.home.howToPlay}
        subtitle={t.howToPlay.subtitle}
        backLabel={t.common.back}
        onBack={onBack}
      />

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 className="section-kicker">{t.howToPlay.stepsHeading}</h2>
        {sections.map((s) => (
          <div key={s.title} className="surface-card" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div className="surface-elevated" style={{ padding: 10, borderRadius: 12, flexShrink: 0 }}>
              {s.icon}
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 style={{ fontSize: '1.04rem', marginBottom: 4 }}>{s.title}</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.52 }}>
                {s.body}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 className="section-kicker">{t.howToPlay.rolesHeading}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
          {roles.map((r) => (
            <div key={r.name} className="surface-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className={`pill-badge ${r.pillClass}`} style={{ alignSelf: 'flex-start' }}>
                {r.icon}
                {r.name}
              </span>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.48 }}>
                {r.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div
        className="surface-elevated"
        style={{
          padding: 16,
          display: 'flex',
          gap: 12,
          alignItems: 'flex-start',
          borderColor: 'var(--accent-gold-border)',
          background: 'var(--accent-gold-dim)'
        }}
      >
        <Lock size={20} color="var(--accent-gold)" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ fontSize: '0.92rem' }}>{t.howToPlay.privacyTitle}</strong>
          <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {t.howToPlay.privacyBody}
          </p>
        </div>
      </div>

      <button type="button" className="btn btn-secondary" onClick={onReplayOnboarding}>
        <RotateCcw size={17} />
        {t.howToPlay.replayOnboarding}
      </button>
    </div>
  );
};
