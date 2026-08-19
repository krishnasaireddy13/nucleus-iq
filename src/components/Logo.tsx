import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showBadge?: boolean;
  variant?: 'dark' | 'light';
  className?: string;
  showSubtitle?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showBadge = true,
  variant = 'light', // Default to clean high-contrast light mode
  className = '',
  showSubtitle = true,
}) => {
  const isLight = variant === 'light';

  const scaleMap = {
    sm: { height: 38, width: showSubtitle ? 240 : 180 },
    md: { height: 48, width: showSubtitle ? 300 : 220 },
    lg: { height: 60, width: showSubtitle ? 380 : 280 },
  };

  const dims = scaleMap[size];

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <svg
        viewBox="0 0 520 110"
        width={dims.width}
        height={dims.height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Main Ribbon Emerald Gradient */}
          <linearGradient id="mainRibbonEmerald" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#047857" />
            <stop offset="50%" stopColor="#059669" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>

          {/* Foundation Cyan Pillar Gradient */}
          <linearGradient id="mainFoundationCyan" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>

          {/* IQ Badge Background */}
          <linearGradient id="iqBadgeLight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
        </defs>

        {/* ==================== PRECISION GEOMETRIC EMBLEM ==================== */}
        <g transform="translate(10, 8)">
          {/* Foundation Pillar */}
          <rect
            x="12"
            y="22"
            width="13"
            height="58"
            rx="6.5"
            fill="url(#mainFoundationCyan)"
          />

          {/* Base Emerald Ribbon Checkmark Path */}
          <path
            d="M 18.5 29 L 52 74 C 55 78, 61 78, 64 74 L 98 16"
            fill="none"
            stroke="url(#mainRibbonEmerald)"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Glowing Apex Orb */}
          <circle cx="98" cy="16" r="6" fill="#10B981" />
          <circle cx="98" cy="16" r="3" fill="#FFFFFF" />

          {/* Connection Node Dot */}
          <circle cx="18.5" cy="29" r="3.5" fill="#0284C7" />
        </g>

        {/* ==================== BRAND TYPOGRAPHY ==================== */}
        {/* Wordmark: Nucleus in high-contrast crisp dark navy text */}
        <text
          x="136"
          y="64"
          fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif"
          fontSize="48"
          fontWeight="900"
          fill="#0F172A"
          letterSpacing="-1.2"
        >
          Nucleus
        </text>

        {/* IQ Modern High-Tech Badge in Light Blue Theme */}
        {showBadge && (
          <g transform="translate(328, 28)">
            <rect
              width="68"
              height="38"
              rx="10"
              fill="url(#iqBadgeLight)"
              stroke="#0284C7"
              strokeWidth="1.5"
            />
            {/* Live Indicator Dot */}
            <circle cx="18" cy="19" r="3.5" fill="#16A34A" />
            {/* IQ Text in bold navy/blue */}
            <text
              x="44"
              y="27"
              fontFamily="-apple-system, BlinkMacSystemFont, 'Space Grotesk', monospace"
              fontSize="21"
              fontWeight="900"
              fill="#0369A1"
              textAnchor="middle"
              letterSpacing="0.8"
            >
              IQ
            </text>
          </g>
        )}

        {/* Regulatory Tagline Subtitle in readable slate */}
        {showSubtitle && (
          <text
            x="138"
            y="90"
            fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
            fontSize="11.5"
            fontWeight="800"
            fill="#475569"
            letterSpacing="3.2"
          >
            FOOD REGULATORY &amp; LABEL COMPLIANCE
          </text>
        )}
      </svg>
    </div>
  );
};
