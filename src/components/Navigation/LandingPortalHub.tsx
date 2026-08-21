import React from 'react';
import {
  ShieldCheck, FlaskConical, ArrowRight, CheckCircle2,
  Database, BookOpen, Sparkles, ChevronRight, Zap,
  BarChart3, Layers, Download, MessageSquare, Lock, Users
} from 'lucide-react';
import { Logo } from '../Logo';
import { Footer } from '../Footer';
import { ApplicationType } from '../../types/feedback';

interface LandingPortalHubProps {
  onLaunchLabelMate: () => void;
  onLaunchRecipeMate: () => void;
  onLaunchWorkspace: () => void;
  onOpenFeedback: (appType: ApplicationType) => void;
}

export const LandingPortalHub: React.FC<LandingPortalHubProps> = ({
  onLaunchLabelMate,
  onLaunchRecipeMate,
  onLaunchWorkspace,
  onOpenFeedback,
}) => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. CLEAN MODERN TOP NAVIGATION                                */}
      {/* ───────────────────────────────────────────────────────────── */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 lg:px-12 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <Logo size="md" />
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>SQLite Engine Active</span>
          </div>

          <button
            onClick={onLaunchWorkspace}
            className="btn-modern-primary text-xs py-1.5 px-3.5 flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 border-indigo-600 text-white cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Team Workspace</span>
          </button>
        </div>
      </header>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. HERO SECTION & SAAS WORKSPACE CHOOSER                      */}
      {/* ───────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-12">
        {/* Title Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ENTERPRISE REGULATORY SUITE</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight font-outfit">
            Regulatory, R&amp;D &amp; Workspace Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Select an enterprise portal below to audit label packaging, engineer recipe formulations, or manage central database rules in the Team Workspace.
          </p>
        </div>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 3. TWO FOCUSED SAAS PRODUCT CARDS (LABELMATE & RECIPEMATE)     */}
        {/* ───────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* SAAS APP 1: LABELMATE COMPLIANCE ENGINE */}
          <div className="modern-card p-6 sm:p-8 bg-white border border-slate-200 flex flex-col justify-between space-y-6 shadow-xs hover:shadow-md transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="pill-badge pill-brand font-mono text-[10px]">
                  AUDIT ENGINE
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight font-outfit">
                  LabelMate
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Automated statutory packaging auditor with normalized attribute checks, Veg/Non-Veg geometry, LMPC compliance, and downloadable official PDF audit dossiers.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Master packaging &amp; label compliance checks</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Vision OCR label artwork scanner</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Official downloadable PDF audit dossier</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={onLaunchLabelMate}
                className="btn-modern-primary w-full py-3.5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Open LabelMate</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpenFeedback('labelmate')}
                className="btn-modern-secondary w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 text-blue-700 hover:text-blue-800 border-blue-200 hover:bg-blue-50 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                <span>Share Feedback</span>
              </button>
            </div>
          </div>

          {/* SAAS APP 2: RECIPEMATE R&D & FORMULATOR */}
          <div className="modern-card p-6 sm:p-8 bg-white border border-slate-200 flex flex-col justify-between space-y-6 shadow-xs hover:shadow-md transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                  <FlaskConical className="w-6 h-6" />
                </div>
                <span className="pill-badge pill-success font-mono text-[10px]">
                  R&amp;D FORMULATOR
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight font-outfit">
                  RecipeMate
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Interactive formulation formulator with 4-4-9 macro energy balancer, ICMR-NIN 2024 RDA % metrics, Food Additives MPL validator, and Cost vs Compliance simulator.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>ICMR-NIN 2024 Reference Diet RDA % calculator</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Additive INS/E-Number Maximum Permitted Level (MPL)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Cost vs Compliance composition optimizer</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={onLaunchRecipeMate}
                className="btn-modern-primary bg-emerald-600 hover:bg-emerald-700 border-emerald-600 w-full py-3.5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Launch RecipeMate Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpenFeedback('recipe_mate')}
                className="btn-modern-secondary w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 text-emerald-700 hover:text-emerald-800 border-emerald-200 hover:bg-emerald-50 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>Give RecipeMate Feedback</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Modern Responsive Footer */}
      <Footer
        onLaunchLabelMate={onLaunchLabelMate}
        onLaunchRecipeMate={onLaunchRecipeMate}
        onLaunchWorkspace={onLaunchWorkspace}
        onOpenFeedback={onOpenFeedback}
      />
    </div>
  );
};

