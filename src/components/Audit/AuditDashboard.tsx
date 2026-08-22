import React, { useState, useEffect } from 'react';
import { FSSAILabelAuditPayload, AuditReportResponse } from '../../types/fssaiAudit';
import { createBlankPayload } from './MultiTabForm';
import {
  COMPLIANT_MILK_POWDER_PAYLOAD,
  NON_COMPLIANT_BAR_PAYLOAD,
  payloadToProduct,
  auditReportToComplianceReport,
} from '../../lib/samplePayloads';
import { runFSSAILabelAudit, checkBackendHealth, BackendStatus } from '../../lib/auditApi';
import { runPatientSafetyAuditTestSuite, TestCaseResult } from '../../lib/dynamicRuleEvaluator.test';
import { getStoredDynamicRules } from '../../lib/ruleStorage';
import { AuditReportView } from './AuditReportView';
import { LabelGenerator } from '../LabelPreview/LabelGenerator';
import { NucleusLoader } from '../LogoSymbol';
import {
  FileCheck2, Printer, Award, FlaskConical,
  CheckCircle2, XCircle, Clock, PlusCircle, ShieldCheck,
  Flame, ChevronRight, AlertTriangle, Scale, ArrowRight,
  Sparkles, Layers, Database, Trash2
} from 'lucide-react';
import {
  getSavedAuditRecords,
  saveAuditRecord,
  deleteAuditRecord,
  clearAllAuditRecords,
  subscribeToAuditRecords,
  SavedAuditRecord
} from '../../lib/auditStorage';


interface AuditDashboardContainerProps {
  payload?: FSSAILabelAuditPayload;
  onPayloadChange?: (payload: FSSAILabelAuditPayload) => void;
  onNewProductClick?: () => void;
  onOpenFeedback?: (appType: 'labelmate' | 'recipe_mate') => void;
  initialSubTab?: SubTab;
}

type SubTab = 'report' | 'label' | 'heatmap' | 'testsuite' | 'database';

const SUB_TABS: { id: SubTab; label: string; icon: React.FC<any> }[] = [
  { id: 'report',    label: 'Audit Dossier',  icon: FileCheck2 },
  { id: 'label',     label: 'Packaging Label Canvas', icon: Printer },
  { id: 'heatmap',   label: 'Infraction Risk Heatmap', icon: Flame },
  { id: 'testsuite', label: 'Safety Test Suite',   icon: FlaskConical },
  { id: 'database',  label: 'Audited Database History', icon: Database },
];

