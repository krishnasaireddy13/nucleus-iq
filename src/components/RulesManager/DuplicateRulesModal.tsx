import React from 'react';
import { RegulatoryRule } from '../../types/fssai';
import { AlertTriangle, X, RefreshCw, PlusCircle, Check } from 'lucide-react';

interface DuplicateRulesModalProps {
  isOpen: boolean;
  duplicates: RegulatoryRule[];
  newRules: RegulatoryRule[];
  onClose: () => void;
  onOverwrite: () => void;
  onSkip: () => void;
}

export const DuplicateRulesModal: React.FC<DuplicateRulesModalProps> = ({
  isOpen,
  duplicates,
  newRules,
  onClose,
  onOverwrite,
  onSkip,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-outfit">Duplicate Rule IDs Detected</h3>
              <p className="text-xs text-slate-400">
                Found {duplicates.length} duplicate Rule ID(s) in your Excel file.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs space-y-2">
            <span className="text-amber-400 font-bold block">Duplicate Rule Codes in Excel:</span>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {duplicates.map((d) => (
                <span key={d.ruleCode} className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[11px]">
                  {d.ruleCode}
                </span>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-300">
            How would you like to handle these duplicate rules when importing to the database?
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-all"
          >
            Cancel
          </button>

          <button
            onClick={onSkip}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs border border-cyan-500/30 transition-all flex items-center justify-center space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Skip Duplicates ({newRules.length} New Only)</span>
          </button>

          <button
            onClick={onOverwrite}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Overwrite All Duplicates</span>
          </button>
        </div>
      </div>
    </div>
  );
};
