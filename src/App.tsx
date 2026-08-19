import React, { useState, useEffect } from 'react';
import { Product, ComplianceReport, RegulatoryRule } from './types/fssai';
import { validateProduct } from './lib/rulesEngine';
import { SAMPLE_PRODUCTS } from './lib/sampleData';
import {
  saveProductToDatabase,
  saveReportToDatabase,
  getStoredLocalProducts,
  getStoredCustomRules,
  saveStoredCustomRules,
} from './lib/firebase';
import { ActiveTabType } from './components/Header';
import { ApiKeyModal } from './components/ApiKeyModal';
import { RulesManager } from './components/RulesManager/RulesManager';
import { RuleEditorPage } from './components/RulesManager/RuleEditorPage';
import { AttributeEditorPage } from './components/RulesManager/AttributeEditorPage';
import { CategoryEditorPage } from './components/RulesManager/CategoryEditorPage';
import { ModuleEditorPage } from './components/RulesManager/ModuleEditorPage';
import { RecipeFormulatorTab } from './components/Formulation/RecipeFormulatorTab';
import { ICMRSpecsView } from './components/Formulation/ICMRSpecsView';
import { AttributeTaxonomyItem } from './types/fssaiTaxonomy';
import { FCSCategoryItem } from './data/fcsCategoriesData';
import { HelpSection } from './components/Help/HelpSection';
import { LabelScanner } from './components/LabelScanner/LabelScanner';

import { LandingPortalHub } from './components/Navigation/LandingPortalHub';
import { CorporateSaaSShell } from './components/Navigation/CorporateSaaSShell';
import { AuditDashboardContainer } from './components/Audit/AuditDashboard';
import { MultiTabForm, createBlankPayload } from './components/Audit/MultiTabForm';
import { AboutPage } from './components/About/AboutPage';
import { FSSAILabelAuditPayload } from './types/fssaiAudit';
import { FSSAIRuleRecord } from './types/fssaiRule';
import { ALMOND_FLAVOURED_MILK_PAYLOAD, COMPLIANT_MILK_POWDER_PAYLOAD } from './lib/samplePayloads';
import { AppLoader } from './components/Loader/AppLoader';
import { ErrorBoundary } from './components/ErrorPage/ErrorBoundary';
import { Logo } from './components/Logo';
import { ArrowLeft, BookOpen, Database } from 'lucide-react';

export type PortalViewMode = 'hub' | 'labelmate' | 'recipe_mate' | 'rules_matrix';

