import React from 'react';
import {
  HeartPulse, Activity, BookOpen, ShieldCheck, Flame,
  Download, Sparkles, Scale, Info, CheckCircle2, ChevronRight
} from 'lucide-react';
import { ICMR_NIN_2024_RDA } from '../../lib/recipeCalculators';

export const ICMRSpecsView: React.FC = () => {
  const specsList = [
    { nutrient: 'Energy', rda: `${ICMR_NIN_2024_RDA.ENERGY_KCAL} kcal`, unit: 'kcal/day', note: 'Based on moderate physical activity reference adult diet' },
    { nutrient: 'Protein', rda: `${ICMR_NIN_2024_RDA.PROTEIN_G} g`, unit: 'g/day', note: '0.83g per kg body weight standard reference protein (54g/day)' },
    { nutrient: 'Added Sugars', rda: `< ${ICMR_NIN_2024_RDA.ADDED_SUGARS_G} g`, unit: 'g/day', note: 'WHO/ICMR threshold: Max 5% to 10% of total dietary energy' },
    { nutrient: 'Total Fat', rda: `${ICMR_NIN_2024_RDA.TOTAL_FAT_G} g`, unit: 'g/day', note: 'Maximum 30% of total dietary energy intake (67g/day)' },
    { nutrient: 'Saturated Fat', rda: `< ${ICMR_NIN_2024_RDA.SATURATED_FAT_G} g`, unit: 'g/day', note: 'Strictly less than 10% of total dietary energy (20g/day)' },
    { nutrient: 'Trans Fat', rda: `< ${ICMR_NIN_2024_RDA.TRANS_FAT_MAX_G} g`, unit: 'g/day', note: 'FSSAI limit: < 0.2g per 100g/100ml for "Trans-Fat Free" claim' },
    { nutrient: 'Sodium', rda: `< ${ICMR_NIN_2024_RDA.SODIUM_MG} mg`, unit: 'mg/day', note: 'Equivalent to 5g of table salt (NaCl) per day max' },
    { nutrient: 'Dietary Fiber', rda: `${ICMR_NIN_2024_RDA.DIETARY_FIBER_G} g`, unit: 'g/day', note: 'Recommended minimum daily intake for adult population' },
    { nutrient: 'Calcium', rda: `${ICMR_NIN_2024_RDA.CALCIUM_MG} mg`, unit: 'mg/day', note: 'Bone density mineralization statutory reference' },
    { nutrient: 'Iron', rda: `${ICMR_NIN_2024_RDA.IRON_MG} mg`, unit: 'mg/day', note: 'Adult reference statutory iron allowance' },
  ];

  return (
    <div className="space-y-6 text-[#0F172A] animate-fade-in pb-12">
      {/* Header */}
      <div className="modern-card p-6 sm:p-8 bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <span className="pill-badge pill-brand font-mono text-[10px]">
            ICMR-NIN 2024 &amp; CODEX ALIMENTARIUS
          </span>
          <span className="pill-badge pill-success font-mono text-[10px]">
            OFFICIAL REFERENCE
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2 font-outfit">
          <HeartPulse className="w-6 h-6 text-blue-600" />
          ICMR-NIN 2024 RDA &amp; Statutory CODEX Specifications
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
          National Institute of Nutrition (ICMR-NIN) 2024 Recommended Dietary Allowances for Indian Adults (2000 kcal Reference Diet) and CODEX Nutrient Reference Values (NRVs).
        </p>
      </div>

      {/* Reference Diet Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="modern-card p-4 bg-white border border-slate-200 space-y-1 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Standard Energy Base</span>
          <div className="text-xl sm:text-2xl font-black font-mono text-[#0F172A]">2,000 <span className="text-xs font-normal text-slate-500">kcal</span></div>
          <div className="text-[10px] text-slate-500">Adult Reference Day</div>
        </div>

        <div className="modern-card p-4 bg-white border border-slate-200 space-y-1 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Reference Protein</span>
          <div className="text-xl sm:text-2xl font-black font-mono text-emerald-700">54.0 <span className="text-xs font-normal text-slate-500">g</span></div>
          <div className="text-[10px] text-slate-500">0.83g / kg Body Weight</div>
        </div>

        <div className="modern-card p-4 bg-white border border-slate-200 space-y-1 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Added Sugars Ceiling</span>
          <div className="text-xl sm:text-2xl font-black font-mono text-amber-700">25.0 <span className="text-xs font-normal text-slate-500">g</span></div>
          <div className="text-[10px] text-slate-500">5% Energy Limit</div>
        </div>

        <div className="modern-card p-4 bg-white border border-slate-200 space-y-1 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Sodium Limit</span>
          <div className="text-xl sm:text-2xl font-black font-mono text-blue-700">2,000 <span className="text-xs font-normal text-slate-500">mg</span></div>
          <div className="text-[10px] text-slate-500">5g Table Salt Equivalent</div>
        </div>
      </div>

      {/* Full Statutory Standards Data Table */}
      <div className="modern-card overflow-x-auto bg-white border border-slate-200 shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
              <th className="py-3 px-4">Nutrient Parameter</th>
              <th className="py-3 px-4">ICMR-NIN 2024 RDA Value</th>
              <th className="py-3 px-4">Measurement Unit</th>
              <th className="py-3 px-4">Statutory &amp; Metabolic Context</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {specsList.map((spec, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="py-3 px-4 font-bold text-[#0F172A]">
                  {spec.nutrient}
                </td>
                <td className="py-3 px-4 font-mono font-bold text-blue-700">
                  {spec.rda}
                </td>
                <td className="py-3 px-4 font-mono text-slate-500 text-[11px]">
                  {spec.unit}
                </td>
                <td className="py-3 px-4 text-slate-600 text-xs leading-relaxed">
                  {spec.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
