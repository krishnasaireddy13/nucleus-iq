import React from 'react';
import {
  ShieldCheck, ChevronUp, Layers, BookOpen,
  Scale, CheckCircle2, Cpu, MessageSquare, Lock, FlaskConical, ExternalLink
} from 'lucide-react';
import { Logo } from './Logo';

interface FooterProps {
  onLaunchLabelMate?: () => void;
  onLaunchRecipeMate?: () => void;
  onLaunchWorkspace?: () => void;
  onOpenFeedback?: (appType: 'labelmate' | 'recipe_mate') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onLaunchLabelMate,
  onLaunchRecipeMate,
  onLaunchWorkspace,
  onOpenFeedback,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-16 sm:mt-24 border-t border-slate-200 bg-white text-slate-600 font-sans">
      {/* Top Accent Gradient Line */}
      <div className="h-[3px] w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 space-y-10">
        {/* Main Footer Grid (Balanced 4-Column Layout) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1 & 2: Brand Information */}
          <div className="sm:col-span-2 space-y-3.5">
            <div className="flex items-center gap-2">
              <Logo size="md" />
            </div>

            <p className="text-xs text-slate-500 leading-relaxed max-w-md">
              All-India Food Label &amp; Recipe Regulatory Intelligence Engine. Engineered in strict compliance with the Food Safety and Standards (Labelling and Display) Regulations, 2020, ICMR-NIN 2024 Dietary Guidelines, and Legal Metrology rules.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-mono font-bold">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                <span>2,846+ Verified Rules</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>159 Attributes</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-mono font-bold">
                <span>Build v0.1</span>
              </div>
            </div>
          </div>

          {/* Col 3: Product Applications */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5 font-mono">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              <span>SaaS Modules</span>
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={onLaunchLabelMate}
                  className="hover:text-blue-600 transition-colors cursor-pointer text-left flex items-center gap-1.5 text-slate-600 font-medium"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>LabelMate Audit AI</span>
                </button>
              </li>
              <li>
                <button
                  onClick={onLaunchRecipeMate}
                  className="hover:text-emerald-600 transition-colors cursor-pointer text-left flex items-center gap-1.5 text-slate-600 font-medium"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
                  <span>RecipeMate Formulator</span>
                </button>
              </li>
              <li>
                <button
                  onClick={onLaunchWorkspace}
                  className="hover:text-indigo-600 transition-colors cursor-pointer text-left flex items-center gap-1.5 text-slate-600 font-medium"
                >
                  <Lock className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Team Workspace Console</span>
                </button>
              </li>
              {onOpenFeedback && (
                <li>
                  <button
                    onClick={() => onOpenFeedback('labelmate')}
                    className="hover:text-amber-600 transition-colors cursor-pointer text-left flex items-center gap-1.5 text-slate-600 font-medium"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
                    <span>Give Feedback &amp; Ideas</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 4: Statutory Frameworks */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5 font-mono">
              <Scale className="w-3.5 h-3.5 text-indigo-600" />
              <span>Statutory Mandates</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>FSS (Labelling &amp; Display) 2020</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>FSS (Advertising &amp; Claims) 2018</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>Legal Metrology Packaged 2011</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>ICMR-NIN Dietary RDA 2024</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Back to Top */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 text-center sm:text-left flex-wrap">
            <span>&copy; {new Date().getFullYear()} Nucleus IQ Regulatory Intelligence Suite.</span>
            <span className="hidden sm:inline">&bull;</span>
            <span>All statutory algorithms align with Official Gazette notifications of FSSAI.</span>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            {onOpenFeedback && (
              <button
                onClick={() => onOpenFeedback('labelmate')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
              >
                Feedback &amp; Improvements
              </button>
            )}

            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer text-xs font-semibold"
              title="Back to Top"
            >
              <span>Back to Top</span>
              <ChevronUp className="w-3.5 h-3.5 text-slate-600" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
