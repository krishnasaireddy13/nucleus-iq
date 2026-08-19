import React from 'react';
import {
  Flame, Activity, ShieldAlert, CheckCircle2, AlertTriangle,
  Zap, PieChart, HeartPulse, Sparkles, TrendingUp
} from 'lucide-react';
import { CalculatedNutritionPer100g, HFSSScoreReport, ClaimValidationResult } from '../../types/formulation';

interface NutritionAndHFSSPanelProps {
  nutrition: CalculatedNutritionPer100g;
  hfss: HFSSScoreReport;
  claims: ClaimValidationResult[];
  isLiquid: boolean;
  servingSizeG: number;
}

export const NutritionAndHFSSPanel: React.FC<NutritionAndHFSSPanelProps> = ({
  nutrition,
  hfss,
  claims,
  isLiquid,
  servingSizeG,
}) => {
  const unitLabel = isLiquid ? 'per 100ml' : 'per 100g';

  return (
    <div className="space-y-6 text-[#0F172A]">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. HFSS FRONT-OF-PACK WARNING SUMMARY RADAR                  */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div
        className={`modern-card p-4 sm:p-5 border-l-4 ${
          hfss.isHFSS ? 'border-l-red-600 bg-red-50/40' : 'border-l-emerald-600 bg-emerald-50/40'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div
              className={`p-2.5 rounded-xl ${
                hfss.isHFSS ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {hfss.isHFSS ? <ShieldAlert className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-bold text-[#0F172A]">
                  {hfss.isHFSS
                    ? 'FSSAI FOPL Status: HFSS WARNING REQUIRED'
                    : 'FSSAI FOPL Status: HFSS EXEMPT (CLEAN LABEL)'}
                </h4>
                <span
                  className={`pill-badge ${
                    hfss.isHFSS ? 'pill-danger' : 'pill-success'
                  }`}
                >
                  {hfss.isHFSS ? 'RED OCTAGON' : 'CLEAN LABEL'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {hfss.isHFSS
                  ? 'Exceeds statutory threshold limits for Sodium, Added Sugars, or Fats.'
                  : 'All macros strictly within recommended daily intake parameters.'}
              </p>
            </div>
          </div>
        </div>

        {/* 4 HFSS Threshold Meters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-4 border-t border-slate-200">
          {/* Sodium */}
          <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1 shadow-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Sodium</span>
              <span className="font-mono font-bold text-slate-700">Max {hfss.sodiumAlert.threshold}mg</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs sm:text-sm font-bold font-mono text-[#0F172A]">{nutrition.sodiumMg} mg</span>
              <span className={`pill-badge text-[9px] py-0 px-1.5 ${hfss.sodiumAlert.isHigh ? 'pill-danger' : 'pill-success'}`}>
                {hfss.sodiumAlert.isHigh ? 'HIGH' : 'PASS'}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${hfss.sodiumAlert.isHigh ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(100, (nutrition.sodiumMg / (hfss.sodiumAlert.threshold * 1.5)) * 100)}%` }}
              />
            </div>
          </div>

          {/* Added Sugars */}
          <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1 shadow-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Added Sugars</span>
              <span className="font-mono font-bold text-slate-700">Max {hfss.sugarAlert.threshold}g</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs sm:text-sm font-bold font-mono text-[#0F172A]">{nutrition.addedSugarsG} g</span>
              <span className={`pill-badge text-[9px] py-0 px-1.5 ${hfss.sugarAlert.isHigh ? 'pill-danger' : 'pill-success'}`}>
                {hfss.sugarAlert.isHigh ? 'HIGH' : 'PASS'}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${hfss.sugarAlert.isHigh ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(100, (nutrition.addedSugarsG / (hfss.sugarAlert.threshold * 1.5)) * 100)}%` }}
              />
            </div>
          </div>

          {/* Sat Fat */}
          <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1 shadow-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Sat Fat</span>
              <span className="font-mono font-bold text-slate-700">Max {hfss.satFatAlert.threshold}g</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs sm:text-sm font-bold font-mono text-[#0F172A]">{nutrition.saturatedFatG} g</span>
              <span className={`pill-badge text-[9px] py-0 px-1.5 ${hfss.satFatAlert.isHigh ? 'pill-danger' : 'pill-success'}`}>
                {hfss.satFatAlert.isHigh ? 'HIGH' : 'PASS'}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${hfss.satFatAlert.isHigh ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(100, (nutrition.saturatedFatG / (hfss.satFatAlert.threshold * 1.5)) * 100)}%` }}
              />
            </div>
          </div>

          {/* Trans Fat */}
          <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1 shadow-xs">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Trans Fat</span>
              <span className="font-mono font-bold text-slate-700">Max {hfss.transFatAlert.threshold}g</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs sm:text-sm font-bold font-mono text-[#0F172A]">{nutrition.transFatG} g</span>
              <span className={`pill-badge text-[9px] py-0 px-1.5 ${hfss.transFatAlert.isHigh ? 'pill-danger' : 'pill-success'}`}>
                {hfss.transFatAlert.isHigh ? 'HIGH' : 'PASS'}
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${hfss.transFatAlert.isHigh ? 'bg-red-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(100, (nutrition.transFatG / 0.5) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. STATUTORY NUTRITION FACTS & ICMR-NIN RDA % PANEL           */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Nutrition Facts Table */}
        <div className="lg:col-span-7 modern-card p-4 sm:p-5 bg-white space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h4 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                Finished Nutritional Facts
              </h4>
              <p className="text-xs text-slate-500">
                4-4-9 Macro Balance &amp; ICMR-NIN RDA % ({servingSizeG}g Serving)
              </p>
            </div>
            <div className="text-right font-mono">
              <div className="text-base sm:text-lg font-bold text-[#0F172A]">{nutrition.energyKcal} kcal</div>
              <div className="text-[10px] text-slate-500 uppercase font-bold">{unitLabel}</div>
            </div>
          </div>

          {/* Responsive Mobile Nutrition Summary (<640px) */}
          <div className="block sm:hidden space-y-2">
            {[
              { label: 'Energy (4-4-9)', per100: `${nutrition.energyKcal} kcal`, perServe: `${nutrition.servingEnergyKcal} kcal`, rda: `${nutrition.rdaPercentages.energy}%`, highlight: true },
              { label: 'Protein', per100: `${nutrition.proteinG} g`, perServe: `${nutrition.servingProteinG} g`, rda: `${nutrition.rdaPercentages.protein}%` },
              { label: 'Carbohydrates', per100: `${nutrition.carbohydratesG} g`, perServe: `${nutrition.servingCarbsG} g`, rda: '-' },
              { label: 'Added Sugars', per100: `${nutrition.addedSugarsG} g`, perServe: `${nutrition.servingAddedSugarG} g`, rda: `${nutrition.rdaPercentages.addedSugar}%`, warning: true },
              { label: 'Total Fat', per100: `${nutrition.totalFatG} g`, perServe: `${nutrition.servingTotalFatG} g`, rda: `${nutrition.rdaPercentages.totalFat}%` },
              { label: 'Saturated Fat', per100: `${nutrition.saturatedFatG} g`, perServe: `${nutrition.servingSatFatG} g`, rda: `${nutrition.rdaPercentages.saturatedFat}%` },
              { label: 'Sodium', per100: `${nutrition.sodiumMg} mg`, perServe: `${nutrition.servingSodiumMg} mg`, rda: `${nutrition.rdaPercentages.sodium}%` },
            ].map((row, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-lg border flex items-center justify-between text-xs ${
                  row.warning
                    ? 'bg-amber-50/70 border-amber-200'
                    : row.highlight
                    ? 'bg-blue-50/70 border-blue-200 font-bold'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="font-semibold text-[#0F172A]">{row.label}</div>
                <div className="text-right font-mono">
                  <div className="font-bold text-[#0F172A]">{row.per100}</div>
                  <div className="text-[10px] text-blue-700 font-bold">{row.rda} RDA</div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & Tablet Table (>=640px) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-600">
                  <th className="py-2.5 px-2">Nutritional Parameter</th>
                  <th className="py-2.5 px-2 font-mono text-right">{unitLabel}</th>
                  <th className="py-2.5 px-2 font-mono text-right">Per Serve ({servingSizeG}g)</th>
                  <th className="py-2.5 px-2 font-mono text-right text-blue-700">ICMR RDA %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                <tr className="font-semibold bg-slate-50">
                  <td className="py-2 px-2 text-[#0F172A]">Energy (Macro 4-4-9)</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.energyKcal} kcal</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.servingEnergyKcal} kcal</td>
                  <td className="py-2 px-2 text-right font-mono text-blue-700 font-bold">{nutrition.rdaPercentages.energy}%</td>
                </tr>
                <tr>
                  <td className="py-2 px-2 text-[#0F172A] font-medium">Protein</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.proteinG} g</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.servingProteinG} g</td>
                  <td className="py-2 px-2 text-right font-mono text-blue-700 font-bold">{nutrition.rdaPercentages.protein}%</td>
                </tr>
                <tr>
                  <td className="py-2 px-2 text-[#0F172A] font-medium">Total Carbohydrates</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.carbohydratesG} g</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.servingCarbsG} g</td>
                  <td className="py-2 px-2 text-right font-mono text-slate-400">-</td>
                </tr>
                <tr className="bg-amber-50/60 text-amber-900">
                  <td className="py-1.5 px-2 pl-6 font-semibold text-amber-800">Added Sugars</td>
                  <td className="py-1.5 px-2 text-right font-mono">{nutrition.addedSugarsG} g</td>
                  <td className="py-1.5 px-2 text-right font-mono">{nutrition.servingAddedSugarG} g</td>
                  <td className="py-1.5 px-2 text-right font-mono font-bold text-amber-700">{nutrition.rdaPercentages.addedSugar}%</td>
                </tr>
                <tr>
                  <td className="py-2 px-2 text-[#0F172A] font-medium">Total Fat</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.totalFatG} g</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.servingTotalFatG} g</td>
                  <td className="py-2 px-2 text-right font-mono text-blue-700 font-bold">{nutrition.rdaPercentages.totalFat}%</td>
                </tr>
                <tr>
                  <td className="py-2 px-2 text-[#0F172A] font-medium">Sodium</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.sodiumMg} mg</td>
                  <td className="py-2 px-2 text-right font-mono">{nutrition.servingSodiumMg} mg</td>
                  <td className="py-2 px-2 text-right font-mono text-blue-700 font-bold">{nutrition.rdaPercentages.sodium}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Statutory Marketing Claims Panel */}
        <div className="lg:col-span-5 modern-card p-4 sm:p-5 bg-white space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h4 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Statutory Claim Clearance
            </h4>
            <span className="pill-badge pill-success text-[10px]">
              {claims.filter((c) => c.status === 'ELIGIBLE').length} ELIGIBLE
            </span>
          </div>

          <div className="space-y-2.5">
            {claims.map((claim, idx) => {
              const isEligible = claim.status === 'ELIGIBLE';
              return (
                <div
                  key={claim.claimId || idx}
                  className={`p-3 rounded-xl border space-y-1 ${
                    isEligible ? 'bg-[#ECFDF5] border-[#A7F3D0]' : 'bg-[#FEF2F2] border-[#FECACA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-[#0F172A]">{claim.claimTitle}</span>
                    <span className={`pill-badge text-[9px] py-0 px-1.5 ${isEligible ? 'pill-success' : 'pill-danger'}`}>
                      {claim.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{claim.statutoryCriteria}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
