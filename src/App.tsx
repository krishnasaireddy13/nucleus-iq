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
  getWorkspaceActiveSession,
  signOutWorkspace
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
import { LabelMateHomeView } from './components/Audit/LabelMateHomeView';
import { AuditDashboardContainer } from './components/Audit/AuditDashboard';
import { MultiTabForm, createBlankPayload } from './components/Audit/MultiTabForm';
import { AboutPage } from './components/About/AboutPage';
import { FSSAILabelAuditPayload } from './types/fssaiAudit';
import { FSSAIRuleRecord } from './types/fssaiRule';
import { ALMOND_FLAVOURED_MILK_PAYLOAD, COMPLIANT_MILK_POWDER_PAYLOAD, NON_COMPLIANT_BAR_PAYLOAD } from './lib/samplePayloads';
import { AppLoader } from './components/Loader/AppLoader';
import { ErrorBoundary } from './components/ErrorPage/ErrorBoundary';
import { FeedbackModal } from './components/Feedback/FeedbackModal';
import { WorkspaceAuthGate } from './components/Workspace/WorkspaceAuthGate';
import { WorkspaceShell } from './components/Workspace/WorkspaceShell';
import { ApplicationType } from './types/feedback';

export type PortalViewMode = 'hub' | 'labelmate' | 'recipe_mate' | 'workspace';

