import React, { useState } from 'react';
import { Product, ComplianceReport } from '../../types/fssai';
import { validateProduct, calculateFormulationSum } from '../../lib/rulesEngine';
import { SAMPLE_PRODUCTS } from '../../lib/sampleData';
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  Info,
  Scale,
  Sparkles,
  BarChart3,
  Award,
} from 'lucide-react';

interface ProductComparisonProps {
  currentProduct: Product;
  onSelectProduct: (product: Product) => void;
}

export const ProductComparison: React.FC<ProductComparisonProps> = ({ currentProduct, onSelectProduct }) => {
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([
    currentProduct.id,
    SAMPLE_PRODUCTS[0].id,
    SAMPLE_PRODUCTS[1].id,
  ]);

  const allProductsMap = new Map<string, Product>();
  allProductsMap.set(currentProduct.id, currentProduct);
  SAMPLE_PRODUCTS.forEach((p) => allProductsMap.set(p.id, p));

  const comparedProducts = selectedProductIds
    .map((id) => allProductsMap.get(id))
    .filter((p): p is Product => Boolean(p));

  const toggleSelectProduct = (id: string) => {
    if (selectedProductIds.includes(id)) {
      if (selectedProductIds.length > 1) {
        setSelectedProductIds(selectedProductIds.filter((item) => item !== id));
      }
    } else {
      if (selectedProductIds.length < 4) {
        setSelectedProductIds([...selectedProductIds, id]);
      }
    }
  };

  const getScoreColor = (score: number) => {
    if (score === 100) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10 shadow-glow-emerald';
    if (score >= 70) return 'text-amber-400 border-amber-500/40 bg-amber-500/10 shadow-glow-amber';
    return 'text-rose-400 border-rose-500/40 bg-rose-500/10 shadow-glow-red';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header Panel */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-white font-outfit">Multi-Product FSSAI Regulatory Matrix Comparison</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Compare food formulations, compliance scores, allergen declarations, and nutrition panels side-by-side.
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 text-xs">
            <span className="text-slate-400 px-2 font-semibold">Select Products (Max 4):</span>
            {Array.from(allProductsMap.values()).map((prod) => (
              <button
                key={prod.id}
                onClick={() => toggleSelectProduct(prod.id)}
                className={`px-3 py-1 rounded-xl border text-xs font-semibold transition-all ${
                  selectedProductIds.includes(prod.id)
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {prod.productName.split(' ')[0]} {prod.productName.split(' ')[1] || ''}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-Side Matrix Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/80">
                <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider w-56">Specification Field</th>
                {comparedProducts.map((prod) => {
                  const report = validateProduct(prod);
                  return (
                    <th key={prod.id} className="p-4 text-center border-l border-slate-800 min-w-[220px]">
                      <div className="space-y-2">
                        <span className="text-sm font-bold text-white font-outfit block truncate">{prod.productName}</span>
                        <div className="flex items-center justify-center space-x-2">
                          <span
                            className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-outfit font-extrabold text-xs ${getScoreColor(
                              report.overallScore
                            )}`}
                          >
                            {report.overallScore}
                          </span>
                          <span className="text-[10px] uppercase font-bold text-slate-400">{report.isCompliant ? 'Compliant' : 'Violations'}</span>
                        </div>
                        <button
                          onClick={() => onSelectProduct(prod)}
                          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-emerald-400 font-semibold border border-slate-700 transition-colors"
                        >
                          Load in Form
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {/* Category & Brand */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">Brand & Category</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center border-l border-slate-800/60 text-slate-200">
                    <div className="font-bold text-white">{p.brandName}</div>
                    <div className="text-[11px] text-slate-400">{p.category}</div>
                  </td>
                ))}
              </tr>

              {/* FSSAI License Number */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">14-Digit FSSAI License</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center border-l border-slate-800/60 font-mono">
                    <span
                      className={`px-2 py-0.5 rounded ${
                        p.fssaiLicenseNo && p.fssaiLicenseNo.length === 14
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {p.fssaiLicenseNo || 'Missing'}
                    </span>
                  </td>
                ))}
              </tr>

              {/* Net Quantity */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">Net Quantity (Metric)</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center border-l border-slate-800/60 text-slate-200 font-bold">
                    {p.netQuantity} {p.netQuantityUnit}
                  </td>
                ))}
              </tr>

              {/* Formulation Total % */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">Formulation Sum (%)</td>
                {comparedProducts.map((p) => {
                  const sum = calculateFormulationSum(p.ingredients);
                  return (
                    <td key={p.id} className="p-4 text-center border-l border-slate-800/60 font-bold">
                      <span className={Math.abs(sum - 100) <= 0.1 ? 'text-emerald-400' : 'text-rose-400'}>{sum}%</span>
                    </td>
                  );
                })}
              </tr>

              {/* Ingredients Count */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">Primary Ingredients</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center border-l border-slate-800/60 text-slate-300">
                    <div className="space-y-1 text-[11px] max-w-[200px] mx-auto text-left pl-4">
                      {(p.ingredients || []).slice(0, 3).map((ing, i) => (
                        <div key={i} className="truncate">
                          • {ing.name} ({ing.percentage}%)
                        </div>
                      ))}
                      {(p.ingredients || []).length > 3 && (
                        <div className="text-slate-500 italic">+{(p.ingredients || []).length - 3} more</div>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Mandatory Allergen Declaration */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">Allergen Warning Statement</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center border-l border-slate-800/60 font-mono text-[11px]">
                    {p.allergensDeclaredString ? (
                      <span className="text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 block truncate max-w-[200px] mx-auto">
                        {p.allergensDeclaredString}
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">None Declared</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Nutrition: Energy */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">Energy (kcal/100g)</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center border-l border-slate-800/60 font-bold text-amber-300">
                    {p.nutrition.energyKcal} kcal
                  </td>
                ))}
              </tr>

              {/* Nutrition: Added Sugars */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">Added Sugars (g/100g)</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center border-l border-slate-800/60 font-bold text-slate-200">
                    {p.nutrition.addedSugarsG} g
                  </td>
                ))}
              </tr>

              {/* Nutrition: Total Fat */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">Total Fat (g/100g)</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center border-l border-slate-800/60 font-bold text-slate-200">
                    {p.nutrition.totalFatG} g
                  </td>
                ))}
              </tr>

              {/* Front Label Marketing Claims */}
              <tr>
                <td className="p-4 font-semibold text-slate-300 bg-slate-950/40">Front Label Marketing Claims</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-center border-l border-slate-800/60">
                    {(p.claims || []).length > 0 ? (
                      <div className="flex flex-wrap gap-1 justify-center">
                        {p.claims.map((c, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-[10px]">
                            {c}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-500 italic">No Marketing Claims</span>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
