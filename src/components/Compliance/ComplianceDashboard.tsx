import { NucleusLoader, NucleusButtonSpinner } from '../LogoSymbol';
import React, { useState } from 'react';
import { ComplianceReport, ComplianceIssue, Product } from '../../types/fssai';
import { getAIExplanation } from '../../lib/aiExplainer';
import { generateLabelPDF } from '../../lib/pdfGenerator';
import {
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Info,
  Sparkles,
  CheckCircle,
  BookOpen,
  Wrench,
  ChevronRight,
  RefreshCw,
  Award,
  ArrowRight,
  ExternalLink,
  Download,
  FileCheck,
} from 'lucide-react';

interface ComplianceDashboardProps {
  product: Product;
  report: ComplianceReport;
  onFixIssueClick: (issue: ComplianceIssue) => void;
  onGoToLabelPreview: () => void;
  onRevalidate: () => void;
}

export const ComplianceDashboard: React.FC<ComplianceDashboardProps> = ({
  product,
  report,
  onFixIssueClick,
  onGoToLabelPreview,
  onRevalidate,
}) => {
  const [selectedIssueForAI, setSelectedIssueForAI] = useState<ComplianceIssue | null>(null);
  const [aiExplanation, setAiExplanation] = useState<{ plainEnglishExplanation: string; actionableCorrection: string } | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [downloadingMasterPDF, setDownloadingMasterPDF] = useState(false);

  const handleExportMasterAuditPDF = async () => {
    setDownloadingMasterPDF(true);
    try {
      await generateLabelPDF('dashboard-master-audit-pdf-area', {
        filename: `FSSAI_Full_Audit_Report_${product.productName.replace(/\s+/g, '_')}_${Date.now()}.pdf`,
        orientation: 'portrait',
        format: 'a4',
      });
    } catch (err) {
      console.error('PDF Export error:', err);
      alert('Failed to generate master audit report PDF.');
    } finally {
      setDownloadingMasterPDF(false);
    }
  };

  const handleAskAI = async (issue: ComplianceIssue) => {
    setSelectedIssueForAI(issue);
    setLoadingAI(true);
    setAiExplanation(null);
    try {
      const res = await getAIExplanation(issue);
      setAiExplanation(res);
    } catch (err) {
      console.error('Failed to get AI explanation', err);
    } finally {
      setLoadingAI(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score === 100) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10 shadow-glow-emerald';
    if (score >= 70) return 'text-amber-400 border-amber-500/40 bg-amber-500/10 shadow-glow-amber';
    return 'text-rose-400 border-rose-500/40 bg-rose-500/10 shadow-glow-red';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Overview Score Header Panel */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          
          {/* Score Gauge & Status */}
          <div className="flex items-center space-x-6">
            <div className={`relative w-28 h-28 rounded-full border-4 flex items-center justify-center ${getScoreColor(report.overallScore)}`}>
              <div className="text-center">
                <span className="text-3xl font-extrabold font-outfit block">{report.overallScore}</span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Score</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h2 className="text-2xl font-bold text-white font-outfit">{product.productName || 'Untitled Product'}</h2>
                {report.isCompliant && (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>FSSAI Compliant</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                License: <span className="font-mono text-slate-300">{product.fssaiLicenseNo || 'Not Specified'}</span> • Brand:{' '}
                <span className="text-slate-300">{product.brandName}</span>
              </p>
              <div className="pt-2 flex items-center space-x-2">
                <button
                  onClick={onRevalidate}
                  className="flex items-center space-x-1 text-xs text-slate-400 hover:text-emerald-400 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Live Re-validate</span>
                </button>
              </div>
            </div>
          </div>

          {/* Issue Counts & Label Button */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
            {/* Pill Badges */}
            <div className="flex items-center space-x-3 bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
              <div className="text-center px-3 border-r border-slate-800">
                <span className="text-base font-bold text-rose-400 block">{report.criticalCount}</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Critical</span>
              </div>
              <div className="text-center px-3 border-r border-slate-800">
                <span className="text-base font-bold text-amber-400 block">{report.majorCount}</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Major</span>
              </div>
              <div className="text-center px-3">
                <span className="text-base font-bold text-slate-300 block">{report.minorCount}</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Minor</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleExportMasterAuditPDF}
                disabled={downloadingMasterPDF}
                className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs border border-amber-500/30 transition-all shadow-glow-amber"
              >
                {downloadingMasterPDF ? (
                  <span>Generating Audit PDF...</span>
                ) : (
                  <>
                    <Download className="w-4 h-4 text-amber-400" />
                    <span>Export Audit Report PDF</span>
                  </>
                )}
              </button>

              <button
                onClick={onGoToLabelPreview}
                disabled={!report.isCompliant}
                className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-bold text-xs shadow-lg transition-all ${
                  report.isCompliant
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-glow-emerald cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>{report.isCompliant ? 'Generate Print Label PDF' : 'Unlock Label (Score 100% Req)'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Compliance Issues List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white font-outfit flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>FSSAI Regulatory Audit Findings ({report.issues.length})</span>
          </h3>
          {report.isCompliant && (
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle className="w-4 h-4" />
              <span>All 8 Regulatory Checks Passed!</span>
            </div>
          )}
        </div>

        {report.issues.length === 0 ? (
          <div className="p-8 rounded-3xl glass-panel border border-emerald-500/30 text-center space-y-3 bg-emerald-500/5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-glow-emerald">
              <Award className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-white font-outfit">100% FSSAI Regulatory Compliance Achieved!</h4>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              Your formulation, license format, mandatory allergen disclaimers, and nutrition panel strictly satisfy all FSSAI 2020 labelling clauses.
            </p>
            <button
              onClick={onGoToLabelPreview}
              className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-glow-emerald"
            >
              <span>View & Export High-Res Print PDF</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {report.issues.map((issue, index) => {
              const isCritical = issue.severity === 'CRITICAL';
              const isMajor = issue.severity === 'MAJOR';

              return (
                <div
                  key={index}
                  className={`p-5 rounded-2xl border transition-all ${
                    isCritical
                      ? 'bg-rose-950/20 border-rose-500/30 hover:border-rose-500/50'
                      : isMajor
                      ? 'bg-amber-950/20 border-amber-500/30 hover:border-amber-500/50'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3 flex-wrap gap-y-1">
                        {/* Severity Badge */}
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider flex items-center space-x-1 ${
                            isCritical
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : isMajor
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {isCritical ? (
                            <AlertOctagon className="w-3 h-3 text-rose-400" />
                          ) : (
                            <AlertTriangle className="w-3 h-3 text-amber-400" />
                          )}
                          <span>{issue.severity}</span>
                        </span>

                        {/* Rule Code */}
                        <span className="font-mono text-xs font-bold text-emerald-400">{issue.ruleCode}</span>

                        {/* Category */}
                        <span className="text-xs text-slate-400">• {issue.category}</span>
                      </div>

                      <h4 className="text-sm font-bold text-white">{issue.ruleTitle || issue.ruleCode}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">{issue.issueMessage}</p>

                      {/* Citation Reference */}
                      <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800/80 w-fit">
                        <BookOpen className="w-3 h-3 text-emerald-400" />
                        <span className="font-medium">{issue.clauseReference}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2 md:flex-col md:space-x-0 md:space-y-2 flex-shrink-0">
                      <button
                        onClick={() => handleAskAI(issue)}
                        className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-all w-full justify-center"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>Ask AI Explainer</span>
                      </button>

                      <button
                        onClick={() => onFixIssueClick(issue)}
                        className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-all w-full justify-center"
                      >
                        <Wrench className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Fix Field</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* AI Explanation Drawer / Modal */}
      {selectedIssueForAI && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden space-y-0">
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-outfit">Gemini 1.5 Flash Regulatory AI</h3>
                  <p className="text-xs text-amber-300 font-mono">{selectedIssueForAI.ruleCode}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedIssueForAI(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              {loadingAI ? (
                <NucleusLoader label="Consulting Gemini AI Regulatory Engine..." subtext="Synthesizing plain English breakdown and statutory remediation plan." size="lg" />
              ) : aiExplanation ? (
                <>
                  {/* Plain English Explanation */}
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 block">
                      Plain English Breakdown
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed font-medium">
                      {aiExplanation.plainEnglishExplanation}
                    </p>
                  </div>

                  {/* Step-by-Step Action Plan */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 block">
                      Actionable Step-by-Step Fix
                    </span>
                    <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line font-mono">
                      {aiExplanation.actionableCorrection}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-xs text-rose-400">Failed to load AI explanation.</p>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex justify-between items-center">
              <span className="text-[11px] text-slate-500">Clause: {selectedIssueForAI.clauseReference}</span>
              <button
                onClick={() => {
                  onFixIssueClick(selectedIssueForAI);
                  setSelectedIssueForAI(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-colors"
              >
                Go to Form & Fix Now
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Hidden Master Audit Report PDF Printable Area */}
      <div className="hidden">
        <div id="dashboard-master-audit-pdf-area" className="p-8 bg-white text-slate-900 space-y-6 max-w-[700px] border border-slate-300">
          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold font-outfit text-slate-900">FSSAI Regulatory Compliance Audit Report</h1>
              <p className="text-xs text-slate-600">Official Food Inspection Certificate & Clause Audit</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono text-slate-500 font-bold block">{new Date().toLocaleDateString()}</span>
              <span className="text-xs font-mono text-emerald-600 font-bold">FSSAI 2020 Standard</span>
            </div>
          </div>

          {/* Executive Overview */}
          <div className="grid grid-cols-2 gap-4 bg-slate-100 p-4 rounded-lg text-xs border border-slate-200">
            <div>
              <p><strong>Product Title:</strong> {product.productName || 'N/A'}</p>
              <p><strong>Brand Name:</strong> {product.brandName || 'N/A'}</p>
              <p><strong>FSSAI License:</strong> {product.fssaiLicenseNo || 'N/A'}</p>
              <p><strong>Net Quantity:</strong> {product.netQuantity} {product.netQuantityUnit}</p>
            </div>
            <div>
              <p><strong>Overall Score:</strong> <span className="font-bold text-emerald-700">{report.overallScore}%</span></p>
              <p><strong>Status:</strong> {report.isCompliant ? '100% COMPLIANT' : 'REGULATORY VIOLATIONS FOUND'}</p>
              <p><strong>Issues Summary:</strong> Critical ({report.criticalCount}), Major ({report.majorCount}), Minor ({report.minorCount})</p>
            </div>
          </div>

          {/* Issues Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1">
              Detailed Rule Violation Matrix
            </h3>
            {report.issues.length === 0 ? (
              <p className="text-xs text-emerald-700 font-bold p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                ✓ Zero violations detected. Product label and formulation strictly satisfy all FSSAI 2020 & Legal Metrology mandates.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                {report.issues.map((iss, idx) => (
                  <div key={idx} className="p-3 border border-slate-300 rounded-lg space-y-1 bg-slate-50">
                    <div className="flex justify-between font-bold border-b border-slate-200 pb-1">
                      <span className="text-slate-900">{iss.ruleCode} [{iss.severity}]</span>
                      <span className="font-mono text-slate-600">{iss.clauseReference}</span>
                    </div>
                    <p className="text-slate-800 pt-1 font-medium">{iss.issueMessage}</p>
                    <p className="text-emerald-800 font-semibold pt-1">Recommended Fix: {iss.suggestedFix}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

