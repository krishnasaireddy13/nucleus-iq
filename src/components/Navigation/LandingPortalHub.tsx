import React from 'react';
import {
  ShieldCheck, FlaskConical, ArrowRight, CheckCircle2,
  Database, BookOpen, Sparkles, ChevronRight, Zap,
  BarChart3, Layers, Download
} from 'lucide-react';
import { Logo } from '../Logo';

interface LandingPortalHubProps {
  onLaunchLabelMate: () => void;
  onLaunchRecipeMate: () => void;
  onOpenRulesPage: () => void;
}

export const LandingPortalHub: React.FC<LandingPortalHubProps> = ({
  onLaunchLabelMate,
  onLaunchRecipeMate,
  onOpenRulesPage,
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
            onClick={onOpenRulesPage}
            className="btn-modern-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
          >
            <Database className="w-3.5 h-3.5 text-blue-600" />
            <span>Statutory Matrix</span>
          </button>
        </div>
      </header>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. HERO SECTION & SAAS WORKSPACE CHOOSER                      */}
      {/* ───────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-12">
        {/* Title Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>STATUTORY COMPLIANCE PLATFORM</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight font-outfit">
            Regulatory &amp; R&amp;D Workspace Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Select a specialized workspace below to begin label artwork compliance audits or recipe formulation engineering.
          </p>
        </div>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 3. TWO CLEAN SAAS PRODUCT CARDS                               */}
        {/* ───────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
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
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
                  LabelMate Compliance
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Automated statutory packaging auditor with 159 master normalized attributes, Veg/Non-Veg geometry, LMPC compliance, and downloadable official PDF audit dossiers.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>159 Master normalized attribute checks</span>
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

            <button
              onClick={onLaunchLabelMate}
              className="btn-modern-primary w-full py-3 text-xs font-bold flex items-center justify-center gap-2"
            >
              <span>Launch LabelMate Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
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
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
                  RecipeMate R&amp;D
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Interactive Bill-of-Materials (BOM) formulator with 4-4-9 macro energy balancer, ICMR-NIN 2024 RDA % metrics, Food Additives MPL validator, and Cost vs Compliance simulator.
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

            <button
              onClick={onLaunchRecipeMate}
              className="btn-modern-primary bg-emerald-600 hover:bg-emerald-700 border-emerald-600 w-full py-3 text-xs font-bold flex items-center justify-center gap-2"
            >
              <span>Launch RecipeMate Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 4. STATUTORY LAW MATRIX CONSOLE LAUNCH CARD                   */}
        {/* ───────────────────────────────────────────────────────────── */}
        <div className="modern-card p-6 sm:p-7 bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xs">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="pill-badge pill-neutral font-mono text-[10px]">
                SQL DATABASE REPOSITORY
              </span>
              <span className="pill-badge pill-success font-mono text-[10px]">
                2,846 RULES
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-600" />
              Statutory Law Matrix &amp; Schema Registry
            </h3>
            <p className="text-xs text-slate-600 max-w-xl">
              Inspect statutory database rules directly from SQLite tables with direct CSV, JSON, and multi-sheet XLSX exports.
            </p>
          </div>

          <div className="flex-shrink-0">
            <button
              onClick={onOpenRulesPage}
              className="btn-modern-secondary py-2.5 px-4 text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <span>Open Rule Matrix</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
