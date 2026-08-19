import React from 'react';
import {
  ShieldCheck, ChevronUp, Layers, BookOpen,
  Scale, CheckCircle2, Cpu
} from 'lucide-react';
import { Logo } from './Logo';
import { ActiveTabType } from './Header';

interface FooterProps {
  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;
  onOpenApiKeyModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  activeTab,
  setActiveTab,
  onOpenApiKeyModal,
}) => {
  const handleNavigate = (tab: ActiveTabType) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-slate-950/90 backdrop-blur-xl text-slate-400">
      {/* Top Accent Gradient Line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 space-y-12">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Col 1 & 2: Brand Information */}
          <div className="lg:col-span-2 space-y-4">
            <div onClick={() => handleNavigate('home')} className="cursor-pointer inline-block">
              <Logo size="md" />
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Enterprise Food Label &amp; Recipe Regulatory Compliance Engine. Built in strict accordance with the Food Safety and Standards (Labelling and Display) Regulations, 2020 and subsequent amendments.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>1,965 FSSAI Rules Loaded</span>
              </div>
            </div>
          </div>

          {/* Col 3: Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>Navigation</span>
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => handleNavigate('home')}
                  className={`hover:text-white transition-colors cursor-pointer text-left block w-full ${
                    activeTab === 'home' ? 'text-emerald-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  Home Overview
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavigate('dashboard')}
                  className={`hover:text-white transition-colors cursor-pointer text-left block w-full ${
                    activeTab === 'dashboard' ? 'text-emerald-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  Audit Dashboard
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavigate('form')}
                  className={`hover:text-white transition-colors cursor-pointer text-left block w-full ${
                    activeTab === 'form' ? 'text-emerald-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  Product Label Entry
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavigate('scan')}
                  className={`hover:text-white transition-colors cursor-pointer text-left block w-full ${
                    activeTab === 'scan' ? 'text-emerald-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  Scan Label Artwork
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavigate('about')}
                  className={`hover:text-white transition-colors cursor-pointer text-left block w-full ${
                    activeTab === 'about' ? 'text-emerald-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  About Nucleus IQ Platform
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavigate('rules')}
                  className={`hover:text-white transition-colors cursor-pointer text-left block w-full ${
                    activeTab === 'rules' ? 'text-emerald-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  Dynamic Rule Manager
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavigate('help')}
                  className={`hover:text-white transition-colors cursor-pointer text-left block w-full ${
                    activeTab === 'help' ? 'text-emerald-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  Statutory Help &amp; Reference Guide
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Statutory Frameworks */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-cyan-400" />
              <span>Statutory Frameworks</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span>FSS (Labelling &amp; Display) 2020</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span>FSS (Advertising &amp; Claims) 2018</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span>Legal Metrology (Packaged) 2011</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span>Food Safety &amp; Standards Act, 2006</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span>IN-FCS 16 Category Taxonomy</span>
              </li>
            </ul>
          </div>

          {/* Col 5: Engine Intelligence (Straight Aligned List) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-violet-400" />
              <span>Engine Intelligence</span>
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center justify-between border-b border-white/[0.04] pb-1.5">
                <span className="text-slate-400">Rules Evaluated</span>
                <span className="font-bold text-emerald-400 font-mono">1,965+ Rules</span>
              </li>
              <li className="flex items-center justify-between border-b border-white/[0.04] pb-1.5">
                <span className="text-slate-400">Attributes Tracked</span>
                <span className="font-bold text-cyan-400 font-mono">114 Master</span>
              </li>
              <li className="flex items-center justify-between border-b border-white/[0.04] pb-1.5">
                <span className="text-slate-400">Engine Version</span>
                <span className="font-bold text-slate-200 font-mono">v3.0.4 FSSAI</span>
              </li>
              <li className="flex items-center justify-between border-b border-white/[0.04] pb-1.5">
                <span className="text-slate-400">Execution Mode</span>
                <span className="font-bold text-slate-200 font-mono">Deterministic</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-slate-400">Data Privacy</span>
                <span className="font-bold text-emerald-400 font-mono">100% Client-Side</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Back to Top */}
        <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 text-center sm:text-left flex-wrap">
            <span>&copy; {new Date().getFullYear()} Nucleus IQ Regulatory Intelligence Platform.</span>
            <span className="hidden sm:inline">&bull;</span>
            <span>All statutory algorithms align with Official Gazette notifications of FSSAI.</span>
          </div>

          <div className="flex items-center gap-4 flex-shrink-0">
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/[0.08] transition-all cursor-pointer text-xs font-medium"
              title="Back to Top"
            >
              <span>Back to Top</span>
              <ChevronUp className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
