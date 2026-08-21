import React, { useState } from 'react';
import {
  FileCheck2, ScanLine, PlusCircle, HelpCircle,
  ArrowLeft, Cpu, Menu, X, FlaskConical, ExternalLink, Activity,
  Home as HomeIcon
} from 'lucide-react';
import { Logo } from '../Logo';
import { Footer } from '../Footer';
import { ActiveTabType } from '../Header';
import { getStoredGeminiApiKey } from '../../lib/aiExplainer';

interface CorporateSaaSShellProps {
  portalType: 'labelmate' | 'recipe_mate';
  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;
  onBackToHub: () => void;
  onNewProduct: () => void;
  onOpenApiKeyModal: () => void;
  onOpenFeedbackModal?: () => void;
  onLaunchLabelMate?: () => void;
  onLaunchRecipeMate?: () => void;
  onLaunchWorkspace?: () => void;
  children: React.ReactNode;
}

export const CorporateSaaSShell: React.FC<CorporateSaaSShellProps> = ({
  portalType,
  activeTab,
  setActiveTab,
  onBackToHub,
  onNewProduct,
  onOpenApiKeyModal,
  onOpenFeedbackModal,
  onLaunchLabelMate,
  onLaunchRecipeMate,
  onLaunchWorkspace,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const hasApiKey = Boolean(getStoredGeminiApiKey());

  // Clean navigation for LabelMate
  const labelMateNav = [
    { id: 'home' as ActiveTabType, label: 'Home', icon: HomeIcon },
    { id: 'dashboard' as ActiveTabType, label: 'Audit Dossier', icon: FileCheck2 },
    { id: 'form' as ActiveTabType, label: 'Label Form', icon: PlusCircle },
    { id: 'scan' as ActiveTabType, label: 'Label Scanner', icon: ScanLine },
    { id: 'help' as ActiveTabType, label: 'API Specs', icon: HelpCircle },
  ];

  // Clean navigation for RecipeMate
  const recipeMateNav = [
    { id: 'formulation' as ActiveTabType, label: 'Recipe Formulation', icon: FlaskConical },
    { id: 'icmr' as ActiveTabType, label: 'ICMR Guidelines', icon: HelpCircle },
  ];

  const currentNav = portalType === 'labelmate' ? labelMateNav : recipeMateNav;
  const isLabelMate = portalType === 'labelmate';

  const handleNavClick = (id: ActiveTabType) => {
    if (id === 'form') {
      onNewProduct();
    } else {
      setActiveTab(id);
    }
    setMobileOpen(false);
  };

  return (
    <div className="h-screen bg-[#FAFAFC] text-[#09090B] flex flex-col font-sans overflow-hidden">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. RESPONSIVE TOP BAR                                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      <header className="h-16 bg-white border-b border-[#E4E4E7] px-3 sm:px-6 lg:px-8 flex items-center justify-between flex-shrink-0 z-30 shadow-xs">
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile Menu Hamburger Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-[#52525B] hover:text-[#09090B] hover:bg-[#F4F4F5] transition cursor-pointer"
            aria-label="Toggle Navigation Drawer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Back to Multi-App Hub */}
          <button
            onClick={onBackToHub}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#71717A] hover:text-[#09090B] hover:bg-[#F4F4F5] transition cursor-pointer"
            title="Return to Hub"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Hub</span>
          </button>

          <div className="h-5 w-px bg-[#E4E4E7] hidden sm:block" />

          {/* App Title & Badge */}
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xs sm:text-base text-[#09090B] tracking-tight truncate max-w-[140px] sm:max-w-none font-outfit">
              {isLabelMate ? 'LabelMate' : 'RecipeMate'}
            </span>
            <span
              className={`pill-badge text-[9px] sm:text-[10px] hidden xs:inline-flex ${
                isLabelMate ? 'pill-brand' : 'pill-success'
              }`}
            >
              {isLabelMate ? 'AUDIT' : 'R&D'}
            </span>
          </div>
        </div>

        {/* Top Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onOpenFeedbackModal && (
            <button
              onClick={onOpenFeedbackModal}
              className="btn-modern-secondary text-xs py-1.5 px-2.5 sm:px-3 flex items-center gap-1.5 cursor-pointer"
              title="Share Feedback"
            >
              <span className="text-amber-500">⭐️</span>
              <span className="hidden sm:inline">Feedback</span>
            </button>
          )}

          {isLabelMate ? (
            <button
              onClick={() => handleNavClick('form')}
              className="btn-modern-primary text-xs py-1.5 px-3 sm:px-4"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden xs:inline">New Audit</span>
            </button>
          ) : (
            <button
              onClick={() => handleNavClick('formulation')}
              className="btn-modern-primary bg-emerald-600 hover:bg-emerald-700 border-emerald-600 text-xs py-1.5 px-3 sm:px-4"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden xs:inline">New Recipe</span>
            </button>
          )}
        </div>
      </header>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. MOBILE DRAWER OVERLAY (Responsive Phone & Tablet)          */}
      {/* ───────────────────────────────────────────────────────────── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />

          {/* Drawer Sidebar */}
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl p-4 flex flex-col justify-between z-50 animate-fade-in border-r border-[#E4E4E7]">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7]">
                <span className="text-xs font-bold font-mono text-[#71717A] uppercase">Navigation</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg text-[#71717A] hover:bg-[#F4F4F5]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1">
                {currentNav.map((item) => {
                  const isActive = activeTab === item.id;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${
                        isActive
                          ? isLabelMate
                            ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200'
                            : 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200'
                          : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? (isLabelMate ? 'text-blue-600' : 'text-emerald-600') : 'text-[#71717A]'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E4E4E7]">
              <button
                onClick={onBackToHub}
                className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-[#F4F4F5] text-xs font-semibold text-[#09090B] hover:bg-[#E4E4E7]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Hub</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. BODY: FIXED DESKTOP SIDEBAR + INDEPENDENT SCROLL WORKSPACE */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Modern Fixed Stationary Sidebar (Desktop & Landscape Tablets) */}
        <aside className="hidden md:flex flex-col w-56 lg:w-64 bg-white border-r border-[#E4E4E7] p-3 sm:p-4 justify-between flex-shrink-0 h-full overflow-y-auto">
          <div className="space-y-1">
            <div className="text-[10px] font-mono font-bold text-[#A1A1AA] uppercase tracking-wider px-3 py-2">
              Workspace Navigation
            </div>
            {currentNav.map((item) => {
              const isActive = activeTab === item.id;
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${
                    isActive
                      ? isLabelMate
                        ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
                        : 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200 shadow-xs'
                      : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? (isLabelMate ? 'text-blue-600' : 'text-emerald-600') : 'text-[#71717A]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-3 rounded-xl bg-[#F4F4F5] border border-[#E4E4E7] text-[11px] text-[#71717A] space-y-1">
            <div className="font-bold text-[#18181B] flex items-center justify-between">
              <span>Status</span>
              <span className="text-emerald-600 font-mono text-[10px] uppercase font-bold">ONLINE</span>
            </div>
            <div className="text-[10px]">Deterministic Verification Engine</div>
          </div>
        </aside>

        {/* Main Content Workspace (Scrolls independently while sidebar stays 100% fixed) */}
        <main className="flex-1 min-w-0 p-3 sm:p-6 lg:p-8 overflow-y-auto h-full bg-[#FAFAFC]">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}

            {/* Embedded Corporate SaaS Responsive Footer */}
            <Footer
              onLaunchLabelMate={onLaunchLabelMate}
              onLaunchRecipeMate={onLaunchRecipeMate}
              onLaunchWorkspace={onLaunchWorkspace}
              onOpenFeedback={onOpenFeedbackModal ? () => onOpenFeedbackModal() : undefined}
            />
          </div>
        </main>
      </div>
    </div>
  );
};