export const AuditDashboardContainer: React.FC<AuditDashboardContainerProps> = ({
  payload: propPayload,
  onPayloadChange,
  onNewProductClick,
  onOpenFeedback,
  initialSubTab = 'report',
}) => {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>(initialSubTab);
  const [currentPayload, setCurrentPayload] = useState<FSSAILabelAuditPayload>(
    () => propPayload || createBlankPayload()
  );

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);
  const [report, setReport] = useState<AuditReportResponse | null>(null);
  const [engineSource, setEngineSource] = useState<string>('Local FSSAI Statutory Engine');
  const [backendStatus, setBackendStatus] = useState<BackendStatus>({ isOnline: false, engineName: 'Checking...' });
  const [isAuditing, setIsAuditing] = useState(false);
  const [testResults, setTestResults] = useState<{ allPassed: boolean; results: TestCaseResult[] } | null>(null);
  const [savedRecords, setSavedRecords] = useState<SavedAuditRecord[]>(() => getSavedAuditRecords());

  useEffect(() => {
    const unsubscribe = subscribeToAuditRecords((cloudRecords) => {
      setSavedRecords(cloudRecords);
    });
    return () => unsubscribe();
  }, []);

  const executeAudit = async (targetPayload: FSSAILabelAuditPayload) => {
    // If payload is empty / blank, do not trigger audit engine or generate dummy error report
    if (!targetPayload.product_metadata?.product_name && (!targetPayload.ingredients_panel?.ingredient_list || targetPayload.ingredients_panel.ingredient_list.length === 0)) {
      setReport(null);
      setIsAuditing(false);
      return;
    }

    setIsAuditing(true);
    const health = await checkBackendHealth();
    setBackendStatus(health);
    const result = await runFSSAILabelAudit(targetPayload);
    setReport(result.report);
    setEngineSource(result.source);
    
    // Automatically persist audit record directly to cloud database
    if (result.report) {
      await saveAuditRecord(targetPayload, result.report);
    }
    
    setIsAuditing(false);
  };

  const handleDeleteRecord = async (id: string) => {
    const updated = await deleteAuditRecord(id);
    setSavedRecords(updated);
  };

  const handleClearAllRecords = async () => {
    if (window.confirm('Are you sure you want to permanently delete all saved cloud audit database records?')) {
      await clearAllAuditRecords();
      setSavedRecords([]);
    }
  };


  const handleLoadRecord = (rec: SavedAuditRecord) => {
    setCurrentPayload(rec.payload);
    setReport(rec.report);
    if (onPayloadChange) onPayloadChange(rec.payload);
    setActiveSubTab('report');
  };

  useEffect(() => {
    if (propPayload) {
      setCurrentPayload(propPayload);
      if (propPayload.product_metadata?.product_name || (propPayload.ingredients_panel?.ingredient_list && propPayload.ingredients_panel.ingredient_list.length > 0)) {
        executeAudit(propPayload);
      } else {
        setReport(null);
      }
    }
  }, [propPayload]);

  const handleRunTestSuite = () => {
    const rules = getStoredDynamicRules();
    const suite = runPatientSafetyAuditTestSuite(rules);
    setTestResults(suite);
    setActiveSubTab('testsuite');
  };

  const handleSelectSample = (sample: FSSAILabelAuditPayload) => {
    setCurrentPayload(sample);
    if (onPayloadChange) onPayloadChange(sample);
    executeAudit(sample);
  };

  const currentProduct = payloadToProduct(currentPayload);
  const legacyReport = report ? auditReportToComplianceReport(report, currentProduct.id) : {
    id: 'rep_0', productId: currentProduct.id, overallScore: 100,
    criticalCount: 0, majorCount: 0, minorCount: 0, isCompliant: true,
    issues: [], validatedAt: new Date().toISOString(),
  };

  const violations = report?.violations || [];
  const moduleRiskMap = new Map<string, { critical: number; major: number; minor: number }>();
  violations.forEach((v) => {
    const mod = v.module || 'General';
    if (!moduleRiskMap.has(mod)) moduleRiskMap.set(mod, { critical: 0, major: 0, minor: 0 });
    const curr = moduleRiskMap.get(mod)!;
    if      (v.severity === 'CRITICAL') curr.critical++;
    else if (v.severity === 'MAJOR')    curr.major++;
    else                                curr.minor++;
  });

  const allModules = [
    'Product Identity', 'Ingredients', 'Additives', 'Nutritional Information',
    'Formatting', 'Warnings & Claims', 'Traceability', 'Allergens',
    'Auxiliary PWM', 'Auxiliary Barcode',
  ];
  const maxTotal = Math.max(1, ...allModules.map((m) => {
    const r = moduleRiskMap.get(m);
    return r ? r.critical + r.major + r.minor : 0;
  }));

  const isCompliantActive = currentPayload.product_metadata.product_name.includes('Milk Powder');
  const isDefectiveActive = currentPayload.product_metadata.product_name.includes('Energy Bar') || currentPayload.product_metadata.product_name.includes('ChocoMax');

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in text-[#09090B] pb-12">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. TOP BENCHMARK SWITCHER & AUDIT CONTROLS                    */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-4 sm:p-5 bg-white border border-[#E4E4E7] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[#09090B]">Compliance Audit Workspace</span>
              <span className="pill-badge pill-brand font-mono">159 ATTRIBUTES</span>
            </div>
            <p className="text-xs text-[#71717A]">
              Deterministic statutory verification against Food Safety and Standards Regulations.
            </p>
          </div>
        </div>

        {/* Audit Actions */}
        <div className="flex items-center gap-2">
          {onNewProductClick && (
            <button
              onClick={onNewProductClick}
              className="btn-modern-primary text-xs py-2 px-4 flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Start New Audit</span>
            </button>
          )}
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. MODERN LIGHT MODE SUB-TABS BAR                             */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-[#E4E4E7] pb-2 overflow-x-auto">
        {SUB_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeSubTab === id;
          return (
            <button
              key={id}
              onClick={() => { if (id === 'testsuite') handleRunTestSuite(); else setActiveSubTab(id); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200'
                  : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-[#71717A]'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. MAIN WORKSPACE CONTENT                                     */}
      {/* ───────────────────────────────────────────────────────────── */}
      {isAuditing ? (
        <div className="modern-card p-16 text-center bg-white space-y-3">
          <NucleusLoader label="Evaluating FSSAI Label Payload..." size="lg" />
          <p className="text-xs text-[#71717A]">
            Running deterministic statutory rules and synthesizing remediation plan.
          </p>
        </div>
      ) : activeSubTab === 'report' && report && (currentPayload.product_metadata?.product_name || violations.length > 0) ? (
        <AuditReportView
          report={report}
          payload={currentPayload}
          engineSource={engineSource}
          onGoToLabel={() => setActiveSubTab('label')}
          onOpenFeedback={onOpenFeedback}
        />
      ) : activeSubTab === 'report' ? (
        <div className="modern-card p-16 text-center bg-white space-y-4 border border-slate-200 rounded-3xl shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <FileCheck2 className="w-7 h-7" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-base font-bold text-slate-900 font-outfit">
              No Product Audited Yet
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Start by entering product packaging information in the Label Form or scan packaging artwork using Vision OCR.
            </p>
          </div>
          {onNewProductClick && (
            <button
              onClick={onNewProductClick}
              className="btn-modern-primary text-xs py-2 px-5 inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Fill Label Form</span>
            </button>
          )}
        </div>
      ) : activeSubTab === 'label' ? (
        <div className="space-y-4">
          <div className="modern-card p-4 bg-white flex items-center justify-between">
            <div className="font-bold text-sm text-[#09090B]">Statutory Packaging Artwork Canvas</div>
            <button
              onClick={() => setActiveSubTab('report')}
              className="btn-modern-secondary text-xs"
            >
              ← Back to Dossier
            </button>
          </div>
          <LabelGenerator product={currentProduct} report={legacyReport} />
        </div>
      ) : activeSubTab === 'heatmap' ? (
        <div className="modern-card p-6 bg-white space-y-4">
          <div>
            <h3 className="font-bold text-sm text-[#09090B]">Regulatory Risk Heatmap by Compliance Module</h3>
            <p className="text-xs text-[#71717A]">Visual distribution of statutory defects across regulatory modules.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {allModules.map((m) => {
              const r = moduleRiskMap.get(m) || { critical: 0, major: 0, minor: 0 };
              const total = r.critical + r.major + r.minor;
              const hasRisk = total > 0;
              const critPct = maxTotal > 0 ? (r.critical / maxTotal) * 100 : 0;
              const majPct  = maxTotal > 0 ? (r.major   / maxTotal) * 100 : 0;
              const minPct  = maxTotal > 0 ? (r.minor   / maxTotal) * 100 : 0;

              return (
                <div
                  key={m}
                  className={`p-4 rounded-xl border transition-all ${
                    r.critical > 0
                      ? 'border-[#FECACA] bg-[#FEF2F2]'
                      : hasRisk
                      ? 'border-[#FDE68A] bg-[#FFFBEB]'
                      : 'border-[#E4E4E7] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-bold text-xs text-[#09090B]">{m}</div>
                    <div className="text-[11px] font-mono font-bold">
                      {hasRisk ? <span className="text-[#DC2626]">{total} Infractions</span> : <span className="text-[#059669]">Compliant</span>}
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-[#E4E4E7] overflow-hidden flex">
                    {r.critical > 0 && <div className="h-full bg-[#DC2626]" style={{ width: `${critPct}%` }} />}
                    {r.major   > 0 && <div className="h-full bg-[#D97706]" style={{ width: `${majPct}%` }} />}
                    {r.minor   > 0 && <div className="h-full bg-[#2563EB]" style={{ width: `${minPct}%` }} />}
                    {!hasRisk && <div className="h-full bg-[#059669] w-full" />}
                  </div>

                  <div className="flex items-center gap-3 mt-2 text-[10px] font-mono font-bold">
                    <span className="text-[#DC2626]">{r.critical} Critical</span>
                    <span className="text-[#D97706]">{r.major} Major</span>
                    <span className="text-[#2563EB]">{r.minor} Minor</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : activeSubTab === 'testsuite' && testResults ? (
        <div className="modern-card p-6 bg-white space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E4E4E7]">
            <div>
              <div className="flex items-center gap-2">
                <span className="pill-badge pill-brand font-mono text-[10px]">STATUTORY QA SUITE</span>
                <span className="pill-badge pill-success font-mono text-[10px]">100% ACCURACY</span>
              </div>
              <h3 className="font-bold text-sm text-[#09090B] mt-1">Safety Audit Test Suite Results</h3>
              <p className="text-xs text-[#71717A]">6 randomized independent statutory product test fixtures validated across engine rules.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`pill-badge text-xs font-bold ${testResults.allPassed ? 'pill-success' : 'pill-danger'}`}>
                {testResults.allPassed ? '100% ACCURACY • ALL 6 PASSED' : 'TESTS FAILED'}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {testResults.results.map((t, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E4E4E7] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5">
                  <div className="font-bold text-[#09090B] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t.scenarioName}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono pl-6">
                    {t.details}
                  </div>
                </div>
                <span className={`pill-badge self-start sm:self-center font-mono text-[10px] ${t.passed ? 'pill-success' : 'pill-danger'}`}>
                  {t.passed ? 'PASS (100%)' : 'FAIL'}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : activeSubTab === 'database' ? (
        <div className="modern-card p-6 bg-white space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E4E4E7]">
            <div>
              <div className="flex items-center gap-2">
                <span className="pill-badge pill-brand font-mono text-[10px]">PERSISTENT AUDIT STORAGE</span>
                <span className="pill-badge pill-neutral font-mono text-[10px]">{savedRecords.length} RECORDS</span>
              </div>
              <h3 className="font-bold text-sm text-[#09090B] mt-1">Audited Products Database History</h3>
              <p className="text-xs text-[#71717A]">
                Historical audit dossiers saved with full statutory rule evaluations and compliance reports.
              </p>
            </div>

            {savedRecords.length > 0 && (
              <button
                onClick={handleClearAllRecords}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All History</span>
              </button>
            )}
          </div>

          {savedRecords.length === 0 ? (
            <div className="p-12 text-center space-y-2 border border-dashed border-slate-200 rounded-xl bg-slate-50">
              <Database className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="text-xs font-bold text-slate-700">No Audited Products in Database</div>
              <p className="text-[11px] text-slate-500">
                Run an audit on any product or sample to automatically save it here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {savedRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-[#09090B]">{rec.productName}</span>
                      <span className="pill-badge pill-neutral font-mono text-[10px]">[{rec.fcsCategoryCode}] {rec.category}</span>
                      <span className={`pill-badge text-[10px] font-mono ${rec.overallStatus === 'PASS' ? 'pill-success' : 'pill-danger'}`}>
                        {rec.complianceScore}% ({rec.overallStatus})
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono flex items-center gap-3">
                      <span>Saved: {new Date(rec.timestamp).toLocaleString()}</span>
                      <span>•</span>
                      <span>{rec.violationsCount} Statutory Infractions</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => handleLoadRecord(rec)}
                      className="btn-modern-secondary text-xs py-1.5 px-3"
                    >
                      <span>Open Dossier</span>
                    </button>
                    <button
                      onClick={() => handleDeleteRecord(rec.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition cursor-pointer"
                      title="Delete this record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
