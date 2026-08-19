import React from 'react';
import { AlertTriangle, Home, RefreshCw, ShieldAlert, ArrowLeft, LifeBuoy } from 'lucide-react';
import { LogoSymbol } from '../LogoSymbol';

interface ErrorPageProps {
  error?: Error | null;
  resetErrorBoundary?: () => void;
  onGoHome?: () => void;
  title?: string;
  message?: string;
  code?: string;
}

export const ErrorPage: React.FC<ErrorPageProps> = ({
  error,
  resetErrorBoundary,
  onGoHome,
  title = 'Regulatory Evaluation Exception',
  message = 'An unexpected runtime condition occurred while evaluating FSSAI statutory rules.',
  code = 'ERR_FSSAI_500',
}) => {
  const handleHomeClick = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      window.location.hash = '#/home';
      window.location.reload();
    }
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center animate-fade-in">
      <div className="max-w-xl w-full p-8 sm:p-10 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-rose-500/30 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Top Glow Orb */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-rose-500/15 blur-3xl pointer-events-none" />

        {/* Header Icon */}
        <div className="inline-flex p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400">
          <ShieldAlert className="w-10 h-10 animate-bounce-slow" />
        </div>

        {/* Error Details */}
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
            {code}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{title}</h2>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
            {message}
          </p>
        </div>

        {/* Stack Trace / Exception snippet if provided */}
        {error?.message && (
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-white/[0.08] font-mono text-[11px] text-rose-300/90 text-left overflow-x-auto max-h-28">
            <span className="text-[10px] text-slate-500 block mb-1 font-bold">SYSTEM LOG TRACE:</span>
            {error.message}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {resetErrorBoundary && (
            <button
              onClick={resetErrorBoundary}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs text-white bg-rose-600 hover:bg-rose-500 transition-all shadow-glow-amber cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Evaluation</span>
            </button>
          )}

          <button
            onClick={handleHomeClick}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs text-slate-200 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] transition-all cursor-pointer"
          >
            <Home className="w-4 h-4 text-emerald-400" />
            <span>Return to Dashboard</span>
          </button>
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-slate-500">
          <span>Nucleus IQ Exception Handler</span>
          <span className="flex items-center gap-1">
            <LogoSymbol size="xs" glow={false} animated={false} /> FSSAI 2020 Engine
          </span>
        </div>
      </div>
    </div>
  );
};
