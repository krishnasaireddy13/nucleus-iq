import React from 'react';

interface FSSAILogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'color' | 'mono-dark' | 'mono-light';
  showSubtext?: boolean;
  className?: string;
}

export const FSSAILogo: React.FC<FSSAILogoProps> = ({
  size = 'md',
  variant = 'color',
  showSubtext = true,
  className = '',
}) => {
  const heightClass = {
    xs: 'h-6',
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-14',
  }[size];

  const textColor = variant === 'mono-light' ? 'text-white' : variant === 'mono-dark' ? 'text-slate-900' : 'text-[#262262]';
  const subtextColor = variant === 'mono-light' ? 'text-emerald-300' : variant === 'mono-dark' ? 'text-slate-700' : 'text-[#128938]';
  const borderColor = variant === 'mono-light' ? 'border-white/30' : variant === 'mono-dark' ? 'border-slate-900/30' : 'border-[#262262]/20';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <img
        src="/fssai_logo.png"
        alt="FSSAI Logo"
        className={`${heightClass} w-auto object-contain`}
      />

      {showSubtext && (
        <div className={`flex flex-col justify-center border-l pl-2.5 ${borderColor} ${textColor}`}>
          <span className="text-[8.5px] font-black uppercase tracking-tight leading-tight">
            FOOD SAFETY AND STANDARDS
          </span>
          <span className="text-[8px] font-bold uppercase tracking-tight leading-tight">
            AUTHORITY OF INDIA
          </span>
          <span className={`text-[7px] font-semibold italic leading-tight ${subtextColor}`}>
            Inspiring Trust, Assuring Safe &amp; Nutritious Food
          </span>
        </div>
      )}
    </div>
  );
};


