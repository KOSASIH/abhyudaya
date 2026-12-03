import React from 'react';

interface AbhyudayaLogoProps {
  className?: string;
}

/**
 * Official Public Symbol: Glowing Golden Rising Sun (#FFD700) with 8 rays
 * above a Neon-Cyan/Blue World Circle (#00E5FF / #0284C7).
 */
export const AbhyudayaLogo: React.FC<AbhyudayaLogoProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} dark:drop-shadow-[0_0_10px_rgba(255,215,0,0.45)]`}
      aria-hidden="true"
    >
      {/* World Circle */}
      <circle
        cx="32"
        cy="37"
        r="20"
        fill="#00E5FF"
        fillOpacity="0.14"
        stroke="#00E5FF"
        strokeWidth="2.2"
      />
      <ellipse
        cx="32"
        cy="37"
        rx="20"
        ry="6.5"
        stroke="#00E5FF"
        strokeWidth="1.4"
        strokeOpacity="0.75"
      />
      <path
        d="M32 17V57"
        stroke="#00E5FF"
        strokeWidth="1.3"
        strokeOpacity="0.5"
      />

      {/* 8 Golden Sun Rays representing the 8 Layers of Intelligence */}
      <path
        d="M32 5V10.5M22.5 7.2L25 12M41.5 7.2L39 12M14.5 13.5L18.5 17.5M49.5 13.5L45.5 17.5M9.5 22L14.5 24M54.5 22L49.5 24M32 11.5V14.5"
        stroke="#FFD700"
        strokeWidth="2.3"
        strokeLinecap="round"
      />

      {/* Rising Golden Sun Disk */}
      <path
        d="M19.5 31C19.5 24.0964 25.0964 18.5 32 18.5C38.9036 18.5 44.5 24.0964 44.5 31"
        fill="#FFD700"
        fillOpacity="0.92"
        stroke="#F59E0B"
        strokeWidth="1.6"
      />

      {/* Crisp Horizon */}
      <path d="M10 31H54" stroke="#00E5FF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};
