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
    {
      title: t.onboarding.slide1Title,
      body: t.onboarding.slide1Body,
      pillClass: 'pill-cyan'
    },
    {
      title: t.onboarding.slide2Title,
      body: t.onboarding.slide2Body,
      pillClass: 'pill-gold'
    },
    {
      title: t.onboarding.slide3Title,
      body: t.onboarding.slide3Body,
      pillClass: 'pill-crimson'
    }
  ];

  const current = slides[step];

  return (
    <div className="screen-container" style={{ justifyContent: 'space-between', minHeight: '92dvh', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onComplete}>
          {t.onboarding.skip}
        </button>
      </div>

      {reducedMotion ? (
        <div
          key={step}
          className="surface-dossier"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '28px 20px',
            gap: 22
          }}
        >
          <OnboardingIllustration slide={step} reducedMotion={reducedMotion} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 420 }}>
            <span className={`pill-badge tabular-nums ${current.pillClass}`} style={{ alignSelf: 'center' }}>
              0{step + 1} / 03
            </span>
            <h1 style={{ fontSize: 'clamp(1.32rem, 4.5vw, 1.56rem)', lineHeight: 1.28 }}>
              {current.title}
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.55, fontSize: '0.96rem' }}>
              {current.body}
            </p>
          </div>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.22 }}
            className="surface-dossier"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              padding: '28px 20px',
              gap: 22
            }}
          >
            <OnboardingIllustration slide={step} reducedMotion={reducedMotion} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 420 }}>
              <span className={`pill-badge tabular-nums ${current.pillClass}`} style={{ alignSelf: 'center' }}>
                0{step + 1} / 03
              </span>
              <h1 style={{ fontSize: 'clamp(1.32rem, 4.5vw, 1.56rem)', lineHeight: 1.28 }}>
                {current.title}
              </h1>
              <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.55, fontSize: '0.96rem' }}>
                {current.body}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div
          style={{ display: 'flex', justifyContent: 'center', gap: 4 }}
          role="group"
          aria-label={t.onboarding.slideIndicatorPrefix}
        >
          {[0, 1, 2].map((i) => {
            const active = step === i;
            return (
              <button
                key={i}
                type="button"
                className="onboarding-dot-btn"
                aria-label={`${t.onboarding.slideIndicatorPrefix} ${i + 1}`}
                aria-current={active ? 'step' : undefined}
                onClick={() => setStep(i as 0 | 1 | 2)}
              >
                <span
                  className="onboarding-dot-pill"
                  style={{
                    width: active ? 28 : 10,
                    background: active ? 'var(--accent-cyan)' : 'var(--border-strong)'
                  }}
                />
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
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
              className="btn btn-primary btn-lg"
              style={{ flex: 2 }}
              onClick={() => setStep((step + 1) as 1 | 2)}
            >
              {t.onboarding.next}
              <ArrowRight size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-lg"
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
