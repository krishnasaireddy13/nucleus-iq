import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Lock,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import {
  signInWithGooglePopup,
  isEmailAuthorized,
  setWorkspaceActiveSession
} from '../../lib/firebase';
import { Logo } from '../Logo';

interface WorkspaceAuthGateProps {
  onAuthenticated: (userSession: { email: string; name?: string; photoURL?: string; role?: string }) => void;
  onBackToHub: () => void;
}

// Decode standard Google JWT Token payload
function parseJwt(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export const WorkspaceAuthGate: React.FC<WorkspaceAuthGateProps> = ({
  onAuthenticated,
  onBackToHub,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGoogleSignInClick = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    const result = await signInWithGooglePopup();

    if (result.success && result.email) {
      const authCheck = isEmailAuthorized(result.email);
      if (authCheck.authorized) {
        const session = {
          email: result.email,
          name: result.name || authCheck.user?.name || result.email.split('@')[0],
          photoURL: result.photoURL,
          role: authCheck.user?.role || 'REGULATORY_SPECIALIST',
        };
        setWorkspaceActiveSession(session);
        onAuthenticated(session);
      } else {
        setErrorMessage(
          `Access Denied: The Google account "${result.email}" is not registered in the Workspace authorization database. Only whitelisted team accounts can access this console.`
        );
      }
    } else {
      if (result.error && result.error !== 'Sign-in canceled by user.') {
        setErrorMessage(result.error);
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col justify-between font-sans">
      {/* Top Header Navigation */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 sm:px-12 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Logo size="md" />
        </div>

        <button
          onClick={onBackToHub}
          className="btn-modern-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Hub</span>
        </button>
      </header>

      {/* Main Authentication Box */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6 animate-fade-in">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-md shadow-blue-500/20">
              <Lock className="w-6 h-6" />
            </div>
            <span className="pill-badge pill-brand text-[10px] font-mono">
              RESTRICTED ENTERPRISE CONSOLE
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-outfit">
              Team Workspace Portal
            </h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
              Strict access control active. Sign in with your authorized Google account to proceed.
            </p>
          </div>

          {/* Security Notice Pill */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Strict Google Authentication Enabled</span>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {/* Direct Google Sign-In Button */}
          <div className="space-y-4 pt-1 flex flex-col items-center justify-center">
            <button
              onClick={handleGoogleSignInClick}
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-3 shadow-xs hover:shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>{isLoading ? 'Connecting to Google...' : 'Sign in with Google'}</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-slate-400 text-xs border-t border-slate-200 bg-white">
        Nucleus IQ &bull; Enterprise FSSAI Regulatory &amp; Formulation Workspace
      </footer>
    </div>
  );
};


