import React from 'react';
import { motion } from 'framer-motion';

/**
 * Canonical "The Split Alibi" mask emblem.
 * Keeps bold outer silhouette, central identity split, Cyan/Crimson eyes,
 * and Amber Gold diamond + smirk tell so it remains crisp from 16px to 512px.
 */
export const DesiImposterLogo: React.FC<{
  size?: number;
  monochrome?: boolean;
  title?: string;
}> = ({ size = 56, monochrome = false, title }) => {
  const frameFill = monochrome ? 'currentColor' : '#0B0D17';
  const frameStroke = monochrome ? 'currentColor' : '#263154';
  const leftMaskFill = monochrome ? 'none' : '#171D31';
  const rightMaskFill = monochrome ? 'none' : '#1C1B33';
  const maskStroke = monochrome ? 'currentColor' : '#F5F7FF';
  const cyanEye = monochrome ? 'currentColor' : '#00E5FF';
  const crimsonEye = monochrome ? 'currentColor' : '#FF2E54';
  const goldAccent = monochrome ? 'currentColor' : '#FFB800';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {!monochrome && (
        <>
          <rect x="4" y="4" width="112" height="112" rx="28" fill={frameFill} stroke={frameStroke} strokeWidth="2.5" />
          <circle cx="60" cy="61" r="42" fill="#111526" stroke="#00E5FF" strokeOpacity="0.22" strokeWidth="1.5" />
        </>
      )}

      {/* Gold Top Crest Diamond */}
      <path d="M60 15L66 24.5L60 34L54 24.5L60 15Z" fill={goldAccent} />

      {/* Left (Civilian) Mask Half */}
      <path
        d="M60 32C40.5 32 26 41.5 26 55C26 65.5 34.5 74 45.5 76L52 89C54 93 57 95 60 95V32Z"
        fill={leftMaskFill}
      />

      {/* Right (Imposter) Mask Half */}
      <path
        d="M60 32C79.5 32 94 41.5 94 55C94 65.5 85.5 74 74.5 76L68 89C66 93 63 95 60 95V32Z"
        fill={rightMaskFill}
      />

      {/* Outer Mask Contour */}
      <path
        d="M26 55C26 41.5 40.5 32 60 32C79.5 32 94 41.5 94 55C94 65.5 85.5 74 74.5 76L68 89C66 93 63 95 60 95C57 95 54 93 52 89L45.5 76C34.5 74 26 65.5 26 55Z"
        stroke={maskStroke}
        strokeWidth={monochrome ? 4.5 : 2.8}
        strokeLinejoin="round"
        fill={monochrome ? 'none' : undefined}
      />

      {/* Central Split / Fold Line */}
      <path
        d="M60 34V93"
        stroke={maskStroke}
        strokeOpacity={monochrome ? 0.55 : 0.28}
        strokeWidth={monochrome ? 2.5 : 1.75}
        strokeLinecap="round"
      />

      {/* Opposing Eyes */}
      <path d="M36 53.5C40.5 48 49.5 48 54 53.5C49.5 59 40.5 59 36 53.5Z" fill={cyanEye} />
      <path d="M66 53.5C70.5 48 79.5 48 84 53.5C79.5 59 70.5 59 66 53.5Z" fill={crimsonEye} />

      {/* Bluff Smirk Tell */}
      <path
        d="M51 71C56.5 75.5 63.5 75.5 69 71"
        stroke={goldAccent}
        strokeWidth={monochrome ? 4 : 3}
        strokeLinecap="round"
      />

      {monochrome && (
        <circle cx="60" cy="60" r="56" stroke={frameFill} strokeOpacity="0.001" strokeWidth="1" />
      )}
    </svg>
  );
};

export const DesiImposterLockup: React.FC<{
  appName: string;
  tagline: string;
  size?: 'compact' | 'hero';
}> = ({ appName, tagline, size = 'compact' }) => {
  const isHero = size === 'hero';
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isHero ? 'column' : 'row',
        alignItems: 'center',
        gap: isHero ? 14 : 12,
        textAlign: isHero ? 'center' : 'left',
        minWidth: 0
      }}
    >
      <div
        style={{
          padding: isHero ? 10 : 0,
          borderRadius: isHero ? 32 : 0,
          background: isHero
            ? 'radial-gradient(circle, var(--accent-cyan-dim), var(--accent-crimson-dim), transparent 72%)'
            : 'transparent',
          flexShrink: 0
        }}
      >
        <DesiImposterLogo size={isHero ? 92 : 48} />
      </div>
      <div style={{ minWidth: 0 }}>
        {isHero ? (
          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(1.85rem, 6vw, 2.65rem)',
              fontWeight: 800,
              letterSpacing: '0.04em',
              lineHeight: 1.1
            }}
          >
            {appName}
          </h1>
        ) : (
          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(1.12rem, 4vw, 1.38rem)',
              fontWeight: 800,
              letterSpacing: '0.03em',
              lineHeight: 1.15
            }}
          >
            {appName}
          </h1>
        )}
        <p
          style={{
            margin: isHero ? '6px 0 0' : '2px 0 0',
            color: 'var(--accent-gold)',
            fontWeight: 600,
            fontSize: isHero ? '0.96rem' : '0.78rem',
            letterSpacing: '0.02em'
          }}
        >
          {tagline}
        </p>
      </div>
    </div>
  );
};

