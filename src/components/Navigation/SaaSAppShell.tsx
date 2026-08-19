import React, { useState } from 'react';
import {
  LayoutDashboard, FileCheck2, FlaskConical, ScanLine,
  BookOpen, ShieldCheck, HelpCircle, PlusCircle, Cpu,
  Search, Bell, Settings, ChevronRight, Menu, X, CheckCircle2,
  ExternalLink, Layers, Sparkles, AlertTriangle, ShieldAlert,
  Grid, Compass, Scale, Sliders, Database, ArrowRight
} from 'lucide-react';
import { ActiveTabType } from '../Header';
import { Logo } from '../Logo';
import { getStoredGeminiApiKey } from '../../lib/aiExplainer';

export type SaaSAppType = 'labelmate' | 'recipe_r_and_d';

interface NavItem {
  id: ActiveTabType;
  label: string;
  icon: React.FC<any>;
  badge?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

interface SaaSAppShellProps {
  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;
  onNewProduct: () => void;
  onOpenApiKeyModal: () => void;
  children: React.ReactNode;
}

export const SaaSAppShell: React.FC<SaaSAppShellProps> = ({
  activeTab,
  setActiveTab,
  onNewProduct,
  onOpenApiKeyModal,
  children,
}) => {
  const [currentApp, setCurrentApp] = useState<SaaSAppType>(() => {
    return activeTab === 'formulation' ? 'recipe_r_and_d' : 'labelmate';
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appSwitcherOpen, setAppSwitcherOpen] = useState(false);
  const hasApiKey = Boolean(getStoredGeminiApiKey());

  // Navigation sections for App 1: LabelMate Enterprise (Compliance & Artwork)
  const labelMateNavSections: NavSection[] = [
    {
      title: 'AUDIT & DOSSIER',
      items: [
        { id: 'home', label: 'Executive Dashboard', icon: LayoutDashboard, badge: 'Overview' },
        { id: 'dashboard', label: 'Compliance Dossier', icon: FileCheck2, badge: '10 Laws' },
        { id: 'scan', label: 'Vision Label OCR', icon: ScanLine, badge: 'Vision' },
      ],
    },
    {
      title: 'REGULATORY DATA & RULES',
      items: [
        { id: 'form', label: '159-Attr Form Editor', icon: PlusCircle },
        { id: 'rules', label: 'Statutory Rule Matrix', icon: BookOpen, badge: '2,846' },
        { id: 'about', label: '10 Apex Authorities', icon: ShieldCheck },
      ],
    },
    {
      title: 'DEVELOPER & SYSTEM',
      items: [
        { id: 'help', label: 'Admin API Docs & Specs', icon: HelpCircle },
      ],
    },
  ];

  // Navigation sections for App 2: RecipeMate / R&D Formulator
  const recipeRndNavSections: NavSection[] = [
    {
      title: 'FORMULATION & HFSS',
      items: [
        { id: 'formulation', label: 'AI Recipe Formulator', icon: FlaskConical, badge: '4-4-9 Macro' },
      ],
    },
    {
      title: 'STATUTORY STANDARDS',
      items: [
        { id: 'rules', label: 'FSSAI Additives & INS', icon: Scale, badge: 'Appx A' },
      ],
    },
    {
      title: 'CROSS-PLATFORM INTEGRATION',
      items: [
        { id: 'dashboard', label: 'Export to LabelMate', icon: ArrowRight },
      ],
    },
  ];

  const activeNavSections = currentApp === 'labelmate' ? labelMateNavSections : recipeRndNavSections;

  const handleSwitchApp = (app: SaaSAppType) => {
    setCurrentApp(app);
    setAppSwitcherOpen(false);
    if (app === 'recipe_r_and_d') {
      setActiveTab('formulation');
    } else {
      if (activeTab === 'formulation') {
        setActiveTab('home');
      }
    }
  };

  const handleNav = (tab: ActiveTabType) => {
    if (tab === 'form') {
      onNewProduct();
    } else {
      setActiveTab(tab);
      if (tab === 'formulation') {
        setCurrentApp('recipe_r_and_d');
      } else {
        setCurrentApp('labelmate');
      }
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col font-sans">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. TOP GLOBAL PORTAL HEADER & MULTI-APP SWITCHER              */}
      {/* ───────────────────────────────────────────────────────────── */}
      <header className="h-16 bg-[#0D1322] border-b border-white/[0.08] flex items-center justify-between px-4 sm:px-6 z-30 sticky top-0">
        {/* Left Brand + App Switcher Dropdown */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-white/5 md:hidden text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-3">
            <Logo size="sm" />

            {/* SaaS App Switcher Pill */}
            <div className="relative">
              <button
                onClick={() => setAppSwitcherOpen(!appSwitcherOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:border-emerald-500/40 transition-all cursor-pointer text-xs font-bold font-mono"
              >
                <Grid className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-white">
                  {currentApp === 'labelmate' ? 'SaaS App: LabelMate' : 'SaaS App: RecipeMate R&D'}
                </span>
                <span className="text-[10px] text-slate-400 uppercase">▼</span>
              </button>

              {appSwitcherOpen && (
                <div className="absolute top-10 left-0 w-72 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-2 space-y-1.5 z-50 animate-slide-up">
                  <div className="text-[10px] uppercase font-mono font-bold text-slate-400 px-3 py-1">
                    Select Autonomous SaaS Product:
                  </div>

                  <button
                    onClick={() => handleSwitchApp('labelmate')}
                    className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-all ${
                      currentApp === 'labelmate'
                        ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-200'
                        : 'hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5 text-emerald-400 mt-0.5" />
                    <div>
                      <div className="font-bold text-xs text-white">1. LabelMate Compliance SaaS</div>
                      <div className="text-[10px] text-slate-400">159-attribute label, OCR, & multi-authority audit</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleSwitchApp('recipe_r_and_d')}
                    className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-all ${
                      currentApp === 'recipe_r_and_d'
                        ? 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-200'
                        : 'hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    <FlaskConical className="w-5 h-5 text-cyan-400 mt-0.5" />
                    <div>
                      <div className="font-bold text-xs text-white">2. RecipeMate R&amp;D SaaS</div>
                      <div className="text-[10px] text-slate-400">BOM formulator, HFSS radar, & INS limits</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Status & API Gateway Indicators */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-white/5 text-[11px] font-mono">
            <span className="text-slate-400">REST API Gateway:</span>
            <span className="text-emerald-400 font-bold">:8000/api/v1</span>
          </div>

          <button
            onClick={onOpenApiKeyModal}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-all ${
              hasApiKey
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : 'bg-slate-800 text-slate-300 border-white/10 hover:border-emerald-500/40'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>{hasApiKey ? 'LLM RUNTIME CONNECTED' : 'LOCAL ENGINE'}</span>
          </button>

          <button
            onClick={() => handleNav('form')}
            className="btn-primary text-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Audit</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* ───────────────────────────────────────────────────────────── */}
        {/* 2. DYNAMIC APP-SPECIFIC SAAS SIDEBAR                          */}
        {/* ───────────────────────────────────────────────────────────── */}
        <aside className="hidden md:flex flex-col w-64 bg-[#0D1322] border-r border-white/[0.08] p-4 justify-between flex-shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="space-y-6">
            {/* Active Product Sub-Banner */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-white/5 space-y-1">
              <span className="text-[9px] font-mono uppercase font-bold text-slate-400">ACTIVE WORKSPACE</span>
              <div className="font-bold text-xs text-white flex items-center gap-2">
                {currentApp === 'labelmate' ? (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>LabelMate Engine</span>
                  </>
                ) : (
                  <>
                    <FlaskConical className="w-4 h-4 text-cyan-400" />
                    <span>RecipeMate R&amp;D</span>
                  </>
                )}
              </div>
            </div>

            {activeNavSections.map((section, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 px-3 pb-1">
                  {section.title}
                </div>
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const isActive = activeTab === item.id || (item.id === 'rules' && activeTab === 'add-rule');
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNav(item.id)}
                        className={`w-full nav-tab-item justify-between ${isActive ? 'active' : ''}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                              isActive
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Backend Admin Portal Badge */}
          <div className="p-3 rounded-2xl bg-slate-900/80 border border-white/5 space-y-1.5 mt-4">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-400">Admin Gateway</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ACTIVE
              </span>
            </div>
            <div className="text-[10px] text-slate-500 leading-tight">
              Shared Headless API Engine for Multi-Frontend Deployment
            </div>
          </div>
        </aside>

        {/* ───────────────────────────────────────────────────────────── */}
        {/* 3. MAIN WORKSPACE VIEW                                        */}
        {/* ───────────────────────────────────────────────────────────── */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
