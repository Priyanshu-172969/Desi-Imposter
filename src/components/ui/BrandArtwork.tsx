import React from 'react';

export const DesiImposterLogo: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="6" y="6" width="108" height="108" rx="28" fill="#111526" stroke="#263154" strokeWidth="2.5" />
    <circle cx="60" cy="62" r="40" fill="#0B0D17" stroke="#00E5FF" strokeOpacity="0.24" strokeWidth="1.5" />
    <path
      d="M28 54C28 41 42 32 60 32C78 32 92 41 92 54C92 64 84 72 74 74L68 87C66 91 63 93 60 93C57 93 54 91 52 87L46 74C36 72 28 64 28 54Z"
      fill="#171D31"
      stroke="#F5F7FF"
      strokeWidth="2.5"
    />
    <path d="M39 53C43 48 50 48 54 53C50 58 43 58 39 53Z" fill="#00E5FF" />
    <path d="M66 53C70 48 77 48 81 53C77 58 70 58 66 53Z" fill="#FF2E54" />
    <path d="M60 17L65 25L60 33L55 25L60 17Z" fill="#FFB800" />
    <path d="M52 70C57 74 63 74 68 70" stroke="#FFB800" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const OnboardingIllustration: React.FC<{ slide: 0 | 1 | 2 }> = ({ slide }) => {
  if (slide === 0) {
    return (
      <svg width="200" height="150" viewBox="0 0 200 150" fill="none" aria-hidden="true">
        <rect x="20" y="25" width="46" height="92" rx="10" fill="#171D31" stroke="#00E5FF" strokeWidth="2" />
        <circle cx="43" cy="60" r="10" fill="#00E5FF" fillOpacity="0.2" stroke="#00E5FF" strokeWidth="2" />
        <rect x="30" y="84" width="26" height="6" rx="3" fill="#00E5FF" />

        <rect x="77" y="16" width="46" height="104" rx="10" fill="#171D31" stroke="#FF2E54" strokeWidth="2.5" />
        <path d="M90 54L110 74M110 54L90 74" stroke="#FF2E54" strokeWidth="3" strokeLinecap="round" />
        <rect x="87" y="88" width="26" height="6" rx="3" fill="#FF2E54" />

        <rect x="134" y="25" width="46" height="92" rx="10" fill="#171D31" stroke="#00E5FF" strokeWidth="2" />
        <circle cx="157" cy="60" r="10" fill="#00E5FF" fillOpacity="0.2" stroke="#00E5FF" strokeWidth="2" />
        <rect x="144" y="84" width="26" height="6" rx="3" fill="#00E5FF" />
      </svg>
    );
  }
  if (slide === 1) {
    return (
      <svg width="200" height="150" viewBox="0 0 200 150" fill="none" aria-hidden="true">
        <circle cx="52" cy="78" r="24" fill="#171D31" stroke="#00E5FF" strokeWidth="2" />
        <path d="M40 30H88C92 30 96 34 96 38V50C96 54 92 58 88 58H62L52 66V58H40C36 58 32 54 32 50V38C32 34 36 30 40 30Z" fill="#00E5FF" fillOpacity="0.18" stroke="#00E5FF" strokeWidth="2" />
        <circle cx="148" cy="78" r="24" fill="#171D31" stroke="#FF2E54" strokeWidth="2" />
        <path d="M112 30H160C164 30 168 34 168 38V50C168 54 164 58 160 58H148V66L138 58H112C108 58 104 54 104 50V38C104 34 108 30 112 30Z" fill="#FF2E54" fillOpacity="0.18" stroke="#FF2E54" strokeWidth="2" />
        <text x="136" y="49" fill="#FF2E54" fontSize="14" fontWeight="bold">???</text>
        <circle cx="100" cy="116" r="16" fill="#FFB800" fillOpacity="0.18" stroke="#FFB800" strokeWidth="2" />
        <path d="M100 107V117L106 121" stroke="#FFB800" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="200" height="150" viewBox="0 0 200 150" fill="none" aria-hidden="true">
      <rect x="52" y="48" width="96" height="72" rx="14" fill="#171D31" stroke="#FFB800" strokeWidth="2.5" />
      <rect x="74" y="60" width="52" height="8" rx="4" fill="#0B0D17" stroke="#FFB800" strokeWidth="1.5" />
      <path d="M84 22L116 22L112 64L80 64L84 22Z" fill="#F5F7FF" />
      <path d="M90 36L98 44L110 30" stroke="#FF2E54" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="34" cy="40" r="6" fill="#00E5FF" fillOpacity="0.5" />
      <circle cx="166" cy="46" r="8" fill="#FF2E54" fillOpacity="0.5" />
    </svg>
  );
};
