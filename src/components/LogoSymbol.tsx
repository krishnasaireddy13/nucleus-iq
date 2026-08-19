import React from 'react';

export interface LogoSymbolProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  glow?: boolean;
  animated?: boolean;
  pulse?: boolean;
}

/**
 * Nucleus IQ — Standalone Geometric Emblem (N-Ribbon Checkmark).
 * Clean, modern regulatory tech brand icon.
 */
export const LogoSymbol: React.FC<LogoSymbolProps> = ({
  size = 'md',
  className = '',
  glow = true,
  animated = true,
}) => {
  const sizeMap = { xs: 20, sm: 30, md: 44, lg: 60, xl: 84 };
  const px = sizeMap[size];

  return (
    <div
      className={`inline-flex items-center justify-center flex-shrink-0 select-none ${className}`}
      style={{ width: px, height: px }}
    >
      <svg
        viewBox="0 0 110 100"
        width={px}
        height={px}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`symRibbonGrad_${size}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#047857" />
            <stop offset="50%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>

          <linearGradient id={`symPillarGrad_${size}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>

          {/* Sweeping Laser Beam */}
          <linearGradient id={`symLaserGrad_${size}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0">
              <animate attributeName="offset" values="-0.5; 1.5" dur="2.8s" repeatCount="indefinite" />
            </stop>
            <stop offset="35%" stopColor="#6EE7B7" stopOpacity="0.7">
              <animate attributeName="offset" values="-0.15; 1.85" dur="2.8s" repeatCount="indefinite" />
            </stop>
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1">
              <animate attributeName="offset" values="0; 2.0" dur="2.8s" repeatCount="indefinite" />
            </stop>
            <stop offset="65%" stopColor="#38BDF8" stopOpacity="0.7">
              <animate attributeName="offset" values="0.15; 2.15" dur="2.8s" repeatCount="indefinite" />
            </stop>
            <stop offset="100%" stopColor="#059669" stopOpacity="0">
              <animate attributeName="offset" values="0.5; 2.5" dur="2.8s" repeatCount="indefinite" />
            </stop>
          </linearGradient>

          {glow && (
            <filter id={`symGlow_${size}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          )}
        </defs>

        {/* Foundation Pillar */}
        <rect
          x="11"
          y="20"
          width="13"
          height="60"
          rx="6.5"
          fill={`url(#symPillarGrad_${size})`}
        />

        {/* Dynamic Sweeping Ribbon Base */}
        <path
          d="M 17.5 28 L 52 74 C 55 78, 61 78, 64 74 L 98 16"
          fill="none"
          stroke={`url(#symRibbonGrad_${size})`}
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={glow ? `url(#symGlow_${size})` : undefined}
        />

        {/* Sweeping Laser Beam Trace */}
        {animated && (
          <path
            d="M 17.5 28 L 52 74 C 55 78, 61 78, 64 74 L 98 16"
            fill="none"
            stroke={`url(#symLaserGrad_${size})`}
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Apex Intelligence Orb & Energy Ripple */}
        {animated && (
          <circle cx="98" cy="16" r="9" fill="#10B981" opacity="0.3">
            <animate attributeName="r" values="7;13;7" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0;0.4" dur="2.4s" repeatCount="indefinite" />
          </circle>
        )}
        <circle cx="98" cy="16" r="7.5" fill="#F0FDF4" filter={glow ? `url(#symGlow_${size})` : undefined} />
        <circle cx="98" cy="16" r="4.5" fill="#10B981" />

        {/* Connection Node */}
        <circle cx="17.5" cy="28" r="3.5" fill="#38BDF8" />
      </svg>
    </div>
  );
};

/**
 * LogoLoader — Pure Logo Symbol Loader.
 * Uses ONLY the animated Logo Symbol glyph with ambient quantum glow.
 */
export const LogoLoader: React.FC<{
  label?: string;
  subtext?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}> = ({ label = 'Loading...', subtext, size = 'lg' }) => {
  const sizeMap = { sm: 36, md: 54, lg: 76, xl: 104 };
  const px = sizeMap[size];

  return (
    <div className="flex flex-col items-center justify-center gap-3.5 p-6 animate-fade-in text-center select-none">
      {/* Animated Symbol Glyph */}
      <div className="relative flex items-center justify-center" style={{ width: px + 24, height: px + 24 }}>
        {/* Soft Ambient Radial Halo */}
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-50"
          style={{
            background: 'radial-gradient(circle, rgba(16,185,129,0.5) 0%, rgba(56,189,248,0.25) 50%, transparent 75%)',
          }}
        />

        {/* Pure Animated Logo Symbol */}
        <div className="relative z-10">
          <LogoSymbol size={size} glow animated />
        </div>
      </div>

      {/* Label and Subtext */}
      {label && (
        <div className="space-y-1 mt-1 max-w-sm">
          <div className="text-xs font-black text-white tracking-wide flex items-center justify-center gap-1.5">
            <span>{label}</span>
          </div>
          {subtext && (
            <div className="text-[11px] text-slate-400 font-medium leading-relaxed">{subtext}</div>
          )}
        </div>
      )}
    </div>
  );
};

// Aliases for compatibility
export const NucleusLoader = LogoLoader;

/** Inline small button loader using only the symbol */
export const LogoButtonSpinner: React.FC<{ size?: 'xs' | 'sm'; className?: string }> = ({
  size = 'xs',
  className = '',
}) => (
  <div className={`inline-flex items-center justify-center flex-shrink-0 ${className}`}>
    <LogoSymbol size={size} glow animated />
  </div>
);

export const NucleusButtonSpinner = LogoButtonSpinner;
