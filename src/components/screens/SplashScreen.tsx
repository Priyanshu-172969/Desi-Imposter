import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { DesiImposterLockup } from '../ui/BrandArtwork';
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
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.42, ease: 'easeOut' }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          maxWidth: 360,
          width: '100%'
        }}
      >
        <DesiImposterLockup appName={t.appName} tagline={t.tagline} size="hero" />

        <div
          style={{
            marginTop: 12,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            width: '100%'
          }}
        >
          <div
            style={{
              width: 156,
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
                background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-gold), var(--accent-crimson))'
              }}
            />
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {t.splashLoading}
          </span>
        </div>
      </motion.div>
    </div>
  );
};
