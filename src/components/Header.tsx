import React, { useState } from 'react';
import {
  Sparkles, Layers, PlusCircle, ScanLine, BookOpen,
  Home as HomeIcon, HelpCircle, Info, Menu, X, ChevronRight,
  ShieldCheck, Cpu, FlaskConical, Zap
} from 'lucide-react';
import { getStoredGeminiApiKey } from '../lib/aiExplainer';
import { Logo } from './Logo';

export type ActiveTabType =
  | 'home'
  | 'dashboard'
  | 'formulation'
  | 'icmr'
  | 'benchmarks'
  | 'form'
  | 'scan'
  | 'rules'
  | 'add-rule'
  | 'edit-attribute'
  | 'edit-category'
  | 'edit-module'
  | 'help'
  | 'about';

interface HeaderProps {
  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;
  onOpenApiKeyModal: () => void;
  onNewProduct: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenApiKeyModal,
  onNewProduct,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const hasApiKey = Boolean(getStoredGeminiApiKey());

  const navItems = [
    { id: 'home'        as ActiveTabType, label: 'Overview',        Icon: HomeIcon,     accent: 'emerald' },
    { id: 'dashboard'   as ActiveTabType, label: 'Audit Dossier',   Icon: Layers,       accent: 'violet' },
    { id: 'formulation' as ActiveTabType, label: 'Recipe & R&D',    Icon: FlaskConical, accent: 'teal' },
    { id: 'form'        as ActiveTabType, label: 'New Audit',       Icon: PlusCircle,   accent: 'emerald' },
    { id: 'scan'        as ActiveTabType, label: 'Vision OCR',      Icon: ScanLine,     accent: 'amber' },
    { id: 'rules'       as ActiveTabType, label: 'Law Matrix',      Icon: BookOpen,     accent: 'cyan' },
    { id: 'about'       as ActiveTabType, label: 'Authorities',     Icon: ShieldCheck,  accent: 'emerald' },
    { id: 'help'        as ActiveTabType, label: 'Docs',            Icon: HelpCircle,   accent: 'violet' },
  ];

  const handleNavClick = (id: ActiveTabType) => {
    if (id === 'form') {
      onNewProduct();
    } else {
      setActiveTab(id);
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/[0.08] shadow-[0_12px_40px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[70px] sm:h-[76px] gap-4">

          {/* SaaS Logo Brand */}
          <div className="flex items-center gap-3 flex-shrink-0 cursor-pointer" onClick={() => handleNavClick('home')}>
            <Logo size="md" />
            <div className="hidden xl:flex items-center gap-2 pl-3 border-l border-white/10">
              <span className="saas-badge bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ENTERPRISE V2.4
              </span>
            </div>
          </div>

          {/* Desktop SaaS Navigation Bar */}
          <nav className="hidden lg:flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-950/70 border border-white/[0.06] shadow-inner">
            {navItems.map(({ id, label, Icon, accent }) => {
              const isActive = activeTab === id || (id === 'rules' && activeTab === 'add-rule');

              return (
                <button
                  key={id}
                  onClick={() => handleNavClick(id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40 shadow-glow-emerald'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action: AI Status & Fast Trigger */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenApiKeyModal}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold border transition-all cursor-pointer ${
                hasApiKey
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-slate-800/80 text-slate-300 border-white/10 hover:border-emerald-500/30'
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>{hasApiKey ? 'LLM ACTIVE' : 'LOCAL ENGINE'}</span>
            </button>

            <button
              onClick={() => handleNavClick('form')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:scale-[1.02] active:scale-95 shadow-glow-emerald transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">New Audit</span>
            </button>

            {/* Mobile Hamburger Toggle */}
            <div className="flex lg:hidden items-center">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-900 text-slate-200 border border-white/10"
                aria-label="Toggle Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5 text-emerald-400" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-slate-950/98 backdrop-blur-2xl px-4 py-4 space-y-2 animate-fade-in shadow-2xl">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => handleNavClick(id)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-900/80 text-slate-300 border border-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 text-emerald-400" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
