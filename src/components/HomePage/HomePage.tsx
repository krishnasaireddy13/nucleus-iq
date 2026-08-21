import React from 'react';
import {
  Sparkles, ArrowRight, PlusCircle, BookOpen, ScanLine,
  Layers, ShieldCheck, Zap, ChevronRight, Activity, Check,
  Printer, Scale, FileText, CheckCircle2, Lock, Cpu, Play,
  FlaskConical, Compass, Eye, ShieldAlert, Award, FileCode2,
  TrendingUp, BarChart3, Database
} from 'lucide-react';
import { FSSAILabelAuditPayload } from '../../types/fssaiAudit';
import { COMPLIANT_MILK_POWDER_PAYLOAD, ALMOND_FLAVOURED_MILK_PAYLOAD } from '../../lib/samplePayloads';
import { getStoredDynamicRules } from '../../lib/ruleStorage';
import { getStoredModules, getStoredAttributes } from '../../lib/taxonomyStorage';
import { Footer } from '../Footer';

interface HomePageProps {
  onStartNewAudit: () => void;
  onOpenRulesManager: () => void;
  onOpenScanner: () => void;
  onOpenDashboard: () => void;
  onQuickLoadSample: (payload: FSSAILabelAuditPayload) => void;
  onOpenFeedback?: (appType: 'labelmate' | 'recipe_mate') => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onStartNewAudit,
  onOpenRulesManager,
  onOpenScanner,
  onOpenDashboard,
  onQuickLoadSample,
  onOpenFeedback,
}) => {
  const activeRules = getStoredDynamicRules();
  const totalRulesCount = activeRules.length;
  const storedModules = getStoredModules();
  const totalModulesCount = Object.keys(storedModules).length;
  const storedAttributes = getStoredAttributes();
  const totalAttributesCount = storedAttributes.length;

  return (
    <div className="space-y-10 sm:space-y-14 py-4 sm:py-8 animate-fade-in max-w-7xl mx-auto pb-16">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. HERO SECTION: NEXT-GEN REGULATORY COPILOT                  */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden rounded-3xl p-8 sm:p-14 border border-white/[0.1] shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, rgba(3,7,18,0.98) 0%, rgba(11,17,32,0.95) 50%, rgba(6,18,36,0.98) 100%)',
        }}
      >
        {/* Radiant Ambient Mesh Glows */}
        <div className="absolute -top-40 -left-40 w-[550px] h-[550px] rounded-full bg-emerald-500/10 blur-[150px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-[550px] h-[550px] rounded-full bg-cyan-500/10 blur-[150px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-violet-500/08 blur-[160px] pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-7">
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono font-bold bg-gradient-to-r from-emerald-500/15 via-cyan-500/15 to-violet-500/15 text-emerald-300 border border-emerald-500/30 backdrop-blur-xl shadow-glow-emerald">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>NUCLEUS IQ • ALL-INDIA MULTI-REGULATORY AUDIT COPILOT</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.06] font-outfit">
            The Autonomous{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
              Food Regulatory &amp; R&amp;D
            </span>{' '}
            Operating System
          </h1>

          {/* Subtitle */}
          <p className="text-slate-300 text-sm sm:text-base lg:text-lg leading-relaxed max-w-3xl mx-auto">
            Zero-defect compliance, recipe micro-energy balances, and packaging verification across <strong className="text-emerald-400 font-bold">10 Indian Statutory Authorities</strong> (FSSAI, LMPC, BIS, AGMARK, AYUSH) powered by 2,846 verified rules and specialized fine-tuned LLMs.
          </p>

          {/* Primary Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <button
              onClick={onStartNewAudit}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl font-black text-sm text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:scale-[1.02] active:scale-95 shadow-glow-emerald transition-all cursor-pointer min-h-[52px]"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Launch Product Audit</span>
              <ArrowRight className="w-4 h-4 ml-0.5" />
            </button>

            <a
              href="#/formulation"
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl text-sm font-bold text-slate-200 bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] hover:border-teal-400/40 transition-all cursor-pointer min-h-[52px]"
            >
              <FlaskConical className="w-4 h-4 text-teal-400" />
              <span>AI Recipe &amp; Additive R&amp;D</span>
            </a>

            <button
              onClick={onOpenScanner}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl text-sm font-bold text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-amber-400/40 transition-all cursor-pointer min-h-[52px]"
            >
              <ScanLine className="w-4 h-4 text-amber-400" />
              <span>Vision OCR Scanner</span>
            </button>
          </div>

          {/* Live System Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/[0.08] text-center">
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">2,846</div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Statutory Rules</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-cyan-400 font-mono">159</div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Master Attributes</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-violet-400 font-mono">10</div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Apex Authorities</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/5">
              <div className="text-xl sm:text-2xl font-black text-teal-400 font-mono">100%</div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Offline Capable</div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. THREE OPERATIONAL SUITES GRID                              */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest font-mono">
              <Compass className="w-3.5 h-3.5" />
              <span>Core Modules</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-outfit mt-1">
              Industrial Food Regulatory Ecosystem
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-sm sm:text-right">
            Comprehensive tooling designed for D2C brands, QSR chains, food scientists, and regulatory QA teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Artwork & Label Compliance */}
          <div
            onClick={onStartNewAudit}
            className="glass-card p-6 rounded-3xl space-y-4 cursor-pointer relative overflow-hidden group border border-white/[0.08] hover:border-emerald-500/40"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">Engine 01</span>
              <h3 className="text-lg font-bold text-white font-outfit group-hover:text-emerald-300 transition-colors">
                159-Attribute Label &amp; Artwork Audit
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Deterministic compliance verification for mandatory panels, LMPC metric units, FSSAI logos, allergen bolding, and disclaimer geometry.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-bold text-emerald-400 gap-1 group-hover:translate-x-1 transition-transform">
              <span>Launch Label Auditor</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Card 2: AI Recipe & HFSS Formulator */}
          <a
            href="#/formulation"
            className="glass-card p-6 rounded-3xl space-y-4 cursor-pointer relative overflow-hidden group border border-white/[0.08] hover:border-cyan-500/40 block"
          >
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase">Engine 02</span>
              <h3 className="text-lg font-bold text-white font-outfit group-hover:text-cyan-300 transition-colors">
                AI Recipe Formulator &amp; HFSS Radar
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                4-4-9 macro energy balancer, ICMR-NIN RDA % metrics, FOPL Red Warning threshold predictor, and automated recipe reformulation AI.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-bold text-cyan-400 gap-1 group-hover:translate-x-1 transition-transform">
              <span>Open Recipe Workbench</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </a>

          {/* Card 3: Additive & Cost Optimizer */}
          <div
            onClick={onOpenRulesManager}
            className="glass-card p-6 rounded-3xl space-y-4 cursor-pointer relative overflow-hidden group border border-white/[0.08] hover:border-violet-500/40"
          >
            <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold text-violet-400 uppercase">Engine 03</span>
              <h3 className="text-lg font-bold text-white font-outfit group-hover:text-violet-300 transition-colors">
                INS Additive &amp; Law Catalog
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                FSSAI Appendix A &amp; CODEX GSFA Maximum Permitted Levels (MPL), INS dosage verification, and statutory commodity compositional standards.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-bold text-violet-400 gap-1 group-hover:translate-x-1 transition-transform">
              <span>Explore Law Matrix</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. ONE-CLICK PRODUCTION PRESETS                               */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/[0.08] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div>
            <h3 className="text-lg font-black text-white font-outfit flex items-center gap-2">
              <Play className="w-5 h-5 text-emerald-400" />
              Pre-Loaded Industry Benchmark Samples
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Instantly test statutory evaluation pipelines against real-world compliant and non-compliant packaging payloads.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Sample 1 */}
          <div
            onClick={() => onQuickLoadSample(COMPLIANT_MILK_POWDER_PAYLOAD)}
            className="p-5 rounded-2xl bg-slate-900/80 border border-emerald-500/25 hover:border-emerald-500/50 cursor-pointer transition-all space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <span className="saas-badge bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                100% COMPLIANT BENCHMARK
              </span>
              <span className="text-xs text-slate-400 font-mono">Dairy FCS 01.5.1</span>
            </div>
            <div>
              <h4 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                Amrit Whole Milk Powder 500g (Pouch)
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Fully compliant with FSSAI (Packaging &amp; Labelling) 2020, LMPC Declaration Rules, Veg emblem geometric scaling, and FoSCoS registration.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 pt-1">
              <span>Load into Audit Dossier</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Sample 2 */}
          <div
            onClick={() => onQuickLoadSample(ALMOND_FLAVOURED_MILK_PAYLOAD)}
            className="p-5 rounded-2xl bg-slate-900/80 border border-amber-500/25 hover:border-amber-500/50 cursor-pointer transition-all space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <span className="saas-badge bg-amber-500/20 text-amber-300 border border-amber-500/30">
                LIVE AUDIT TEST SAMPLE
              </span>
              <span className="text-xs text-slate-400 font-mono">Beverage FCS 01.1.2</span>
            </div>
            <div>
              <h4 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                NutriShake Almond Flavoured Milk 200ml (Tetra)
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Contains multiple real-world non-compliances (missing allergen declaration in bold, unapproved immunity claim, missing font height).
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 pt-1">
              <span>Load into Audit Dossier</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </section>

      {/* Embedded Modern Responsive Footer */}
      <Footer
        onLaunchLabelMate={onStartNewAudit}
        onLaunchRecipeMate={() => { window.location.hash = '/formulation'; }}
        onLaunchWorkspace={onOpenRulesManager}
        onOpenFeedback={onOpenFeedback}
      />
    </div>
  );
};
