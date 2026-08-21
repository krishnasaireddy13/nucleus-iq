import React from 'react';
import {
  ShieldCheck,
  PlusCircle,
  ScanLine,
  FileCheck2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Flame,
  FileText,
  Clock,
  Layers,
  ChevronRight,
  BookOpen,
  Scale,
  Zap,
  Award,
  HeartPulse,
  Sliders,
  Check,
  Building
} from 'lucide-react';
import { FSSAILabelAuditPayload } from '../../types/fssaiAudit';
import { getSavedAuditRecords } from '../../lib/auditStorage';

interface LabelMateHomeViewProps {
  onStartNewAudit: () => void;
  onOpenScanner: () => void;
  onViewDossier: () => void;
  onViewHistory?: () => void;
  onLoadSavedRecord?: (record: any) => void;
  onLoadSample: (sampleType: 'compliant' | 'defective') => void;
}

export const LabelMateHomeView: React.FC<LabelMateHomeViewProps> = ({
  onStartNewAudit,
  onOpenScanner,
  onViewDossier,
  onViewHistory,
  onLoadSavedRecord,
  onLoadSample,
}) => {
  const savedRecords = getSavedAuditRecords();
  const compliantCount = savedRecords.filter(r => r.overallStatus === 'COMPLIANT' || r.overallStatus === 'PASS').length;
  const infractionsCount = savedRecords.filter(r => r.overallStatus !== 'COMPLIANT' && r.overallStatus !== 'PASS').length;

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl mx-auto pb-12">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. MODERN LIGHTWEIGHT HERO BANNER                             */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white p-7 sm:p-10 border border-blue-500/30 shadow-lg shadow-blue-500/10">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold backdrop-blur-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-200" />
            <span>FSSAI • Legal Metrology (LMPC) • BIS Compliance</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-outfit leading-tight text-white">
              Packaging &amp; Label Compliance
            </h1>
            <p className="text-xs sm:text-sm text-blue-50/90 leading-relaxed max-w-xl">
              Audit packaged food labels against statutory regulations. Check 159 normalized attributes, Veg/Non-Veg geometry, QUID weight declarations, and generate certified PDF dossiers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onStartNewAudit}
              className="px-5 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-md active:scale-95"
            >
              <PlusCircle className="w-4 h-4 text-blue-600" />
              <span>Start New Audit</span>
            </button>

            <button
              onClick={onOpenScanner}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white font-bold text-xs border border-white/30 flex items-center gap-2 transition cursor-pointer active:scale-95"
            >
              <ScanLine className="w-4 h-4 text-blue-200" />
              <span>Vision OCR Scanner</span>
            </button>
          </div>
        </div>

        {/* Decorative soft white/blue ambient spheres */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. REAL-TIME AUDIT SUMMARY METRICS                             */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 font-mono tracking-wider">
              Total Audited SKUs
            </span>
            <div className="text-2xl font-extrabold text-slate-900 font-outfit">
              {savedRecords.length} Products
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-emerald-600 font-mono tracking-wider">
              Compliant Verified
            </span>
            <div className="text-2xl font-extrabold text-slate-900 font-outfit">
              {compliantCount} Approved
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-rose-600 font-mono tracking-wider">
              Infractions Identified
            </span>
            <div className="text-2xl font-extrabold text-slate-900 font-outfit">
              {infractionsCount} Flagged
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. CORE WORKFLOW ENTRY CARDS                                   */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: New Form Audit */}
        <div
          onClick={onStartNewAudit}
          className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between space-y-5"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition shadow-2xs">
              <PlusCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base font-outfit">
                New Product Audit
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Step-by-step form editor covering 7 core compliance domains: Identity, Dimensions, Veg Logo, QUID %, NIP, and Traceability.
              </p>
            </div>
          </div>

          <div className="flex items-center text-xs font-bold text-blue-600 group-hover:translate-x-1 transition gap-1.5 pt-3 border-t border-slate-100">
            <span>Fill New Form</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>

        {/* Card 2: Vision OCR Scanner */}
        <div
          onClick={onOpenScanner}
          className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between space-y-5"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition shadow-2xs">
              <ScanLine className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base font-outfit">
                Vision Label OCR
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Upload front/back packaging artwork images for instant AI extraction, table parsing, and automatic rule audit.
              </p>
            </div>
          </div>

          <div className="flex items-center text-xs font-bold text-indigo-600 group-hover:translate-x-1 transition gap-1.5 pt-3 border-t border-slate-100">
            <span>Scan Packaging</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>

        {/* Card 3: Audit Dossier */}
        <div
          onClick={onViewDossier}
          className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between space-y-5"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition shadow-2xs">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base font-outfit">
                Audit Dossier &amp; PDF
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Inspect violations, statutory taxonomy mapping, risk heatmaps, and generate official downloadable PDF reports.
              </p>
            </div>
          </div>

          <div className="flex items-center text-xs font-bold text-emerald-600 group-hover:translate-x-1 transition gap-1.5 pt-3 border-t border-slate-100">
            <span>Open Audit Dossier</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. RECENT AUDITS HISTORY                                       */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 font-outfit">
              Recent Audits ({savedRecords.length})
            </h3>
          </div>
          {savedRecords.length > 0 && (
            <button
              onClick={onViewHistory || onViewDossier}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer flex items-center gap-1"
            >
              <span>View Audited History</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {savedRecords.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedRecords.slice(0, 3).map((rec) => (
              <div
                key={rec.id}
                onClick={() => {
                  if (onLoadSavedRecord) {
                    onLoadSavedRecord(rec);
                  } else {
                    onViewDossier();
                  }
                }}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-300 hover:shadow-xs transition cursor-pointer space-y-2 group"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900 truncate max-w-[160px] group-hover:text-blue-600 transition">
                    {rec.productName || 'Untitled Product'}
                  </span>
                  <span
                    className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                      rec.overallStatus === 'COMPLIANT' || rec.overallStatus === 'PASS'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {rec.overallStatus || 'AUDITED'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between">
                  <span>{rec.fcsCategoryCode || rec.category || 'General'}</span>
                  <span>{new Date(rec.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-slate-50/60 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs italic">
            No audits recorded yet. Click &quot;Start New Audit&quot; or &quot;Vision OCR Scanner&quot; above to begin your first compliance audit.
          </div>
        )}
      </div>
    </div>
  );
};
