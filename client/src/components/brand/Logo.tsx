import React from 'react';

/**
 * PriVora brand mark: a sealed shield with a keyhole, set in a rounded vault tile.
 * Rendered inline so it inherits no external asset requests (CSP-safe).
 */
export const LogoMark: React.FC<{ size?: number; className?: string }> = ({
  size = 34,
  className,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="pv-tile" x1="4" y1="2" x2="36" y2="40" gradientUnits="userSpaceOnUse">
        <stop stopColor="#8B7BFF" />
        <stop offset="0.55" stopColor="#6353F2" />
        <stop offset="1" stopColor="#3F31C4" />
      </linearGradient>
      <linearGradient id="pv-edge" x1="8" y1="4" x2="32" y2="36" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFFFF" stopOpacity="0.9" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.35" />
      </linearGradient>
      <linearGradient id="pv-shield" x1="13" y1="9" x2="28" y2="31" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#D9D4FF" />
      </linearGradient>
    </defs>

    <rect x="1" y="1" width="38" height="38" rx="11" fill="url(#pv-tile)" />
    <rect
      x="1.75"
      y="1.75"
      width="36.5"
      height="36.5"
      rx="10.25"
      stroke="url(#pv-edge)"
      strokeOpacity="0.55"
      strokeWidth="1.5"
    />

    {/* Vault shield */}
    <path
      d="M20 8.4l8.1 3.9v6.9c0 5.1-3.4 9.6-8.1 11.4-4.7-1.8-8.1-6.3-8.1-11.4v-6.9L20 8.4z"
      stroke="url(#pv-shield)"
      strokeWidth="1.9"
      strokeLinejoin="round"
      fill="rgba(255,255,255,0.08)"
    />
    {/* Keyhole */}
    <circle cx="20" cy="17.2" r="2.45" fill="url(#pv-shield)" />
    <path
      d="M20 19.3v4.4"
      stroke="url(#pv-shield)"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    {/* Dial tick marks */}
    <path d="M20 5.4v1.6" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M6.2 20h1.6" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M32.2 20h1.6" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const Logo: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className,
}) => (
  <span className={`logo ${className ?? ''}`}>
    <LogoMark size={compact ? 30 : 34} />
    {!compact && (
      <span className="logo-word">
        Pri<span>Vora</span>
      </span>
    )}
  </span>
);
