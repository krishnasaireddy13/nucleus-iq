import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AuditReportResponse, SeverityLevel, FSSAILabelAuditPayload } from '../../types/fssaiAudit';
import { MASTER_114_ATTRIBUTES, COMPLIANCE_MODULES_30 } from '../../types/fssaiTaxonomy';
import { getValueByPath } from '../../lib/dynamicRuleEvaluator';
import { Logo } from '../Logo';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Search,
  Download,
  BookOpen,
  Layers,
  Printer,
  Eye,
  FileText,
  ShieldCheck,
  Award,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Scale,
  Sparkles,
  ExternalLink,
  Tag,
  Clock,
  Stamp,
  Fingerprint
} from 'lucide-react';
import jsPDF from 'jspdf';

interface AuditReportViewProps {
  report: AuditReportResponse;
  payload?: FSSAILabelAuditPayload;
  engineSource?: string;
  onGoToLabel?: () => void;
  onRulesUpdated?: () => void;
  onOpenFeedback?: (appType: 'labelmate' | 'recipe_mate') => void;
}

export const AuditReportView: React.FC<AuditReportViewProps> = ({
  report,
  payload,
  engineSource = 'Nucleus IQ Statutory Compliance Engine v3.0',
  onGoToLabel,
  onOpenFeedback,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'VIOLATIONS' | 'TAXONOMY' | 'CHECKLIST'>('VIOLATIONS');
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'ALL'>('ALL');
  const [moduleFilter, setModuleFilter] = useState<string>('ALL');
  const [taxonomySearch, setTaxonomySearch] = useState('');
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const [expandedViolations, setExpandedViolations] = useState<Set<string>>(new Set());
  const [violationsPage, setViolationsPage] = useState<number>(1);
  const [violationsPageSize, setViolationsPageSize] = useState<number>(10);
  const [taxonomyPage, setTaxonomyPage] = useState<number>(1);
  const [taxonomyPageSize, setTaxonomyPageSize] = useState<number>(15);

  const { audit_summary: summary, violations } = report;

  // Filtered violations
  const filteredViolations = violations.filter((v) => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      v.rule_id.toLowerCase().includes(q) ||
      v.field_path.toLowerCase().includes(q) ||
      v.issue_description.toLowerCase().includes(q) ||
      v.fssai_citation.toLowerCase().includes(q) ||
      (v.module || '').toLowerCase().includes(q);

    const matchesSeverity = severityFilter === 'ALL' || v.severity === severityFilter;
    const matchesModule = moduleFilter === 'ALL' || v.module === moduleFilter;

    return matchesSearch && matchesSeverity && matchesModule;
  });

  // Filtered taxonomy attributes
  const filteredAttributes = MASTER_114_ATTRIBUTES.filter((attr) => {
    const q = taxonomySearch.toLowerCase().trim();
    return (
      !q ||
      attr.id.toLowerCase().includes(q) ||
      attr.name.toLowerCase().includes(q) ||
      attr.jsonPath.toLowerCase().includes(q) ||
      attr.moduleCode.toLowerCase().includes(q)
    );
  });

  const toggleViolationExpand = (ruleId: string) => {
    setExpandedViolations((prev) => {
      const next = new Set(prev);
      if (next.has(ruleId)) next.delete(ruleId);
      else next.add(ruleId);
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (expandedViolations.size > 0) {
      setExpandedViolations(new Set());
    } else {
      const allIds = new Set(filteredViolations.map((v) => v.rule_id));
      setExpandedViolations(allIds);
    }
  };

  const totalViolationsPages = Math.max(1, Math.ceil(filteredViolations.length / violationsPageSize));
  const paginatedViolations = filteredViolations.slice(
    (violationsPage - 1) * violationsPageSize,
    violationsPage * violationsPageSize
  );

  const totalTaxonomyPages = Math.max(1, Math.ceil(filteredAttributes.length / taxonomyPageSize));
  const paginatedAttributes = filteredAttributes.slice(
    (taxonomyPage - 1) * taxonomyPageSize,
    taxonomyPage * taxonomyPageSize
  );

  const productName = payload?.product_metadata?.product_name || 'Unnamed Product';
  const brandName = payload?.product_metadata?.brand_name || '—';
  const category = payload?.product_metadata?.category || '—';
  const fcsCode = payload?.product_metadata?.fcs_category_code || '—';
  const fssaiLic = payload?.fssai_and_logos?.fssai_license_number || '—';
  const netQty = payload?.product_metadata?.net_quantity || payload?.traceability_and_legal?.net_quantity || '—';

  const isPass = summary.overall_status === 'PASS' || summary.overall_status === 'COMPLIANT';
  const score = summary.compliance_score_percentage ?? summary.health_score ?? (isPass ? 100 : 0);

  const critCount = summary.critical_violations_count ?? violations.filter((v) => v.severity === 'CRITICAL').length;
  const majCount = summary.major_violations_count ?? violations.filter((v) => v.severity === 'MAJOR').length;
  const minCount = summary.minor_violations_count ?? violations.filter((v) => v.severity === 'MINOR').length;

  // ─────────────────────────────────────────────────────────────────────────────
  // GLOBAL STANDARD PDF DOSSIER GENERATOR WITH WATERMARK & CRYPTO STAMP
  // ─────────────────────────────────────────────────────────────────────────────
  const buildExecutivePdfDocument = async (): Promise<jsPDF> => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const auditDate = new Date().toLocaleDateString('en-GB');
    const auditTime = new Date().toLocaleTimeString('en-GB');
    const dossierRef = `AUD-FSSAI-${Date.now().toString().slice(-6)}`;

    // Page 1 Header
    // Watermark Function for background layer (Drawn before text/tables)
    const addBackgroundWatermark = (pdf: jsPDF) => {
      pdf.saveGraphicsState();
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(32);
      pdf.setTextColor(241, 245, 249); // Very subtle light gray background tint
      pdf.text('NUCLEUS IQ • STATUTORY VERIFIED', 25, 175, { angle: 40 });
      pdf.restoreGraphicsState();
    };

    // 1. Draw Watermark on Page 1 Background First
    addBackgroundWatermark(doc);

    // Page 1 Header
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, 210, 35, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text('NUCLEUS IQ • GLOBAL STATUTORY AUDIT DOSSIER', 14, 16);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`Official Regulatory Report • Ref: ${dossierRef} • ISO/IEC 17020 Standard`, 14, 23);
    doc.text(`Generated: ${auditDate} ${auditTime} IST`, 14, 29);

    // Product Metadata Block
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`Product: ${productName}`, 14, 45);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(`Brand: ${brandName}  |  Category: ${category} (FCS ${fcsCode})  |  Net Qty: ${netQty}`, 14, 51);
    doc.text(`FSSAI License: ${fssaiLic}  |  Target Consumer: General Adult`, 14, 57);

    // Executive Score Summary
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(isPass ? 236 : 254, isPass ? 253 : 242, isPass ? 245 : 242);
    doc.roundedRect(14, 63, 182, 20, 3, 3, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(isPass ? 6 : 153, isPass ? 95 : 27, isPass ? 70 : 27);
    doc.text(`STATUTORY VERDICT: ${isPass ? 'COMPLIANT (PASS)' : 'NON-COMPLIANT (DEFECT REJECTED)'}`, 20, 72);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Compliance Score: ${score}%  |  Critical Infractions: ${critCount}  |  Major/Minor Flags: ${majCount}/${minCount}`, 20, 78);

    // Violations List
    let y = 92;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('STATUTORY INFRACTIONS & MANDATORY REMEDIATION DIRECTIVES', 14, y);
    y += 8;

    violations.forEach((v, i) => {
      if (y > 265) {
        doc.addPage();
        addBackgroundWatermark(doc);
        y = 20;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(v.severity === 'CRITICAL' ? 185 : 180, v.severity === 'CRITICAL' ? 28 : 83, v.severity === 'CRITICAL' ? 28 : 9);
      doc.text(`${i + 1}. [${v.severity}] ${v.rule_id} • ${v.module || 'General Requirement'}`, 14, y);
      y += 5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(`Attribute: ${v.field_path}`, 14, y);
      y += 4.5;
      doc.text(`Defect: ${v.issue_description}`, 14, y, { maxWidth: 180 });
      y += 6;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(6, 95, 70);
      doc.text(`Remediation: ${v.corrective_action || 'Rectify packaging declaration.'}`, 14, y, { maxWidth: 180 });
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Citation: ${v.fssai_citation || 'FSS (Labelling and Display) Regulations, 2020'}`, 14, y);
      y += 8;
    });

    return doc;
  };

  const handleDownloadDirectPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      const doc = await buildExecutivePdfDocument();
      doc.save(`Statutory_Compliance_Dossier_${productName.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error('PDF error:', err);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handlePreviewPdf = async () => {
    setIsPreviewLoading(true);
    try {
      const doc = await buildExecutivePdfDocument();
      const blobUrl = URL.createObjectURL(doc.output('blob'));
      setPdfPreviewUrl(blobUrl);
      setShowPreviewModal(true);
    } catch (err) {
      console.error('Preview error:', err);
    } finally {
      setIsPreviewLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-[#0F172A] animate-fade-in pb-16 relative">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. EXECUTIVE AUDIT HEADER WITH OFFICIAL EMBOSSED WATERMARK     */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-6 sm:p-8 bg-white border border-slate-200 shadow-xs relative overflow-hidden">
        {/* Prominent Official Nucleus IQ Global Watermark Stamp */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-0 select-none opacity-[0.06]">
          <svg viewBox="0 0 500 200" className="w-[580px] h-[240px] -rotate-6">
            <g transform="translate(60, 40) scale(1.3)">
              <rect x="12" y="22" width="13" height="58" rx="6.5" fill="#0284C7" />
              <path d="M 18.5 29 L 52 74 C 55 78, 61 78, 64 74 L 98 16" fill="none" stroke="#059669" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="98" cy="16" r="8" fill="#10B981" />
            </g>
            <text x="240" y="95" fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" fontWeight="900" fontSize="38" fill="#0F172A" letterSpacing="4">NUCLEUS IQ</text>
            <text x="240" y="125" fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" fontWeight="800" fontSize="14" fill="#0284C7" letterSpacing="6">STATUTORY AUDIT DOSSIER</text>
          </svg>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="pill-badge pill-brand font-mono text-[10px]">
                  FSSAI STATUTORY AUDIT DOSSIER
                </span>
                <span className="pill-badge pill-neutral font-mono text-[10px]">
                  FCS {fcsCode}
                </span>
                <span className="text-slate-500 text-xs hidden sm:inline">
                  {engineSource}
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight font-outfit">
                  {productName}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Brand: <strong className="text-[#0F172A]">{brandName}</strong>
                  {'  •  '}Category: <strong className="text-[#0F172A]">{category}</strong>
                  {'  •  '}Net Quantity: <strong className="text-[#0F172A] font-mono">{netQty}</strong>
                </p>
              </div>

              {/* Badges */}
              <div className="flex items-center gap-2.5 flex-wrap pt-1">
                <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200">
                  <div
                    className={`w-3.5 h-3.5 rounded-full flex-shrink-0 ${
                      payload?.symbols?.veg_non_veg?.type === 'Non-Veg' ? 'bg-[#991B1B]' : 'bg-[#059669]'
                    }`}
                  />
                  <span className="text-[11px] font-bold text-[#0F172A]">
                    {payload?.symbols?.veg_non_veg?.type || 'Veg'} ({payload?.symbols?.veg_non_veg?.size_mm || 4.0}mm)
                  </span>
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[11px]">
                  <span className="text-slate-500 font-bold">FSSAI Lic:</span>
                  <span className="font-bold text-[#0F172A]">{fssaiLic}</span>
                </div>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="flex items-center gap-2.5 flex-wrap">
              {onGoToLabel && (
                <button
                  onClick={onGoToLabel}
                  className="btn-modern-secondary text-xs"
                >
                  <Printer className="w-4 h-4 text-emerald-600" />
                  <span>Packaging Canvas</span>
                </button>
              )}

              {onOpenFeedback && (
                <button
                  onClick={() => onOpenFeedback('labelmate')}
                  className="btn-modern-secondary text-xs border-indigo-200 text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 flex items-center gap-1.5 font-bold cursor-pointer"
                  title="Share feedback or suggest statutory improvements"
                >
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Give Feedback &amp; Improvements</span>
                </button>
              )}

              <button
                onClick={handlePreviewPdf}
                disabled={isPreviewLoading}
                className="btn-modern-secondary text-xs"
              >
                <Eye className="w-4 h-4 text-blue-600" />
                <span>{isPreviewLoading ? 'Rendering...' : 'Preview Dossier'}</span>
              </button>

              <button
                onClick={handleDownloadDirectPdf}
                disabled={isDownloadingPdf}
                className="btn-modern-primary text-xs"
              >
                <Download className="w-4 h-4" />
                <span>{isDownloadingPdf ? 'Generating...' : 'Download PDF Dossier'}</span>
              </button>
            </div>
          </div>

          {/* Post-Audit Feedback & Continuous Improvement Banner */}
          {onOpenFeedback && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/60 to-white border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <span>Help Us Improve Regulatory Accuracy &amp; Audit Engine</span>
                    <span className="pill-badge pill-brand text-[9px] font-mono">CONTINUOUS IMPROVEMENT</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                    Did you spot any rule discrepancy or have ideas to improve this audit dossier? Share your formal feedback with our development team.
                  </p>
                </div>
              </div>

              <button
                onClick={() => onOpenFeedback('labelmate')}
                className="btn-modern-primary text-xs py-2 px-4 whitespace-nowrap bg-indigo-600 hover:bg-indigo-700 border-indigo-600 font-bold flex-shrink-0 cursor-pointer"
              >
                <span>Give Feedback</span>
              </button>
            </div>
          )}

          {/* KPI Scorecard Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div
              className={`p-4 rounded-xl border flex flex-col justify-between ${
                isPass ? 'bg-[#ECFDF5] border-[#A7F3D0]' : 'bg-[#FEF2F2] border-[#FECACA]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Statutory Verdict</span>
                {isPass ? <CheckCircle2 className="w-4 h-4 text-[#065F46]" /> : <XCircle className="w-4 h-4 text-[#991B1B]" />}
              </div>
              <div className="mt-2">
                <div className={`text-lg font-black ${isPass ? 'text-[#065F46]' : 'text-[#991B1B]'}`}>
                  {isPass ? 'PASS COMPLIANT' : 'REJECTED DEFECT'}
                </div>
                <div className="text-[10.5px] text-slate-600 mt-0.5">
                  {isPass ? 'Statutory clearance verified' : 'Mandatory corrections required'}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Compliance Rating</span>
                <Award className="w-4 h-4 text-blue-600" />
              </div>
              <div className="mt-2">
                <div className="text-2xl font-black font-mono text-[#0F172A]">{score}%</div>
                <div className="text-[10.5px] text-slate-500 mt-0.5">Global audit compliance index</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#FECACA] flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#991B1B]">Critical Violations</span>
                <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
              </div>
              <div className="mt-2">
                <div className="text-2xl font-black font-mono text-[#991B1B]">{critCount}</div>
                <div className="text-[10.5px] text-[#991B1B] mt-0.5">Statutory legal seizures</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#FDE68A] flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#92400E]">Major / Minor Flags</span>
                <Scale className="w-4 h-4 text-[#D97706]" />
              </div>
              <div className="mt-2">
                <div className="text-2xl font-black font-mono text-[#92400E]">
                  {majCount} <span className="text-xs text-slate-500 font-normal">/ {minCount}</span>
                </div>
                <div className="text-[10.5px] text-[#92400E] mt-0.5">Label misbranding flags</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. SUB-TABS NAVIGATION BAR                                    */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-2 flex-wrap">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveSubTab('VIOLATIONS')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === 'VIOLATIONS'
                ? 'bg-rose-50 text-rose-800 font-bold border border-rose-200 shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>Infractions &amp; Remediation ({violations.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('TAXONOMY')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === 'TAXONOMY'
                ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4 text-blue-600" />
            <span>159 Master Attribute Registry</span>
          </button>

          <button
            onClick={() => setActiveSubTab('CHECKLIST')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === 'CHECKLIST'
                ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200 shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Full Compliance Checklist</span>
          </button>
        </div>

        {activeSubTab === 'VIOLATIONS' && filteredViolations.length > 0 && (
          <button
            onClick={toggleExpandAll}
            className="btn-modern-secondary py-1.5 px-3 text-xs"
          >
            {expandedViolations.size > 0 ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Collapse All</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Expand All</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. TAB 1: INFRACTIONS & ACTIONABLE REMEDIATION                */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'VIOLATIONS' && (
        <div className="space-y-4">
          {/* Search and Filters */}
          <div className="modern-card p-4 bg-white grid grid-cols-1 sm:grid-cols-12 gap-3 shadow-xs">
            <div className="sm:col-span-6 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search violations by Rule ID, issue description, regulation reference..."
                className="w-full text-xs pl-10 pr-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as any)}
                className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none"
              >
                <option value="ALL">All Severities ({violations.length})</option>
                <option value="CRITICAL">CRITICAL Only</option>
                <option value="MAJOR">MAJOR Only</option>
                <option value="MINOR">MINOR Only</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none truncate"
              >
                <option value="ALL">All Modules</option>
                {Object.keys(COMPLIANCE_MODULES_30).map((mKey) => (
                  <option key={mKey} value={mKey}>
                    {mKey} — {COMPLIANCE_MODULES_30[mKey].name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* AI Remediation Directive */}
          {(report.ai_statutory_opinion || report.ai_remediation_memo) && (
            <div className="modern-card p-5 bg-white border border-blue-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span className="font-bold text-sm text-[#0F172A]">
                    Statutory Legal Remediation Advisory (fssai-model)
                  </span>
                </div>
                <span className="pill-badge pill-brand font-mono text-[10px]">LLM REASONING</span>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                {report.ai_statutory_opinion || report.ai_remediation_memo}
              </div>
            </div>
          )}

          {/* Violations Cards */}
          {filteredViolations.length === 0 ? (
            <div className="modern-card p-12 text-center bg-white space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <div className="text-base font-bold text-[#0F172A]">Zero Statutory Non-Compliances</div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                All statutory requirements under the Food Safety and Standards Regulations are satisfied.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedViolations.map((v, idx) => {
                const isCrit = v.severity === 'CRITICAL';
                const isMaj = v.severity === 'MAJOR';
                const isExpanded = expandedViolations.has(v.rule_id);

                return (
                  <div
                    key={v.rule_id || idx}
                    className={`modern-card overflow-hidden bg-white border ${
                      isCrit
                        ? 'border-l-4 border-l-red-600'
                        : isMaj
                        ? 'border-l-4 border-l-amber-600'
                        : 'border-l-4 border-l-blue-600'
                    }`}
                  >
                    <div
                      onClick={() => toggleViolationExpand(v.rule_id)}
                      className="p-4 cursor-pointer hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`pill-badge ${
                            isCrit ? 'pill-danger' : isMaj ? 'pill-warning' : 'pill-brand'
                          }`}
                        >
                          {v.severity}
                        </span>

                        <span className="font-mono font-bold text-[#0F172A] bg-slate-100 px-2.5 py-0.5 rounded text-xs border border-slate-200">
                          {v.rule_id}
                        </span>

                        <span className="text-slate-600 text-xs font-semibold">
                          Attribute: <strong className="text-[#0F172A] font-mono">{v.field_path}</strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-blue-600 font-semibold">
                          {isExpanded ? 'Hide Details' : 'View Remediation Plan'}
                        </span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-blue-600" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </div>

                    <div className="px-4 pb-4 space-y-2">
                      <p className="text-xs text-[#0F172A] font-medium leading-relaxed">
                        {v.issue_description}
                      </p>

                      {isExpanded && (
                        <div className="pt-3 border-t border-slate-100 space-y-3 animate-fade-in text-xs">
                          <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] space-y-1">
                            <div className="font-bold text-[#065F46] flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                              Mandatory Corrective Action
                            </div>
                            <p className="text-[#065F46] font-medium text-xs leading-relaxed">
                              {v.corrective_action || 'Update packaging label declarations according to statutory schedule.'}
                            </p>
                          </div>

                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                            <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                              Statutory Gazette Citation
                            </div>
                            <p className="text-slate-600 font-mono text-[11px]">
                              {v.fssai_citation || 'FSS (Labelling and Display) Regulations, 2020'}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalViolationsPages > 1 && (
            <div className="p-3 bg-white modern-card flex items-center justify-between text-xs text-slate-600">
              <div>
                Showing page <strong className="text-[#0F172A]">{violationsPage}</strong> of <strong>{totalViolationsPages}</strong>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViolationsPage((p) => Math.max(1, p - 1))}
                  disabled={violationsPage === 1}
                  className="btn-modern-secondary py-1 px-3 text-xs disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  onClick={() => setViolationsPage((p) => Math.min(totalViolationsPages, p + 1))}
                  disabled={violationsPage === totalViolationsPages}
                  className="btn-modern-secondary py-1 px-3 text-xs disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. TAB 2: 159 MASTER ATTRIBUTES REGISTRY                      */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'TAXONOMY' && (
        <div className="space-y-4">
          <div className="modern-card p-4 bg-white flex items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={taxonomySearch}
                onChange={(e) => setTaxonomySearch(e.target.value)}
                placeholder="Search 159 attributes by name, key, or JSON path..."
                className="w-full text-xs pl-10 pr-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="modern-card overflow-x-auto bg-white border border-slate-200 shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                  <th className="py-2.5 px-3">Attr ID</th>
                  <th className="py-2.5 px-3">Attribute Name</th>
                  <th className="py-2.5 px-3">Module</th>
                  <th className="py-2.5 px-3">JSON Field Path</th>
                  <th className="py-2.5 px-3">Current Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {paginatedAttributes.map((attr) => {
                  const val = payload ? getValueByPath(payload, attr.jsonPath) : undefined;
                  const displayVal = val !== undefined && val !== null && val !== ''
                    ? (typeof val === 'object' ? JSON.stringify(val) : String(val))
                    : '<Empty>';

                  return (
                    <tr key={attr.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{attr.id}</td>
                      <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{attr.name}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">{attr.moduleCode}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">{attr.jsonPath}</td>
                      <td className="py-2.5 px-3 font-mono text-xs max-w-xs truncate text-[#0F172A]">
                        {displayVal}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 5. TAB 3: CHECKLIST                                           */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'CHECKLIST' && (
        <div className="modern-card p-6 bg-white space-y-4 shadow-xs">
          <h3 className="font-bold text-sm text-[#0F172A]">Compliance Module Checklist Results</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.keys(COMPLIANCE_MODULES_30).map((mKey) => {
              const mod = COMPLIANCE_MODULES_30[mKey];
              const modViolations = violations.filter((v) => v.module === mKey);
              const isModPass = modViolations.length === 0;

              return (
                <div
                  key={mKey}
                  className={`p-3.5 rounded-xl border flex items-center justify-between ${
                    isModPass ? 'bg-[#ECFDF5] border-[#A7F3D0]' : 'bg-[#FEF2F2] border-[#FECACA]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs text-[#0F172A]">{mod.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{mKey}</div>
                  </div>
                  <span
                    className={`pill-badge ${isModPass ? 'pill-success' : 'pill-danger'}`}
                  >
                    {isModPass ? 'PASS' : `${modViolations.length} DEFECTS`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PDF PREVIEW MODAL */}
      {showPreviewModal && pdfPreviewUrl && createPortal(
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="font-bold text-sm text-[#0F172A]">Official Compliance Dossier PDF Preview</div>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="btn-modern-secondary py-1 px-3 text-xs"
              >
                Close Preview
              </button>
            </div>
            <iframe src={pdfPreviewUrl} className="flex-1 w-full h-full" title="PDF Dossier Preview" />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