export function App() {
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [loaderProgress, setLoaderProgress] = useState(25);

  // App launch loading splash effect
  useEffect(() => {
    const timer1 = setTimeout(() => setLoaderProgress(65), 100);
    const timer2 = setTimeout(() => setLoaderProgress(95), 250);
    const timer3 = setTimeout(() => {
      setLoaderProgress(100);
      setIsInitialLoading(false);
    }, 400);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  const getInitialPortalAndTab = (): { portal: PortalViewMode; tab: ActiveTabType } => {
    const hash = window.location.hash.toLowerCase().replace(/^#\/?/, '');
    if (hash === 'rules' || hash === 'library' || hash === 'matrix' || hash === 'law-matrix') {
      return { portal: 'rules_matrix', tab: 'rules' };
    }
    if (hash === 'recipe' || hash === 'formulation' || hash === 'rd') {
      return { portal: 'recipe_mate', tab: 'formulation' };
    }
    if (hash === 'icmr' || hash === 'codex' || hash === 'recipe-specs') {
      return { portal: 'recipe_mate', tab: 'icmr' };
    }
    if (hash === 'dashboard' || hash === 'audit') {
      return { portal: 'labelmate', tab: 'dashboard' };
    }
    if (hash === 'form' || hash === 'new') {
      return { portal: 'labelmate', tab: 'form' };
    }
    if (hash === 'scan') {
      return { portal: 'labelmate', tab: 'scan' };
    }
    if (hash === 'about') {
      return { portal: 'labelmate', tab: 'about' };
    }
    if (hash === 'help' || hash === 'specs') {
      return { portal: 'labelmate', tab: 'help' };
    }
    return { portal: 'hub', tab: 'home' };
  };

  const initial = getInitialPortalAndTab();
  const [portalMode, setPortalMode] = useState<PortalViewMode>(initial.portal);
  const [activeTab, setActiveTabState] = useState<ActiveTabType>(initial.tab);

  const [ruleToEditRecord, setRuleToEditRecord] = useState<FSSAIRuleRecord | null>(null);
  const [attributeToEditRecord, setAttributeToEditRecord] = useState<AttributeTaxonomyItem | null>(null);
  const [categoryToEditRecord, setCategoryToEditRecord] = useState<FCSCategoryItem | null>(null);
  const [moduleToEditRecord, setModuleToEditRecord] = useState<{ code: string; name: string; category: string } | null>(null);

  const setActiveTab = (tab: ActiveTabType) => {
    if (tab === 'icmr') {
      setPortalMode('recipe_mate');
      setActiveTabState('icmr');
      window.location.hash = '#/icmr';
    } else if (tab === 'formulation') {
      setPortalMode('recipe_mate');
      setActiveTabState('formulation');
      window.location.hash = '#/recipe';
    } else if (tab === 'dashboard') {
      setPortalMode('labelmate');
      setActiveTabState('dashboard');
      window.location.hash = '#/dashboard';
    } else {
      setActiveTabState(tab);
      window.location.hash = `#/${tab}`;
    }
  };

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = getInitialPortalAndTab();
      setPortalMode(parsed.portal);
      setActiveTabState(parsed.tab);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [customRules, setCustomRules] = useState<RegulatoryRule[]>(() => getStoredCustomRules());

  // Active Product Payload State for FSSAI Schema
  const [auditPayload, setAuditPayload] = useState<FSSAILabelAuditPayload>(ALMOND_FLAVOURED_MILK_PAYLOAD);

  // Active Legacy Product State
  const [currentProduct, setCurrentProduct] = useState<Product>(() => {
    const localProds = getStoredLocalProducts();
    if (localProds.length > 0) return localProds[0];
    return SAMPLE_PRODUCTS[0];
  });

  const [report, setReport] = useState<ComplianceReport>(() => validateProduct(currentProduct, customRules));

  useEffect(() => {
    const newReport = validateProduct(currentProduct, customRules);
    setReport(newReport);
    saveProductToDatabase(currentProduct);
    saveReportToDatabase(newReport);
  }, [currentProduct, customRules]);

  // Handlers for portal navigation
  const handleLaunchLabelMate = () => {
    setPortalMode('labelmate');
    setActiveTab('dashboard');
  };

  const handleLaunchRecipeMate = () => {
    setPortalMode('recipe_mate');
    setActiveTab('formulation');
  };

  const handleOpenRulesMatrixPage = () => {
    setPortalMode('rules_matrix');
    setActiveTab('rules');
  };

  const handleBackToHub = () => {
    setPortalMode('hub');
    setActiveTab('home');
  };

  const handleNewProduct = () => {
    setAuditPayload(createBlankPayload());
    setPortalMode('labelmate');
    setActiveTab('form');
  };

  const handleRunAuditFromForm = (updatedPayload: FSSAILabelAuditPayload) => {
    setAuditPayload(updatedPayload);
    setPortalMode('labelmate');
    setActiveTab('dashboard');
  };

  if (isInitialLoading) {
    return <AppLoader progress={loaderProgress} statusText="Initializing Enterprise Regulatory Engine..." />;
  }

  return (
    <ErrorBoundary>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. STANDALONE LANDING PORTAL HUB                              */}
      {/* ───────────────────────────────────────────────────────────── */}
      {portalMode === 'hub' && (
        <LandingPortalHub
          onLaunchLabelMate={handleLaunchLabelMate}
          onLaunchRecipeMate={handleLaunchRecipeMate}
          onOpenRulesPage={handleOpenRulesMatrixPage}
        />
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. DEDICATED FULL-SCREEN STATUTORY RULE MATRIX PAGE           */}
      {/* ───────────────────────────────────────────────────────────── */}
      {portalMode === 'rules_matrix' && (
        <div className="h-screen bg-slate-50 text-slate-900 flex flex-col font-sans overflow-hidden">
          {/* Header Bar for Rule Matrix Page */}
          <header className="h-16 bg-white border-b border-slate-200 px-6 sm:px-12 flex items-center justify-between flex-shrink-0 z-30 shadow-xs">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBackToHub}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Enterprise Hub</span>
              </button>

              <div className="h-5 w-px bg-slate-200" />

              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-sky-600" />
                <span className="font-bold text-sm text-slate-900">
                  Statutory Rule Matrix &amp; Attribute Library Console
                </span>
                <span className="badge-corporate badge-brand font-mono">
                  2,846 STATUTORY RULES
                </span>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Catalog Status: <strong>LIVE VERIFIED</strong></span>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 space-y-6 overflow-y-auto h-full">
            {activeTab === 'rules' && (
              <RulesManager
                onRulesUpdated={() => {}}
                onOpenAddRulePage={() => {
                  setRuleToEditRecord(null);
                  setActiveTab('add-rule');
                }}
                onOpenEditRulePage={(targetRule) => {
                  setRuleToEditRecord(targetRule);
                  setActiveTab('add-rule');
                }}
                onOpenAddAttributePage={() => {
                  setAttributeToEditRecord(null);
                  setActiveTab('edit-attribute');
                }}
                onOpenEditAttributePage={(targetAttr) => {
                  setAttributeToEditRecord(targetAttr);
                  setActiveTab('edit-attribute');
                }}
                onOpenAddCategoryPage={() => {
                  setCategoryToEditRecord(null);
                  setActiveTab('edit-category');
                }}
                onOpenEditCategoryPage={(targetCat) => {
                  setCategoryToEditRecord(targetCat);
                  setActiveTab('edit-category');
                }}
                onOpenAddModulePage={() => {
                  setModuleToEditRecord(null);
                  setActiveTab('edit-module');
                }}
                onOpenEditModulePage={(targetMod) => {
                  setModuleToEditRecord(targetMod);
                  setActiveTab('edit-module');
                }}
              />
            )}

            {activeTab === 'add-rule' && (
              <RuleEditorPage
                ruleToEdit={ruleToEditRecord}
                onRuleSaved={() => {
                  setRuleToEditRecord(null);
                  setActiveTab('rules');
                }}
                onCancel={() => {
                  setRuleToEditRecord(null);
                  setActiveTab('rules');
                }}
              />
            )}

            {activeTab === 'edit-attribute' && (
              <AttributeEditorPage
                attributeToEdit={attributeToEditRecord}
                onSaved={() => {
                  setAttributeToEditRecord(null);
                  setActiveTab('rules');
                }}
                onCancel={() => {
                  setAttributeToEditRecord(null);
                  setActiveTab('rules');
                }}
              />
            )}

            {activeTab === 'edit-category' && (
              <CategoryEditorPage
                categoryToEdit={categoryToEditRecord}
                onSaved={() => {
                  setCategoryToEditRecord(null);
                  setActiveTab('rules');
                }}
                onCancel={() => {
                  setCategoryToEditRecord(null);
                  setActiveTab('rules');
                }}
              />
            )}

            {activeTab === 'edit-module' && (
              <ModuleEditorPage
                moduleToEdit={moduleToEditRecord}
                onSaved={() => {
                  setModuleToEditRecord(null);
                  setActiveTab('rules');
                }}
                onCancel={() => {
                  setModuleToEditRecord(null);
                  setActiveTab('rules');
                }}
              />
            )}
          </main>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. DEDICATED FULL-SCREEN SAAS CONSOLES (LabelMate / RecipeMate)*/}
      {/* ───────────────────────────────────────────────────────────── */}
      {portalMode !== 'hub' && portalMode !== 'rules_matrix' && (
        <CorporateSaaSShell
          portalType={portalMode}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onBackToHub={handleBackToHub}
          onNewProduct={handleNewProduct}
          onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        >
          <div key={activeTab}>
            {activeTab === 'dashboard' && (
              <AuditDashboardContainer
                payload={auditPayload}
                onPayloadChange={setAuditPayload}
                onNewProductClick={handleNewProduct}
              />
            )}

            {activeTab === 'formulation' && (
              <RecipeFormulatorTab />
            )}

            {activeTab === 'icmr' && (
              <ICMRSpecsView />
            )}

            {activeTab === 'form' && (
              <MultiTabForm
                payload={auditPayload}
                onChange={setAuditPayload}
                onRunAudit={handleRunAuditFromForm}
              />
            )}

            {activeTab === 'scan' && (
              <LabelScanner
                key={currentProduct.id}
                customRules={customRules}
                onScanComplete={(scannedProduct, scannedReport) => {
                  setCurrentProduct(scannedProduct);
                  setReport(scannedReport);
                  setActiveTab('dashboard');
                }}
                onEditProduct={() => setActiveTab('form')}
                onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
              />
            )}

            {activeTab === 'about' && <AboutPage onStartAudit={handleNewProduct} />}
            {activeTab === 'help' && <HelpSection />}
          </div>
        </CorporateSaaSShell>
      )}

      {/* Global API Key Configuration Modal */}
      <ApiKeyModal isOpen={isApiKeyModalOpen} onClose={() => setIsApiKeyModalOpen(false)} />
    </ErrorBoundary>
  );
}
