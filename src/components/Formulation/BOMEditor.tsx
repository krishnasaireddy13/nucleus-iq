import React, { useState } from 'react';
import {
  Plus, Trash2, Edit3, Sparkles, Scale, RefreshCw, AlertCircle,
  TrendingDown, TrendingUp, Info, ChevronDown
} from 'lucide-react';
import { BOMItem } from '../../types/formulation';
import { RAW_INGREDIENTS_LIBRARY } from '../../data/rawIngredientsLibrary';

interface BOMEditorProps {
  bom: BOMItem[];
  onChangeBOM: (updatedBOM: BOMItem[]) => void;
  isLiquid: boolean;
  moistureLossPercent: number;
  onChangeMoistureLoss: (loss: number) => void;
}

export const BOMEditor: React.FC<BOMEditorProps> = ({
  bom,
  onChangeBOM,
  isLiquid,
  moistureLossPercent,
  onChangeMoistureLoss,
}) => {
  const [selectedIngredientId, setSelectedIngredientId] = useState<string>(RAW_INGREDIENTS_LIBRARY[0].id);
  const [inputWeightG, setInputWeightG] = useState<number>(100);
  const [inputCostPerKg, setInputCostPerKg] = useState<number>(0);
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customProtein, setCustomProtein] = useState<number>(0);
  const [customCarbs, setCustomCarbs] = useState<number>(0);
  const [customFat, setCustomFat] = useState<number>(0);
  const [customSugar, setCustomSugar] = useState<number>(0);
  const [customSodium, setCustomSodium] = useState<number>(0);

  const filteredIngredients = RAW_INGREDIENTS_LIBRARY.filter((ing) => {
    const matchesSearch = ing.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      (ing.insNumber && ing.insNumber.toLowerCase().includes(searchFilter.toLowerCase()));
    const matchesCat = categoryFilter === 'all' || ing.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleAddIngredient = () => {
    if (isCustomMode) {
      if (!customName.trim()) return;
      const customItem: BOMItem = {
        id: `bom_custom_${Date.now()}`,
        ingredientId: `custom_${Date.now()}`,
        ingredientName: customName.trim(),
        weightG: inputWeightG > 0 ? inputWeightG : 100,
        costPerKg: inputCostPerKg >= 0 ? inputCostPerKg : 100,
        customNutrients: {
          id: `custom_${Date.now()}`,
          name: customName.trim(),
          category: 'other',
          costPerKg: inputCostPerKg,
          proteinG: customProtein,
          carbohydratesG: customCarbs,
          totalFatG: customFat,
          saturatedFatG: customFat * 0.3,
          transFatG: 0,
          totalSugarsG: customSugar,
          addedSugarsG: customSugar,
          dietaryFiberG: 0,
          sodiumMg: customSodium,
          cholesterolMg: 0,
          calciumMg: 0,
          ironMg: 0,
        },
      };
      onChangeBOM([...bom, customItem]);
      setCustomName('');
      setInputWeightG(100);
      setInputCostPerKg(0);
      setIsCustomMode(false);
      return;
    }

    const ingDef = RAW_INGREDIENTS_LIBRARY.find((i) => i.id === selectedIngredientId);
    if (!ingDef) return;

    const newItem: BOMItem = {
      id: `bom_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      ingredientId: ingDef.id,
      ingredientName: ingDef.name,
      weightG: inputWeightG > 0 ? inputWeightG : 100,
      costPerKg: inputCostPerKg > 0 ? inputCostPerKg : ingDef.costPerKg,
      isAdditive: ingDef.category === 'additive',
      insCode: ingDef.insNumber,
    };

    onChangeBOM([...bom, newItem]);
    setInputWeightG(100);
    setInputCostPerKg(0);
  };

  const handleUpdateWeight = (id: string, newWeight: number) => {
    const updated = bom.map((item) => (item.id === id ? { ...item, weightG: Math.max(0, newWeight) } : item));
    onChangeBOM(updated);
  };

  const handleUpdateCost = (id: string, newCost: number) => {
    const updated = bom.map((item) => (item.id === id ? { ...item, costPerKg: Math.max(0, newCost) } : item));
    onChangeBOM(updated);
  };

  const handleRemoveItem = (id: string) => {
    onChangeBOM(bom.filter((item) => item.id !== id));
  };

  const totalRawWeight = bom.reduce((acc, item) => acc + (item.weightG || 0), 0);
  const totalRawCost = bom.reduce((acc, item) => acc + ((item.costPerKg || 0) / 1000) * (item.weightG || 0), 0);

  return (
    <div className="space-y-4 text-[#0F172A]">
      {/* Header & Quick Add Toolbar */}
      <div className="modern-card p-4 sm:p-5 bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <Scale className="w-4 h-4 text-blue-600" />
              Bill of Materials (BOM) &amp; Yield Balancer
            </h3>
            <p className="text-xs text-slate-500">
              Input raw ingredient quantities. Automatic 4-4-9 macro energy &amp; ICMR RDA calculation.
            </p>
          </div>

          {/* Moisture Loss Yield Slider */}
          <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 self-start sm:self-auto">
            <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
              Moisture Loss:
            </span>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="50"
                step="0.5"
                value={moistureLossPercent}
                onChange={(e) => onChangeMoistureLoss(parseFloat(e.target.value) || 0)}
                className="w-20 sm:w-24 accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded"
              />
              <span className="text-xs font-mono font-bold text-blue-700 w-10 text-right">
                {moistureLossPercent}%
              </span>
            </div>
          </div>
        </div>

        {/* Mode Toggle: Library Search vs Custom Ingredient */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCustomMode(false)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                !isCustomMode
                  ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              📚 Library Catalog (80+ Items)
            </button>

            <button
              onClick={() => setIsCustomMode(true)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isCustomMode
                  ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              ✏️ Add Custom Raw Ingredient
            </button>
          </div>
        </div>

        {/* Quick Add Ingredient Control Bar: Library Mode */}
        {!isCustomMode ? (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
            <div className="sm:col-span-4">
              <input
                type="text"
                placeholder="Filter ingredients / INS numbers..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <select
                value={selectedIngredientId}
                onChange={(e) => setSelectedIngredientId(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none"
              >
                {filteredIngredients.map((ing) => (
                  <option key={ing.id} value={ing.id}>
                    {ing.name} ({ing.category.toUpperCase()}) - ₹{ing.costPerKg}/kg
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <input
                type="number"
                min="0"
                step="any"
                placeholder="Custom ₹/kg"
                value={inputCostPerKg || ''}
                onChange={(e) => setInputCostPerKg(parseFloat(e.target.value) || 0)}
                className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none font-mono"
                title="Override default cost per kg (optional)"
              />
            </div>

            <div className="sm:col-span-2 flex gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  placeholder="Qty"
                  value={inputWeightG || ''}
                  onChange={(e) => setInputWeightG(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs px-3 py-2 pr-6 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none font-mono font-bold"
                />
                <span className="absolute right-2 top-2 text-[9px] font-bold text-slate-400">
                  {isLiquid ? 'ml' : 'g'}
                </span>
              </div>

              <button
                onClick={handleAddIngredient}
                className="btn-modern-primary text-xs py-2 px-3 flex-shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        ) : (
          /* Custom Ingredient Creator Bar */
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-5">
                <input
                  type="text"
                  placeholder="Custom Ingredient Name (e.g. Organic Almond Butter)"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none font-medium"
                />
              </div>

              <div className="sm:col-span-3">
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Cost (₹/kg)"
                  value={inputCostPerKg || ''}
                  onChange={(e) => setInputCostPerKg(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-4 flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    placeholder="Batch Qty"
                    value={inputWeightG || ''}
                    onChange={(e) => setInputWeightG(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs px-3 py-2 pr-6 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:border-blue-600 focus:outline-none font-mono font-bold"
                  />
                  <span className="absolute right-2 top-2 text-[9px] font-bold text-slate-400">
                    {isLiquid ? 'ml' : 'g'}
                  </span>
                </div>

                <button
                  onClick={handleAddIngredient}
                  disabled={!customName.trim()}
                  className="btn-modern-primary text-xs py-2 px-3 flex-shrink-0 disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Item</span>
                </button>
              </div>
            </div>

            {/* Custom Nutrient Profile Ingestion (Optional per 100g) */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block">Protein (g/100g)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={customProtein || ''}
                  onChange={(e) => setCustomProtein(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full text-xs px-2 py-1 bg-white rounded border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block">Carbs (g/100g)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={customCarbs || ''}
                  onChange={(e) => setCustomCarbs(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full text-xs px-2 py-1 bg-white rounded border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block">Total Fat (g/100g)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={customFat || ''}
                  onChange={(e) => setCustomFat(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full text-xs px-2 py-1 bg-white rounded border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block">Added Sugar (g/100g)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={customSugar || ''}
                  onChange={(e) => setCustomSugar(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full text-xs px-2 py-1 bg-white rounded border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 block">Sodium (mg/100g)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={customSodium || ''}
                  onChange={(e) => setCustomSodium(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full text-xs px-2 py-1 bg-white rounded border border-slate-300 font-mono"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. RESPONSIVE MOBILE CARD VIEW (Mobile < 640px)               */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="block sm:hidden space-y-3">
        {bom.length === 0 ? (
          <div className="modern-card p-6 text-center text-slate-400 italic text-xs">
            No ingredients in BOM. Add ingredients above or load an industry template.
          </div>
        ) : (
          bom.map((item, index) => {
            const sharePercent = totalRawWeight > 0 ? ((item.weightG / totalRawWeight) * 100).toFixed(1) : '0';
            const itemCost = ((item.costPerKg / 1000) * item.weightG).toFixed(2);

            return (
              <div key={item.id} className="modern-card p-3.5 bg-white border border-slate-200 space-y-2.5 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] text-slate-400 block font-bold">#{index + 1}</span>
                    <div className="font-bold text-xs text-[#0F172A] truncate flex items-center gap-1.5">
                      {item.ingredientName}
                      {item.isAdditive && (
                        <span className="pill-badge pill-warning text-[9px] py-0 px-1.5">
                          {item.insCode || 'ADDITIVE'}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-slate-100">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Batch Qty</span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.weightG}
                      onChange={(e) => handleUpdateWeight(item.id, parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1 text-xs font-mono font-bold rounded bg-slate-50 border border-slate-200"
                    />
                  </div>

                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Cost ₹/kg</span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.costPerKg}
                      onChange={(e) => handleUpdateCost(item.id, parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1 text-xs font-mono rounded bg-slate-50 border border-slate-200"
                    />
                  </div>

                  <div className="text-right">
                    <span className="text-[9px] uppercase font-bold text-slate-500 block">Share / Cost</span>
                    <div className="font-bold text-xs text-[#0F172A] font-mono mt-1">
                      {sharePercent}% · <span className="text-emerald-700">₹{itemCost}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Mobile Total Batch Summary Card */}
        {bom.length > 0 && (
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-[#0F172A] block">Total Batch Formulated</span>
              <span className="text-[11px] text-slate-600">{bom.length} items</span>
            </div>
            <div className="text-right">
              <div className="font-mono font-black text-sm text-blue-700">
                {totalRawWeight.toFixed(1)} {isLiquid ? 'ml' : 'g'}
              </div>
              <div className="font-mono font-bold text-xs text-emerald-700">
                ₹{totalRawCost.toFixed(2)}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. DESKTOP & TABLET DATA TABLE (Screens >= 640px)             */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="hidden sm:block modern-card overflow-x-auto bg-white border border-slate-200 shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
              <th className="py-3 px-4">#</th>
              <th className="py-3 px-4">Raw Ingredient / Material</th>
              <th className="py-3 px-4">Batch Qty ({isLiquid ? 'ml' : 'g'})</th>
              <th className="py-3 px-4">Recipe Share %</th>
              <th className="py-3 px-4">Raw Cost (₹/kg)</th>
              <th className="py-3 px-4">Item Cost (₹)</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {bom.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 italic">
                  No ingredients in BOM. Add ingredients above or load an industry template.
                </td>
              </tr>
            ) : (
              bom.map((item, index) => {
                const sharePercent = totalRawWeight > 0 ? ((item.weightG / totalRawWeight) * 100).toFixed(1) : '0';
                const itemCost = ((item.costPerKg / 1000) * item.weightG).toFixed(2);

                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-slate-400 text-[11px]">
                      {(index + 1).toString().padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-[#0F172A] flex items-center gap-2">
                        {item.ingredientName}
                        {item.isAdditive && (
                          <span className="pill-badge pill-warning text-[9px]">
                            {item.insCode || 'ADDITIVE'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-4">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={item.weightG}
                        onChange={(e) => handleUpdateWeight(item.id, parseFloat(e.target.value) || 0)}
                        className="w-20 px-2 py-1 text-xs font-mono font-bold rounded-lg bg-slate-50 border border-slate-200 focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-600">
                      {sharePercent}%
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-1 font-mono">
                        <span className="text-slate-400">₹</span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.costPerKg}
                          onChange={(e) => handleUpdateCost(item.id, parseFloat(e.target.value) || 0)}
                          className="w-20 px-2 py-1 text-xs font-mono rounded-lg bg-slate-50 border border-slate-200 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-[#0F172A]">
                      ₹{itemCost}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {bom.length > 0 && (
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200 text-xs font-bold text-[#0F172A]">
                <td colSpan={2} className="py-3 px-4 text-slate-700">
                  Total Formulation:
                </td>
                <td className="py-3 px-4 font-mono text-blue-700">
                  {totalRawWeight.toFixed(1)} {isLiquid ? 'ml' : 'g'}
                </td>
                <td className="py-3 px-4 font-mono text-slate-600">100.0%</td>
                <td className="py-3 px-4 font-mono text-slate-400">-</td>
                <td className="py-3 px-4 font-mono text-emerald-700">
                  ₹{totalRawCost.toFixed(2)}
                </td>
                <td className="py-3 px-4 text-right text-slate-500 text-[10px] uppercase font-mono">
                  {bom.length} items
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};
