import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { UITranslations } from '../../i18n/translations';
import { OnboardingIllustration } from '../ui/BrandArtwork';

interface OnboardingScreenProps {
  t: UITranslations;
  reducedMotion: boolean;
  onComplete: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  t,
  reducedMotion,
  onComplete
}) => {
  const [step, setStep] = useState<0 | 1 | 2>(0);

  const slides = [
    { title: t.onboarding.slide1Title, body: t.onboarding.slide1Body, accent: 'var(--accent-cyan)' },
    { title: t.onboarding.slide2Title, body: t.onboarding.slide2Body, accent: 'var(--accent-gold)' },
    { title: t.onboarding.slide3Title, body: t.onboarding.slide3Body, accent: 'var(--accent-crimson)' }
  ];

  const current = slides[step];

  return (
    <div className="screen-container" style={{ justifyContent: 'space-between', minHeight: '92dvh' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onComplete}>
          {t.onboarding.skip}
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reducedMotion ? { opacity: 1 } : { opacity: 0, x: -20 }}
          transition={{ duration: 0.24 }}
          className="surface-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '32px 24px',
            gap: 24
          }}
        >
          <OnboardingIllustration slide={step} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span
              className="pill-badge"
              style={{ alignSelf: 'center', color: current.accent, borderColor: current.accent }}
            >
              0{step + 1} / 03
            </span>
            <h2 style={{ fontSize: '1.48rem', lineHeight: 1.25 }}>{current.title}</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.55, fontSize: '0.96rem' }}>
              {current.body}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setStep(i as 0 | 1 | 2)}
              style={{
                width: step === i ? 28 : 8,
                height: 8,
                borderRadius: 999,
                border: 'none',
                background: step === i ? 'var(--accent-cyan)' : 'var(--border-strong)',
                cursor: 'pointer',
                transition: 'width 0.2s ease'
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          {step > 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1 }}
              onClick={() => setStep((step - 1) as 0 | 1)}
            >
              <ArrowLeft size={18} />
              {t.onboarding.back}
            </button>
          )}
          {step < 2 ? (
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 2 }}
              onClick={() => setStep((step + 1) as 1 | 2)}
            >
              {t.onboarding.next}
              <ArrowRight size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-gold"
              style={{ flex: 2 }}
              onClick={onComplete}
            >
              <Check size={18} />
              {t.onboarding.getStarted}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
