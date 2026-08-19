import React, { useState } from 'react';
import {
  CheckCircle2, AlertTriangle, ShieldCheck, Flame, Scale,
  Activity, X, Play, RefreshCw, Sparkles, ChevronRight
} from 'lucide-react';
import { runRecipeMateBenchmarkSuite, RecipeBenchmarkResult } from '../../lib/recipeBenchmark.test';

interface RecipeBenchmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RecipeBenchmarkModal: React.FC<RecipeBenchmarkModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [suiteResult, setSuiteResult] = useState<{
    allPassed: boolean;
    benchmarkScore: number;
    results: RecipeBenchmarkResult[];
  } | null>(() => runRecipeMateBenchmarkSuite());

  const [isRunning, setIsRunning] = useState(false);

  if (!isOpen) return null;

  const handleRerun = () => {
    setIsRunning(true);
    setTimeout(() => {
      setSuiteResult(runRecipeMateBenchmarkSuite());
      setIsRunning(false);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="pill-badge pill-brand font-mono text-[10px]">
                RECIPEMATE R&amp;D QA
              </span>
              <span className="pill-badge pill-success font-mono text-[10px]">
                5 RANDOMIZED BENCHMARKS
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              Recipe Macro Accuracy &amp; Benchmark Studio
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {suiteResult && (
            <>
              {/* Summary Bar */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-bold uppercase block">Benchmark Accuracy Score</span>
                  <div className="text-2xl font-black text-emerald-700 font-mono">
                    {suiteResult.benchmarkScore}% ACCURACY
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="pill-badge pill-success text-xs">
                    {suiteResult.results.filter(r => r.passed).length} / {suiteResult.results.length} PASSED
                  </span>
                </div>
              </div>

              {/* Individual Benchmark Scenarios */}
              <div className="space-y-3">
                {suiteResult.results.map((r, i) => (
                  <div
                    key={r.scenarioId}
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {r.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-600" />
                        )}
                        <span className="text-xs font-bold text-[#0F172A]">
                          {r.scenarioId}: {r.category}
                        </span>
                      </div>
                      <span className={`pill-badge text-[10px] ${r.passed ? 'pill-success' : 'pill-danger'}`}>
                        {r.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {r.details}
                    </p>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px] font-mono">
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Protein</span>
                        <span className="font-bold text-[#0F172A]">{r.computedProtein}g</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Added Sugar</span>
                        <span className="font-bold text-[#0F172A]">{r.computedSugar}g</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Calories</span>
                        <span className="font-bold text-[#0F172A]">{r.computedCalories} kcal</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={handleRerun}
            disabled={isRunning}
            className="btn-modern-secondary text-xs flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
            <span>Re-run Benchmark Suite</span>
          </button>

          <button
            onClick={onClose}
            className="btn-modern-primary text-xs"
          >
            Close Studio
          </button>
        </div>
      </div>
    </div>
  );
};
