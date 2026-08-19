import React from 'react';
import {
  ShieldCheck, Sparkles, Award, Users, CheckCircle2,
  Lock, ArrowRight, Building, Globe, Zap, Cpu, FileCheck2
} from 'lucide-react';
import { LogoSymbol } from '../LogoSymbol';
import { Logo } from '../Logo';

interface AboutPageProps {
  onStartAudit?: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onStartAudit }) => {
  return (
    <div className="space-y-12 py-4 animate-fade-in">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. HERO BANNER                                                */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden rounded-3xl p-8 sm:p-12 md:p-14 border border-white/[0.08] shadow-2xl text-center space-y-6"
        style={{
          background: 'linear-gradient(135deg, rgba(8,12,28,0.98) 0%, rgba(16,10,38,0.98) 50%, rgba(6,14,26,0.98) 100%)',
        }}
      >
        {/* Ambient Gradient Orbs */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[550px] h-[550px] rounded-full bg-emerald-500/10 blur-[130px] pointer-events-none animate-pulse-slow" />

        <div className="relative z-10 max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black bg-white/[0.04] text-emerald-400 border border-emerald-500/30 shadow-glow-emerald">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="tracking-wide uppercase font-mono">ABOUT NUCLEUS IQ COMPLIANCE</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
            Pioneering Automated{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
              Regulatory Intelligence
            </span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            LabelMate by Nucleus IQ is an enterprise food regulatory audit platform built to automate compliance verification for food manufacturers, regulatory consultants, and quality assurance teams across India.
          </p>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. MISSION & CORE PILLARS                                     */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: 'Deterministic Engine',
            desc: 'Zero hallucination regulatory checking powered by exact statutory rule matching against FSSAI 2020 specifications.',
            icon: <Cpu className="w-6 h-6 text-emerald-400" />,
            border: 'border-emerald-500/20 hover:border-emerald-500/40',
            glow: 'bg-emerald-500/10',
          },
          {
            title: 'Patient & Allergen Safety',
            desc: 'Automated detection of 8 major food allergens, strict bolding enforcement, and ICMR adult daily nutritional math.',
            icon: <ShieldCheck className="w-6 h-6 text-violet-400" />,
            border: 'border-violet-500/20 hover:border-violet-500/40',
            glow: 'bg-violet-500/10',
          },
          {
            title: 'Legal Metrology Math',
            desc: 'Physical font height verification (mm) calculated against Principal Display Panel (PDP) surface area boundaries.',
            icon: <FileCheck2 className="w-6 h-6 text-cyan-400" />,
            border: 'border-cyan-500/20 hover:border-cyan-500/40',
            glow: 'bg-cyan-500/10',
          },
        ].map((pillar, idx) => (
          <div
            key={idx}
            className={`p-7 rounded-3xl bg-slate-900/60 backdrop-blur-xl border ${pillar.border} space-y-4 transition-all duration-300 hover:-translate-y-1`}
          >
            <div className={`p-3.5 rounded-2xl w-fit border border-white/[0.08] ${pillar.glow}`}>
              {pillar.icon}
            </div>
            <h3 className="text-xl font-bold text-white">{pillar.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{pillar.desc}</p>
          </div>
        ))}
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. PLATFORM ARCHITECTURE & STANDARDS                          */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className="p-8 sm:p-10 rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/[0.08] space-y-8">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest">
            REGULATORY STANDARDS
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Built for FSSAI Labelling &amp; Display Regulations 2020
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Our statutory engine incorporates full legal requirements established under Food Safety and Standards Authority of India (FSSAI) guidelines.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            'FSSAI Reg. 2.2.1 PDP Display',
            'Legal Metrology Package Rules',
            'ICMR-NIN 2000 kcal RDA Table',
            'FoSCoS License Verification QR',
            '8 Major Allergen Declarations',
            'Veg / Non-Veg / +F Symbols',
            'Prohibited Health Claim Engine',
            'Print-Ready Label Generator',
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2.5 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.05] text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="font-semibold text-slate-200">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. CALL TO ACTION BANNER                                       */}
      {/* ───────────────────────────────────────────────────────────── */}
      {onStartAudit && (
        <section
          className="relative overflow-hidden p-8 sm:p-10 rounded-3xl border border-emerald-500/30 text-center space-y-5"
          style={{
            background: 'linear-gradient(135deg, rgba(5,150,105,0.15) 0%, rgba(15,23,42,0.95) 50%, rgba(139,92,246,0.15) 100%)',
          }}
        >
          <div className="max-w-xl mx-auto space-y-3">
            <h2 className="text-3xl font-black text-white tracking-tight">
              Start Auditing Pre-Packaged Food Labels
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Verify compliance scores, check allergen bolding, and render print-ready packaging labels.
            </p>
          </div>
          <div className="flex justify-center pt-2">
            <button
              onClick={onStartAudit}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-sm text-slate-950 bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 transition-all shadow-glow-emerald cursor-pointer"
            >
              <span>Launch Product Audit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
