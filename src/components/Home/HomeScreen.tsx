import React from 'react';
import { Product, ComplianceReport } from '../../types/fssai';
import { ActiveTabType } from '../Header';
import {
  FileCheck,
  ShieldCheck,
  Printer,
  Sparkles,
  Search,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Layers,
  Award,
  Zap,
} from 'lucide-react';

interface HomeScreenProps {
  onNavigate: (tab: ActiveTabType) => void;
  currentProduct: Product;
  report: ComplianceReport;
  onSelectSampleProduct?: (prod: Product) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  currentProduct,
  report,
  onSelectSampleProduct,
}) => {
  return (
    <div className="space-y-12 animate-fade-in pb-12">
      {/* ================= HERO BANNER SECTION ================= */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/80 border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>FSSAI Food Regulatory Inspection & Label Platform 2026</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight font-outfit">
            Automated FSSAI Regulatory <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Compliance & Label Generation
            </span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Scan packaging soft copies with Vision AI, audit 18 deterministic FSSAI 2020 rules, generate smart verification QR codes, and export vector PDF packaging artwork.
          </p>

          {/* Call-To-Action Button Bar */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('scan')}
              className="flex items-center space-x-2.5 px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <FileCheck className="w-4 h-4" />
              <span>Scan Label Soft Copy</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={() => onNavigate('form')}
              className="flex items-center space-x-2.5 px-6 py-3.5 bg-slate-800/90 hover:bg-slate-700 text-white font-bold text-sm rounded-xl border border-slate-700 shadow-md transition-all transform hover:-translate-y-0.5"
            >
              <Printer className="w-4 h-4 text-cyan-400" />
              <span>New Formulation &amp; Label</span>
            </button>

            <button
              onClick={() => onNavigate('dashboard')}
              className="flex items-center space-x-2.5 px-5 py-3.5 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold text-sm rounded-xl border border-slate-800 transition-all"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Audit Dashboard</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= KEY PLATFORM METRICS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Rules Suite</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-white font-outfit">18 Rules</p>
          <p className="text-xs text-slate-400">FSSAI 2020 & Legal Metrology 2011</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Audit Speed</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Zap className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-white font-outfit">0.4s</p>
          <p className="text-xs text-slate-400">Instant Client-Side Verification</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">QR Code</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <QrCode className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-white font-outfit">FSSAI QR</p>
          <p className="text-xs text-slate-400">Smart License Verification Code</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-2 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Export</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-white font-outfit">Vector PDF</p>
          <p className="text-xs text-slate-400">Official Inspection PDF Reports</p>
        </div>
      </div>

      {/* ================= ACTIVE AUDIT SNAPSHOT CARD ================= */}
      {currentProduct && report && (
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Active Product Under Inspection</span>
              <h2 className="text-2xl font-black text-white font-outfit mt-1">
                {currentProduct.brandName} - {currentProduct.productName}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                FSSAI License: <span className="font-mono font-bold text-slate-200">{currentProduct.fssaiLicenseNo || 'Unassigned'}</span> | Category: {currentProduct.category}
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <span className="text-xs text-slate-400 font-semibold block">Compliance Score</span>
                <span
                  className={`text-3xl font-black font-outfit ${
                    report.overallScore >= 90
                      ? 'text-emerald-400'
                      : report.overallScore >= 70
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {report.overallScore}%
                </span>
              </div>

              <button
                onClick={() => onNavigate('dashboard')}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl border border-slate-700 transition-all"
              >
                View Full Audit
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Critical Violations</span>
              <p className="text-xl font-bold text-rose-400">{report.criticalCount}</p>
            </div>
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Major Violations</span>
              <p className="text-xl font-bold text-amber-400">{report.majorCount}</p>
            </div>
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Minor Observations</span>
              <p className="text-xl font-bold text-cyan-400">{report.minorCount}</p>
            </div>
          </div>
        </div>
      )}

      {/* ================= PLATFORM FEATURE MODULES ================= */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-white font-outfit">Platform Inspection Tools</h2>
            <p className="text-xs text-slate-400">Everything needed for FSSAI compliance auditing and label artwork creation.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tool 1 */}
          <div
            onClick={() => onNavigate('scan')}
            className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group space-y-4"
          >
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit group-hover:scale-110 transition-transform">
              <FileCheck className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white font-outfit group-hover:text-emerald-400 transition-colors">
                Scan Soft Copy Label
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Upload packaging artwork PNG, JPG, WEBP or PDF soft copy. Vision AI extracts formulation & nutrition details.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-emerald-400 pt-2">
              <span>Start Soft Copy Scan</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Tool 2 */}
          <div
            onClick={() => onNavigate('form')}
            className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-cyan-500/50 transition-all cursor-pointer group space-y-4"
          >
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 w-fit group-hover:scale-110 transition-transform">
              <Printer className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white font-outfit group-hover:text-cyan-400 transition-colors">
                New Formulation &amp; Label
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generate high-resolution printable packaging artwork with embedded FSSAI smart verification QR code.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-cyan-400 pt-2">
              <span>Open Formulation Entry</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Tool 3 */}
          <div
            onClick={() => onNavigate('dashboard')}
            className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-purple-500/50 transition-all cursor-pointer group space-y-4"
          >
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 w-fit group-hover:scale-110 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white font-outfit group-hover:text-purple-400 transition-colors">
                Statutory Compliance Audit
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Evaluate food product formulations across 30 statutory compliance modules and 1,965+ FSSAI rules.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-purple-400 pt-2">
              <span>Open Audit Dossier</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