export function App() {
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [loaderProgress, setLoaderProgress] = useState(25);

  // Workspace Auth User Session
  const [workspaceUser, setWorkspaceUser] = useState<{
    email: string;
    name?: string;
    photoURL?: string;
    role?: string;
  } | null>(() => getWorkspaceActiveSession());

  // Feedback Modal State
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackAppType, setFeedbackAppType] = useState<ApplicationType>('labelmate');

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
    if (hash === 'workspace' || hash === 'rules' || hash === 'library' || hash === 'matrix' || hash === 'law-matrix') {
      return { portal: 'workspace', tab: 'rules' };
    }
    if (hash === 'recipe' || hash === 'formulation' || hash === 'rd') {
      return { portal: 'recipe_mate', tab: 'formulation' };
    }
    if (hash === 'icmr' || hash === 'codex' || hash === 'recipe-specs') {
      return { portal: 'recipe_mate', tab: 'icmr' };
    }
    if (hash === 'dashboard' || hash === 'audit' || hash === 'dossier') {
      return { portal: 'labelmate', tab: 'dashboard' };
    }
    if (hash === 'labelmate' || hash === 'labelmate-home') {
      return { portal: 'labelmate', tab: 'home' };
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
    } else if (tab === 'home' && portalMode === 'labelmate') {
      setActiveTabState('home');
      window.location.hash = '#/labelmate';
    } else if (tab === 'home' && portalMode === 'hub') {
      setActiveTabState('home');
      window.location.hash = '#/';
    } else {
      setActiveTabState(tab);
      window.location.hash = `#/${tab}`;
    }
  };

  // Re-verify session on window focus or user activity (inactivity check)
  useEffect(() => {
    const checkSession = () => {
      const active = getWorkspaceActiveSession();
      if (!active && workspaceUser) {
        setWorkspaceUser(null);
      }
    };

    const handleActivity = () => {
      if (workspaceUser) {
        const active = getWorkspaceActiveSession();
        if (!active) {
          setWorkspaceUser(null);
        }
      }
    };

    window.addEventListener('focus', checkSession);
    window.addEventListener('click', handleActivity);
    window.addEventListener('keydown', handleActivity);
    const interval = setInterval(checkSession, 60000); // Check every minute

    return () => {
      window.removeEventListener('focus', checkSession);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      clearInterval(interval);
    };
  }, [workspaceUser]);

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

  // Active Product Payload State for FSSAI Schema (Clean Blank by Default)
  const [auditPayload, setAuditPayload] = useState<FSSAILabelAuditPayload>(() => createBlankPayload());
  const [auditSubTab, setAuditSubTab] = useState<'report' | 'label' | 'heatmap' | 'testsuite' | 'database'>('report');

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
    setActiveTabState('home');
    setAuditSubTab('report');
    window.location.hash = '#/labelmate';
  };

  const handleLaunchRecipeMate = () => {
    setPortalMode('recipe_mate');
    setActiveTabState('formulation');
    window.location.hash = '#/recipe';
  };

  const handleLaunchWorkspace = () => {
    setPortalMode('workspace');
    window.location.hash = '#/workspace';
  };

  const handleBackToHub = () => {
    setPortalMode('hub');
    setActiveTabState('home');
    window.location.hash = '#/';
  };

  const handleOpenFeedback = (appType: ApplicationType) => {
    setFeedbackAppType(appType);
    setIsFeedbackOpen(true);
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

  const handleSignOutWorkspace = async () => {
    await signOutWorkspace();
    setWorkspaceUser(null);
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
          onLaunchWorkspace={handleLaunchWorkspace}
          onOpenFeedback={handleOpenFeedback}
        />
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. DEDICATED TEAM WORKSPACE (GOOGLE SIGN-IN & WHITELIST DB)   */}
      {/* ───────────────────────────────────────────────────────────── */}
      {portalMode === 'workspace' && (
        <>
          {!workspaceUser ? (
            <WorkspaceAuthGate
              onAuthenticated={(session) => setWorkspaceUser(session)}
              onBackToHub={handleBackToHub}
            />
          ) : (
            <>
              {activeTab === 'add-rule' ? (
                <div className="h-screen bg-slate-50 p-6 overflow-y-auto">
                  <RuleEditorPage
                    ruleToEdit={ruleToEditRecord}
                    onRuleSaved={() => {
                      setRuleToEditRecord(null);
                      setActiveTabState('rules');
                    }}
                    onCancel={() => {
                      setRuleToEditRecord(null);
                      setActiveTabState('rules');
                    }}
                  />
                </div>
              ) : activeTab === 'edit-attribute' ? (
                <div className="h-screen bg-slate-50 p-6 overflow-y-auto">
                  <AttributeEditorPage
                    attributeToEdit={attributeToEditRecord}
                    onSaved={() => {
                      setAttributeToEditRecord(null);
                      setActiveTabState('rules');
                    }}
                    onCancel={() => {
                      setAttributeToEditRecord(null);
                      setActiveTabState('rules');
                    }}
                  />
                </div>
              ) : activeTab === 'edit-category' ? (
                <div className="h-screen bg-slate-50 p-6 overflow-y-auto">
                  <CategoryEditorPage
                    categoryToEdit={categoryToEditRecord}
                    onSaved={() => {
                      setCategoryToEditRecord(null);
                      setActiveTabState('rules');
                    }}
                    onCancel={() => {
                      setCategoryToEditRecord(null);
                      setActiveTabState('rules');
                    }}
                  />
                </div>
              ) : activeTab === 'edit-module' ? (
                <div className="h-screen bg-slate-50 p-6 overflow-y-auto">
                  <ModuleEditorPage
                    moduleToEdit={moduleToEditRecord}
                    onSaved={() => {
                      setModuleToEditRecord(null);
                      setActiveTabState('rules');
                    }}
                    onCancel={() => {
                      setModuleToEditRecord(null);
                      setActiveTabState('rules');
                    }}
                  />
                </div>
              ) : (
                <WorkspaceShell
                  userSession={workspaceUser}
                  onBackToHub={handleBackToHub}
                  onSignOut={handleSignOutWorkspace}
                  onOpenAddRulePage={() => {
                    setRuleToEditRecord(null);
                    setActiveTabState('add-rule');
                  }}
                  onOpenEditRulePage={(targetRule) => {
                    setRuleToEditRecord(targetRule);
                    setActiveTabState('add-rule');
                  }}
                  onOpenAddAttributePage={() => {
                    setAttributeToEditRecord(null);
                    setActiveTabState('edit-attribute');
                  }}
                  onOpenEditAttributePage={(targetAttr) => {
                    setAttributeToEditRecord(targetAttr);
                    setActiveTabState('edit-attribute');
                  }}
                  onOpenAddCategoryPage={() => {
                    setCategoryToEditRecord(null);
                    setActiveTabState('edit-category');
                  }}
                  onOpenEditCategoryPage={(targetCat) => {
                    setCategoryToEditRecord(targetCat);
                    setActiveTabState('edit-category');
                  }}
                  onOpenAddModulePage={() => {
                    setModuleToEditRecord(null);
                    setActiveTabState('edit-module');
                  }}
                  onOpenEditModulePage={(targetMod) => {
                    setModuleToEditRecord(targetMod);
                    setActiveTabState('edit-module');
                  }}
                />
              )}
            </>
          )}
        </>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. DEDICATED FULL-SCREEN SAAS CONSOLES (LabelMate / RecipeMate)*/}
      {/* ───────────────────────────────────────────────────────────── */}
      {portalMode !== 'hub' && portalMode !== 'workspace' && (
        <CorporateSaaSShell
          portalType={portalMode}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onBackToHub={handleBackToHub}
          onNewProduct={handleNewProduct}
          onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
          onOpenFeedbackModal={() => handleOpenFeedback(portalMode === 'labelmate' ? 'labelmate' : 'recipe_mate')}
          onLaunchLabelMate={handleLaunchLabelMate}
          onLaunchRecipeMate={handleLaunchRecipeMate}
          onLaunchWorkspace={handleLaunchWorkspace}
        >
          <div key={activeTab}>
            {activeTab === 'home' && portalMode === 'labelmate' && (
              <LabelMateHomeView
                onStartNewAudit={handleNewProduct}
                onOpenScanner={() => setActiveTab('scan')}
                onViewDossier={() => {
                  setAuditSubTab('report');
                  setActiveTab('dashboard');
                }}
                onViewHistory={() => {
                  setAuditSubTab('database');
                  setActiveTab('dashboard');
                }}
                onLoadSavedRecord={(rec) => {
                  if (rec && rec.payload) {
                    setAuditPayload(rec.payload);
                  }
                  setAuditSubTab('report');
                  setActiveTab('dashboard');
                }}
                onLoadSample={(sampleType) => {
                  const samplePayload = sampleType === 'compliant' ? COMPLIANT_MILK_POWDER_PAYLOAD : NON_COMPLIANT_BAR_PAYLOAD;
                  setAuditPayload(samplePayload);
                  setAuditSubTab('report');
                  setActiveTab('dashboard');
                }}
              />
            )}

            {activeTab === 'dashboard' && (
              <AuditDashboardContainer
                payload={auditPayload}
                onPayloadChange={setAuditPayload}
                onNewProductClick={handleNewProduct}
                onOpenFeedback={handleOpenFeedback}
                initialSubTab={auditSubTab}
              />
            )}

            {activeTab === 'formulation' && (
              <RecipeFormulatorTab onOpenFeedback={handleOpenFeedback} />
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

      {/* Global Application Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        appType={feedbackAppType}
      />

      {/* Global API Key Configuration Modal */}
      <ApiKeyModal isOpen={isApiKeyModalOpen} onClose={() => setIsApiKeyModalOpen(false)} />
    </ErrorBoundary>
  );
}

