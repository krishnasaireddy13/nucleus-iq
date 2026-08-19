import React, { useState } from 'react';
import {
  TrendingDown, DollarSign, CheckCircle2, AlertOctagon,
  Scale, Sliders, ShieldCheck, Sparkles, Layers, ArrowRight
} from 'lucide-react';
import { COMPOSITIONAL_STANDARDS } from '../../data/compositionalStandardsData';
import { CompositionalStandard } from '../../types/formulation';

export const CostOptimizerView: React.FC = () => {
  const [selectedStandardId, setSelectedStandardId] = useState<string>(COMPOSITIONAL_STANDARDS[0].id);

  // Optimizer interactive state simulation
  const [fruitPulpPercent, setFruitPulpPercent] = useState<number>(12.0); // RTS standard is min 10%
  const [brixLevel, setBrixLevel] = useState<number>(11.5);
  const [milkFatPercent, setMilkFatPercent] = useState<number>(10.5); // Standard ice cream min 10%
  const [cocoaSolidsPercent, setCocoaSolidsPercent] = useState<number>(36.0); // Dark choc min 35%
  const [batchVolumeKg, setBatchVolumeKg] = useState<number>(1000);

  const standard = COMPOSITIONAL_STANDARDS.find((s) => s.id === selectedStandardId) || COMPOSITIONAL_STANDARDS[0];

  // Cost calculations
  const pulpCostPerKg = 140; // Alphonso pulp ₹140/kg
  const sugarCostPerKg = 42;
  const baseWaterCostPerKg = 1.0;

  let currentActualValue = fruitPulpPercent;
  let requiredMin = 10.0;
  let unit = '% w/w';
  let ingredientCostPerLitre = ((fruitPulpPercent / 100) * pulpCostPerKg) + ((brixLevel / 100) * sugarCostPerKg) + baseWaterCostPerKg;

  if (standard.id.includes('ice_cream')) {
    currentActualValue = milkFatPercent;
    requiredMin = standard.parameters[0].minRequirement || 10.0;
    unit = '% w/w';
    ingredientCostPerLitre = (milkFatPercent * 5.2) + 28; // Dairy mix model
  } else if (standard.id.includes('chocolate')) {
    currentActualValue = cocoaSolidsPercent;
    requiredMin = standard.parameters[0].minRequirement || 35.0;
    unit = '% w/w';
    ingredientCostPerLitre = (cocoaSolidsPercent * 8.5) + 60;
  }

  const isCompliant = currentActualValue >= requiredMin;
  const marginPercent = +(((currentActualValue - requiredMin) / requiredMin) * 100).toFixed(1);

  // Optimized target (just above legal minimum with 5% safety cushion)
  const optimalPulp = requiredMin * 1.05;
  const optimalCostPerLitre = standard.id.includes('fruit')
    ? ((optimalPulp / 100) * pulpCostPerKg) + ((brixLevel / 100) * sugarCostPerKg) + baseWaterCostPerKg
    : ingredientCostPerLitre * 0.92;

  const costDifferencePerLitre = +(ingredientCostPerLitre - optimalCostPerLitre).toFixed(2);
  const potentialSavingsBatch = +(costDifferencePerLitre * batchVolumeKg).toFixed(2);

  return (
    <div className="space-y-6 text-slate-900">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. COMPOSITIONAL STANDARD SELECTOR & CONTROLS                 */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="enterprise-card p-5 sm:p-6 bg-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-5 h-5 text-sky-600" />
              Cost vs. Compliance Compositional Optimizer
            </h3>
            <p className="text-xs text-slate-500">
              Balances raw material recipe costs against statutory minimum compositional standards.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded border border-slate-200">
            <span className="text-xs text-slate-600 font-medium">Batch Size:</span>
            <input
              type="number"
              value={batchVolumeKg}
              onChange={(e) => setBatchVolumeKg(parseFloat(e.target.value) || 1000)}
              className="w-20 px-2 py-0.5 text-xs font-mono font-bold text-slate-900 bg-white rounded border border-slate-300"
            />
            <span className="text-xs text-slate-500 font-mono">kg/L</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-slate-100">
          <div className="md:col-span-6 space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Select Statutory Food Standard
            </label>
            <select
              value={selectedStandardId}
              onChange={(e) => setSelectedStandardId(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded bg-white text-slate-900 border border-slate-300 focus:border-sky-500 focus:outline-none"
            >
              {COMPOSITIONAL_STANDARDS.map((std) => (
                <option key={std.id} value={std.id}>
                  {std.productTypeName} ({std.fcsCode})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-6 space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              FSSAI Legal Regulations Reference
            </label>
            <div className="text-xs font-mono px-3 py-2 rounded bg-slate-50 text-slate-700 border border-slate-200 line-clamp-1">
              {standard.regulationsReference}
            </div>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. REAL-TIME COMPOSITION SIMULATOR SLIDERS                   */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders Card */}
        <div className="lg:col-span-6 enterprise-card p-5 bg-white space-y-4">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-600" />
            Recipe Formulation Sliders
          </h4>

          {standard.id.includes('fruit') ? (
            <div className="space-y-4">
              <div className="space-y-2 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 font-semibold">Fruit Pulp / Juice Content %:</span>
                  <span className="font-mono font-bold text-sky-700 text-sm">{fruitPulpPercent}%</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="50"
                  step="0.5"
                  value={fruitPulpPercent}
                  onChange={(e) => setFruitPulpPercent(parseFloat(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-2 bg-slate-200 rounded"
                />
                <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                  <span className="text-red-600 font-bold">Min Legal: {requiredMin}%</span>
                  <span>Safety Margin: {marginPercent > 0 ? `+${marginPercent}%` : `${marginPercent}%`}</span>
                </div>
              </div>

              <div className="space-y-2 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 font-semibold">Total Soluble Solids (°Brix):</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{brixLevel} °Bx</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="25"
                  step="0.5"
                  value={brixLevel}
                  onChange={(e) => setBrixLevel(parseFloat(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-2 bg-slate-200 rounded"
                />
                <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                  <span className="text-emerald-700">Min Standard: 10.0 °Bx</span>
                  <span>Refractive Density Balance</span>
                </div>
              </div>
            </div>
          ) : standard.id.includes('ice_cream') ? (
            <div className="space-y-4">
              <div className="space-y-2 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 font-semibold">Milk Fat Content %:</span>
                  <span className="font-mono font-bold text-sky-700 text-sm">{milkFatPercent}%</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  step="0.2"
                  value={milkFatPercent}
                  onChange={(e) => setMilkFatPercent(parseFloat(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-2 bg-slate-200 rounded"
                />
                <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                  <span className="text-red-600 font-bold">Min Legal: {requiredMin}%</span>
                  <span>Safety Margin: {marginPercent > 0 ? `+${marginPercent}%` : `${marginPercent}%`}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 font-semibold">Cocoa Solids Content %:</span>
                  <span className="font-mono font-bold text-sky-700 text-sm">{cocoaSolidsPercent}%</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="85"
                  step="1"
                  value={cocoaSolidsPercent}
                  onChange={(e) => setCocoaSolidsPercent(parseFloat(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer h-2 bg-slate-200 rounded"
                />
                <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                  <span className="text-red-600 font-bold">Min Legal: {requiredMin}%</span>
                  <span>Safety Margin: {marginPercent > 0 ? `+${marginPercent}%` : `${marginPercent}%`}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Real-Time Cost vs Compliance Radar */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className={`enterprise-card p-5 border-l-4 ${
              isCompliant
                ? 'border-l-emerald-600 bg-emerald-50/30'
                : 'border-l-red-600 bg-red-50/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {isCompliant ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <AlertOctagon className="w-5 h-5 text-red-600" />
                )}
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {isCompliant ? 'COMPOSITIONAL COMPLIANCE: VALID' : 'STATUTORY COMPOSITION VIOLATION'}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {isCompliant
                      ? `Meets statutory minimum of ${requiredMin}${unit}`
                      : `Dips below legal minimum of ${requiredMin}${unit}! Product cannot be legally distributed.`}
                  </p>
                </div>
              </div>
              <span
                className={`badge-corporate ${
                  isCompliant ? 'badge-success' : 'badge-danger'
                }`}
              >
                {isCompliant ? 'LEGAL' : 'VIOLATION'}
              </span>
            </div>

            {/* Cost & Savings Summary Box */}
            <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-200 font-mono">
              <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs">
                <div className="text-[10px] text-slate-500 uppercase font-bold">Current Raw Cost</div>
                <div className="text-base font-bold text-slate-900">₹{ingredientCostPerLitre.toFixed(2)} / kg</div>
                <div className="text-[10px] text-slate-400">Batch: ₹{(ingredientCostPerLitre * batchVolumeKg).toFixed(0)}</div>
              </div>

              <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs">
                <div className="text-[10px] text-emerald-700 uppercase font-bold">Cost Optimized</div>
                <div className="text-base font-bold text-emerald-700">₹{optimalCostPerLitre.toFixed(2)} / kg</div>
                <div className="text-[10px] text-emerald-600">Batch: ₹{(optimalCostPerLitre * batchVolumeKg).toFixed(0)}</div>
              </div>
            </div>

            {costDifferencePerLitre > 0 && isCompliant && (
              <div className="mt-3 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  Potential Recipe Optimization Savings:
                </span>
                <span className="font-mono font-bold text-emerald-700">
                  ₹{potentialSavingsBatch.toLocaleString()} / batch
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