export const OnboardingIllustration: React.FC<{
  slide: 0 | 1 | 2;
  reducedMotion?: boolean;
}> = ({ slide, reducedMotion = false }) => {
  const wrapperStyle: React.CSSProperties = {
    width: 224,
    height: 158,
    borderRadius: 'var(--radius-lg)',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-subtle)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8
  };

  if (slide === 0) {
    return (
      <div style={wrapperStyle}>
        <svg width="200" height="140" viewBox="0 0 200 140" fill="none" aria-hidden="true">
          <rect x="18" y="22" width="46" height="94" rx="12" fill="var(--bg-secondary)" stroke="var(--accent-cyan)" strokeWidth="2.2" />
          <circle cx="41" cy="56" r="10" fill="var(--accent-cyan-dim)" stroke="var(--accent-cyan)" strokeWidth="2" />
          <rect x="28" y="82" width="26" height="6" rx="3" fill="var(--accent-cyan)" />

          <motion.g
            initial={false}
            animate={reducedMotion ? undefined : { y: [0, -3, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="77" y="13" width="46" height="106" rx="12" fill="var(--bg-secondary)" stroke="var(--accent-crimson)" strokeWidth="2.5" />
            <path d="M90 50L110 70M110 50L90 70" stroke="var(--accent-crimson)" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="87" y="88" width="26" height="6" rx="3" fill="var(--accent-crimson)" />
          </motion.g>

          <rect x="136" y="22" width="46" height="94" rx="12" fill="var(--bg-secondary)" stroke="var(--accent-cyan)" strokeWidth="2.2" />
          <circle cx="159" cy="56" r="10" fill="var(--accent-cyan-dim)" stroke="var(--accent-cyan)" strokeWidth="2" />
          <rect x="146" y="82" width="26" height="6" rx="3" fill="var(--accent-cyan)" />
        </svg>
      </div>
    );
  }
  if (slide === 1) {
    return (
      <div style={wrapperStyle}>
        <svg width="200" height="140" viewBox="0 0 200 140" fill="none" aria-hidden="true">
          <circle cx="52" cy="76" r="24" fill="var(--bg-secondary)" stroke="var(--accent-cyan)" strokeWidth="2.2" />
          <path d="M36 22H88C92 22 96 26 96 30V44C96 48 92 52 88 52H62L52 60V52H36C32 52 28 48 28 44V30C28 26 32 22 36 22Z" fill="var(--accent-cyan-dim)" stroke="var(--accent-cyan)" strokeWidth="2" />
          <rect x="42" y="34" width="38" height="5" rx="2.5" fill="var(--accent-cyan)" />

          <circle cx="148" cy="76" r="24" fill="var(--bg-secondary)" stroke="var(--accent-crimson)" strokeWidth="2.2" />
          <path d="M112 22H164C168 22 172 26 172 30V44C172 48 168 52 164 52H148V60L138 52H112C108 52 104 48 104 44V30C104 26 108 22 112 22Z" fill="var(--accent-crimson-dim)" stroke="var(--accent-crimson)" strokeWidth="2" />
          <text x="138" y="42" fill="var(--accent-crimson)" fontSize="14" fontWeight="800" textAnchor="middle">???</text>

          <circle cx="100" cy="110" r="17" fill="var(--accent-gold-dim)" stroke="var(--accent-gold)" strokeWidth="2.2" />
          <path d="M100 100V111L107 115" stroke="var(--accent-gold)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  return (
    <div style={wrapperStyle}>
      <svg width="200" height="140" viewBox="0 0 200 140" fill="none" aria-hidden="true">
        <rect x="52" y="48" width="96" height="70" rx="14" fill="var(--bg-secondary)" stroke="var(--accent-gold)" strokeWidth="2.5" />
        <rect x="74" y="60" width="52" height="8" rx="4" fill="var(--bg-primary)" stroke="var(--accent-gold)" strokeWidth="1.6" />
        <path d="M84 20L116 20L112 64L80 64L84 20Z" fill="#FFFFFF" stroke="var(--border-strong)" strokeWidth="1.5" />
        <path d="M90 36L98 44L110 30" stroke="var(--accent-crimson)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="34" cy="36" r="6" fill="var(--accent-cyan)" fillOpacity="0.65" />
        <circle cx="166" cy="42" r="8" fill="var(--accent-crimson)" fillOpacity="0.65" />
      </svg>
    </div>
  );
};
