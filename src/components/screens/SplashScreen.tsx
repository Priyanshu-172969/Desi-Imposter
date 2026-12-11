import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { DesiImposterLogo } from '../ui/BrandArtwork';
import type { UITranslations } from '../../i18n/translations';

interface SplashScreenProps {
  t: UITranslations;
  reducedMotion: boolean;
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  t,
  reducedMotion,
  onFinish
}) => {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, reducedMotion ? 400 : 1400);
    return () => window.clearTimeout(timer);
  }, [onFinish, reducedMotion]);

  return (
    <div
      className="screen-container"
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        minHeight: '90dvh'
      }}
    >
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}
      >
        <div
          style={{
            padding: 12,
            borderRadius: 34,
            background: 'radial-gradient(circle, rgba(0,229,255,0.14), rgba(255,46,84,0.08), transparent 72%)'
          }}
        >
          <DesiImposterLogo size={96} />
        </div>

        <div>
          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(2rem, 6vw, 2.8rem)',
              fontWeight: 800,
              letterSpacing: '0.06em'
            }}
          >
            {t.appName}
          </h1>
          <p
            style={{
              margin: '8px 0 0',
              color: 'var(--accent-gold)',
              fontWeight: 600,
              fontSize: '0.98rem',
              letterSpacing: '0.03em'
            }}
          >
            {t.tagline}
          </p>
        </div>

        <div
          style={{
            marginTop: 24,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10
          }}
        >
          <div
            style={{
              width: 140,
              height: 4,
              borderRadius: 999,
              background: 'var(--bg-elevated)',
              overflow: 'hidden'
            }}
          >
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: reducedMotion ? 0.25 : 1.1, ease: 'easeInOut' }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-crimson))'
              }}
            />
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {t.splashLoading}
          </span>
        </div>
      </motion.div>
    </div>
  );
};
