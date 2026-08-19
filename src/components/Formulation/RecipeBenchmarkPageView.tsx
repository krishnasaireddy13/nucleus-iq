import React, { useState } from 'react';
import {
  CheckCircle2, AlertTriangle, ShieldCheck, Flame, Scale,
  Activity, Play, RefreshCw, Sparkles, ChevronRight, Check
} from 'lucide-react';
import { runRecipeMateBenchmarkSuite, RecipeBenchmarkResult } from '../../lib/recipeBenchmark.test';

export const RecipeBenchmarkPageView: React.FC = () => {
  const [suiteResult, setSuiteResult] = useState<{
    allPassed: boolean;
    benchmarkScore: number;
    results: RecipeBenchmarkResult[];
  } | null>(() => runRecipeMateBenchmarkSuite());

  const [isRunning, setIsRunning] = useState(false);

  const handleRerun = () => {
    setIsRunning(true);
    setTimeout(() => {
      setSuiteResult(runRecipeMateBenchmarkSuite());
      setIsRunning(false);
    }, 400);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto pb-12 text-[#0F172A]">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. CORPORATE BENCHMARK HEADER BANNER                          */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-6 sm:p-8 bg-white border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="pill-badge pill-brand font-mono text-[10px]">
                RECIPEMATE R&amp;D QA VERTICAL
              </span>
              <span className="pill-badge pill-success font-mono text-[10px]">
                100% ACCURACY TARGET
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-outfit flex items-center gap-2">
              <Activity className="w-6 h-6 text-blue-600" />
              Automated R&amp;D Formulation QA Benchmarks
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Deterministic verification across 5 isolated product classes, 4-4-9 macro balances, ICMR RDA thresholds, and edge cases.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <div>
                <div className="text-[10px] uppercase font-bold text-emerald-700">Accuracy Score</div>
                <div className="text-base font-extrabold text-emerald-900 font-mono">
                  {suiteResult ? `${suiteResult.benchmarkScore}% ACCURACY` : 'RUNNING...'}
                </div>
              </div>
            </div>

            <button
              onClick={handleRerun}
              disabled={isRunning}
              className="btn-modern-primary text-xs flex items-center gap-2 py-2 px-4 shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
              <span>{isRunning ? 'Verifying Math...' : 'Rerun Suite'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. BENCHMARK SCENARIO RESULTS BREAKDOWN                       */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4">
        {suiteResult?.results.map((r, idx) => (
          <div
            key={r.scenarioId}
            className={`modern-card p-5 sm:p-6 bg-white border transition-all ${
              r.passed ? 'border-slate-200 shadow-xs' : 'border-rose-200 bg-rose-50/20'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="pill-badge pill-neutral font-mono text-[10px]">
                    {r.scenarioId}
                  </span>
                  <span className="pill-badge pill-brand text-[10px]">
                    {r.category}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Benchmark #{idx + 1}: {r.details.split(':')[1]?.split('(')[0] || r.category}
                </h3>
              </div>

              <span
                className={`pill-badge font-mono text-xs font-bold ${
                  r.passed ? 'pill-success' : 'pill-danger'
                }`}
              >
                {r.passed ? 'PASS (100% ACCURACY)' : 'FAIL'}
              </span>
            </div>

            {/* Metric Comparison Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Computed Protein</span>
                <div className="text-xs font-mono font-bold text-slate-800">
                  {r.computedProtein} g
                </div>
                <span className="text-[9px] text-slate-500 font-mono">
                  Expected: {r.expectedProteinRange[0]} - {r.expectedProteinRange[1]}g
                </span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Computed Added Sugar</span>
                <div className="text-xs font-mono font-bold text-slate-800">
                  {r.computedSugar} g
                </div>
                <span className="text-[9px] text-slate-500 font-mono">
                  Expected: {r.expectedSugarRange[0]} - {r.expectedSugarRange[1]}g
                </span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Computed Energy</span>
                <div className="text-xs font-mono font-bold text-slate-800">
                  {r.computedCalories} kcal
                </div>
                <span className="text-[9px] text-slate-500 font-mono">
                  Expected: {r.expectedCaloriesRange[0]} - {r.expectedCaloriesRange[1]} kcal
                </span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">HFSS Warning Status</span>
                <div className="text-xs font-mono font-bold text-slate-800">
                  {r.hfssStatus}
                </div>
                <span className="text-[9px] text-emerald-600 font-bold">
                  Target: {r.expectedHFSSStatus}
                </span>
              </div>
            </div>

            {/* Details Footer */}
            <div className="pt-2 text-xs text-slate-600 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{r.details}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
