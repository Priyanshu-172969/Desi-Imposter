import React from 'react';
import { ArrowLeft, EyeOff, Flame, HelpCircle, Shield, Skull, Users, Vote } from 'lucide-react';
import type { UITranslations } from '../../i18n/translations';

interface HowToPlayScreenProps {
  t: UITranslations;
  onBack: () => void;
  onReplayOnboarding: () => void;
}

export const HowToPlayScreen: React.FC<HowToPlayScreenProps> = ({
  t,
  onBack,
  onReplayOnboarding
}) => {
  const sections = [
    {
      icon: <EyeOff size={20} color="var(--accent-cyan)" />,
      title: '1. Secret Role Distribution',
      body: 'Pass the phone around. Each player presses and holds to peek at their secret word — or discovers they are the Imposter, Mr. White, Jester, or Detective.'
    },
    {
      icon: <Users size={20} color="var(--accent-gold)" />,
      title: '2. The Clue Circle',
      body: 'Go around the room giving short verbal clues. Be specific enough so Civilians trust you, yet vague enough so the Imposter cannot guess the word!'
    },
    {
      icon: <Vote size={20} color="var(--accent-crimson)" />,
      title: '3. Debate & Vote',
      body: 'Debate suspicious clues before the timer ends. Vote via Group Consensus or Secret Pass-and-Vote Ballots. Ties trigger automatic runoffs.'
    },
    {
      icon: <Skull size={20} color="var(--accent-crimson)" />,
      title: '4. Last-Chance Word Steal & Special Roles',
      body: 'Caught Imposters (and Mr. White) can steal victory with one final guess! Watch out for the Jester who wins if voted out, and the Detective who can secretly verify one player.'
    },
    {
      icon: <Flame size={20} color="var(--accent-gold)" />,
      title: '5. Undercover & Chaos Modes',
      body: 'In Undercover Mode, decoys receive a closely related word without knowing! In Chaos Mode, unpredictable twists like All Imposters or Zero Imposters strike.'
    }
  ];

  return (
    <div className="screen-container" style={{ gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack} aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 style={{ fontSize: '1.35rem' }}>{t.home.howToPlay}</h1>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {t.tagline}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sections.map((sec) => (
          <div key={sec.title} className="surface-card" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div
              className="surface-elevated"
              style={{ padding: 10, borderRadius: 12, flexShrink: 0 }}
            >
              {sec.icon}
            </div>
            <div>
              <h3 style={{ fontSize: '1.02rem', marginBottom: 4 }}>{sec.title}</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                {sec.body}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="surface-elevated" style={{ padding: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
        <Shield size={20} color="var(--accent-cyan)" />
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
          Privacy Note: Hold-to-peek and visibility curtains prevent accidental shoulder-peeking, though a shared device cannot block screenshots or physical observation.
        </p>
      </div>

      <button type="button" className="btn btn-secondary" onClick={onReplayOnboarding}>
        <HelpCircle size={18} />
        View 3-Slide Intro Again
      </button>
    </div>
  );
};
