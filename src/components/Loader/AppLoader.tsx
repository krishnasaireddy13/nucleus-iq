import React from 'react';
import { LogoSymbol } from '../LogoSymbol';
import { Sparkles, ShieldCheck } from 'lucide-react';

interface AppLoaderProps {
  progress?: number;
  statusText?: string;
}

export const AppLoader: React.FC<AppLoaderProps> = ({
  progress = 85,
  statusText = 'Loading FSSAI Regulatory Engine & Rules Matrix...',
}) => {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-6 select-none animate-fade-in">
      {/* Background Orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[130px] pointer-events-none animate-pulse-slow" />
      <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] rounded-full bg-violet-500/10 blur-[100px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center space-y-7 max-w-sm text-center">
        {/* Animated Glowing Logo Emblem */}
        <div className="relative">
          <div className="w-20 h-20 rounded-3xl bg-slate-900/90 border border-emerald-500/40 p-4 flex items-center justify-center shadow-glow-emerald animate-float-glow">
            <LogoSymbol size="lg" glow animated />
          </div>
          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-slate-950 animate-ping" />
        </div>

        {/* Brand Header */}
        <div className="space-y-1.5">
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center justify-center gap-2">
            <span>LabelMate</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono">
              PRO 3.0
            </span>
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Nucleus IQ Statutory Compliance Platform
          </p>
        </div>

        {/* Dynamic Progress Bar */}
        <div className="w-full space-y-2.5">
          <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/[0.08] p-0.5">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-emerald-400 rounded-full transition-all duration-300 shadow-glow-emerald"
              style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span className="truncate pr-2 font-medium">{statusText}</span>
            <span className="font-bold text-emerald-400 flex-shrink-0">{Math.round(progress)}%</span>
          </div>
        </div>

        {/* Footer Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono text-slate-400 bg-white/[0.03] border border-white/[0.06]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>FSSAI (Labelling &amp; Display) Regs 2020</span>
        </div>
      </div>
    </div>
  );
};
