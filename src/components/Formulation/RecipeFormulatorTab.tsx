import React, { useState, useEffect } from 'react';

import {
  FlaskConical, Sparkles, Scale, BookOpen, Sliders,
  RefreshCw, CheckCircle2, AlertTriangle, Layers, Zap,
  Download, FileText, ChevronRight, PieChart, ShieldAlert, Check,
  Activity, Calculator, Database, Trash2, Save
} from 'lucide-react';
import { RecipeState, BOMItem } from '../../types/formulation';
import {
  calculateRecipeNutrition,
  evaluateHFSSScore,
  validateStatutoryClaims,
} from '../../lib/recipeCalculators';
import {
  getSavedRecipeRecords,
  saveRecipeRecord,
  deleteRecipeRecord,
  clearAllRecipeRecords,
  subscribeToRecipeRecords,
  SavedRecipeRecord
} from '../../lib/auditStorage';

import { BOMEditor } from './BOMEditor';
import { NutritionAndHFSSPanel } from './NutritionAndHFSSPanel';
import { AdditiveValidatorView } from './AdditiveValidatorView';
import { CostOptimizerView } from './CostOptimizerView';
import { AIReformulationCard } from './AIReformulationCard';
import { IN_FCS_CATEGORIES_REGISTRY } from '../../data/fcsCategoriesData';

// Sample pre-built recipe templates
const SAMPLE_RECIPES: Record<string, RecipeState> = {
  high_protein_shake: {
    id: 'rec_protein_shake',
    name: 'ProActive High Protein Chocolate Almond Milk Shake',
    fcsCategoryCode: '01.1.2',
    fcsCategoryName: 'Dairy-Based Drinks & Flavoured Milk',
    isLiquid: true,
    servingSizeG: 200,
    servingsPerPack: 1,
    moistureLossPercent: 0,
    packagingCostPerUnit: 12,
    targetGrossMarginPercent: 45,
    bom: [
      { id: 'b1', ingredientId: 'ing_milk_skimmed', ingredientName: 'Skimmed Milk (0.5% Fat)', weightG: 160, costPerKg: 38 },
      { id: 'b2', ingredientId: 'ing_wpc80', ingredientName: 'Whey Protein Concentrate 80% (WPC80)', weightG: 15, costPerKg: 1100 },
      { id: 'b3', ingredientId: 'ing_cocoa_powder_alkalized', ingredientName: 'Alkalized Dutch Process Cocoa Powder', weightG: 6, costPerKg: 480 },
      { id: 'b4', ingredientId: 'ing_almonds_californian', ingredientName: 'Whole Californian Almonds (Paste)', weightG: 8, costPerKg: 780 },
      { id: 'b5', ingredientId: 'ing_erythritol', ingredientName: 'Erythritol Pure (Zero Calorie Polyol)', weightG: 8, costPerKg: 280 },
      { id: 'b6', ingredientId: 'ing_stevia_extract', ingredientName: 'Steviol Glycosides (INS 960)', weightG: 0.05, costPerKg: 4200, isAdditive: true, insCode: 'INS 960' },
      { id: 'b7', ingredientId: 'ing_guar_gum_412', ingredientName: 'Guar Gum Stabilizer (INS 412)', weightG: 0.4, costPerKg: 280, isAdditive: true, insCode: 'INS 412' },
      { id: 'b8', ingredientId: 'ing_potable_water', ingredientName: 'Treated Process Water', weightG: 10, costPerKg: 0.5 },
    ],
  },
  alphonso_mango_nectar: {
    id: 'rec_mango_nectar',
    name: 'Royal Alphonso Mango Nectar (20% Pulp)',
    fcsCategoryCode: '14.1.3',
    fcsCategoryName: 'Fruit Nectars and Ready-to-Serve (RTS) fruit drinks',
    isLiquid: true,
    servingSizeG: 200,
    servingsPerPack: 1,
    moistureLossPercent: 0,
    packagingCostPerUnit: 8,
    targetGrossMarginPercent: 50,
    bom: [
      { id: 'm1', ingredientId: 'ing_alphonso_mango_pulp', ingredientName: 'Alphonso Mango Pulp (Aseptic 16-18° Brix)', weightG: 45, costPerKg: 140 },
      { id: 'm2', ingredientId: 'ing_refined_sugar', ingredientName: 'Refined White Cane Sugar', weightG: 18, costPerKg: 42 },
      { id: 'm3', ingredientId: 'ing_citric_acid_330', ingredientName: 'Citric Acid (INS 330)', weightG: 0.3, costPerKg: 110, isAdditive: true, insCode: 'INS 330' },
      { id: 'm4', ingredientId: 'ing_potable_water', ingredientName: 'Treated Process Water', weightG: 136.7, costPerKg: 0.5 },
    ],
  },
  whole_wheat_digestive_biscuit: {
    id: 'rec_digestive_biscuit',
    name: 'Whole Grain High-Fiber Digestive Biscuits',
    fcsCategoryCode: '07.2',
    fcsCategoryName: 'Fine bakery wares (Biscuits, Cookies)',
    isLiquid: false,
    servingSizeG: 30,
    servingsPerPack: 4,
    moistureLossPercent: 12,
    packagingCostPerUnit: 6,
    targetGrossMarginPercent: 40,
    bom: [
      { id: 'w1', ingredientId: 'ing_whole_wheat_atta', ingredientName: 'Whole Wheat Flour (Chakki Atta 100%)', weightG: 50, costPerKg: 38 },
      { id: 'w2', ingredientId: 'ing_rolled_oats', ingredientName: 'Rolled Whole Oats', weightG: 20, costPerKg: 110 },
      { id: 'w3', ingredientId: 'ing_refined_sunflower_oil', ingredientName: 'Refined Sunflower Oil', weightG: 14, costPerKg: 125 },
      { id: 'w4', ingredientId: 'ing_refined_sugar', ingredientName: 'Refined White Cane Sugar', weightG: 12, costPerKg: 42 },
      { id: 'w5', ingredientId: 'ing_iodised_salt', ingredientName: 'Vacuum Evaporated Iodised Table Salt', weightG: 0.4, costPerKg: 24 },
      { id: 'w6', ingredientId: 'ing_potable_water', ingredientName: 'Treated Process Water', weightG: 18, costPerKg: 0.5 },
    ],
  },
};

// Clean blank manual recipe template
const BLANK_CUSTOM_RECIPE: RecipeState = {
  id: 'rec_custom_manual',
  name: 'New Custom Food / Beverage Formulation',
  fcsCategoryCode: '01.1.2',
  fcsCategoryName: 'Dairy-Based Drinks & Flavoured Milk',
  isLiquid: false,
  servingSizeG: 100,
  servingsPerPack: 1,
  moistureLossPercent: 0,
  packagingCostPerUnit: 5,
  targetGrossMarginPercent: 40,
  bom: [],
};

type FormulationSubTab = 'formulator' | 'additives' | 'cost_optimizer' | 'database';

interface RecipeFormulatorTabProps {
  onOpenFeedback?: (appType: 'labelmate' | 'recipe_mate') => void;
}

export const RecipeFormulatorTab: React.FC<RecipeFormulatorTabProps> = ({
  onOpenFeedback,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<FormulationSubTab>('formulator');
  const [recipe, setRecipe] = useState<RecipeState>(BLANK_CUSTOM_RECIPE);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string>('custom');
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipeRecord[]>(() => getSavedRecipeRecords());
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToRecipeRecords((cloudRecipes) => {
      setSavedRecipes(cloudRecipes);
    });
    return () => unsubscribe();
  }, []);

  // Core calculations
  const nutrition = calculateRecipeNutrition(recipe);
  const hfss = evaluateHFSSScore(nutrition, recipe.isLiquid);
  const claims = validateStatutoryClaims(nutrition, recipe.isLiquid);

  const handleSaveRecipe = async () => {
    await saveRecipeRecord(recipe, nutrition);
    setSaveSuccessMsg(`Saved "${recipe.name}" to cloud database!`);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleDeleteRecipe = async (id: string) => {
    const updated = await deleteRecipeRecord(id);
    setSavedRecipes(updated);
  };

  const handleClearAllRecipes = async () => {
    if (window.confirm('Are you sure you want to permanently delete all saved cloud recipe records?')) {
      await clearAllRecipeRecords();
      setSavedRecipes([]);
    }
  };


  const handleLoadRecipe = (rec: SavedRecipeRecord) => {
    setRecipe(rec.recipe);
    setSelectedTemplateKey('custom');
    setActiveSubTab('formulator');
  };

  const handleTemplateChange = (key: string) => {
    setSelectedTemplateKey(key);
    if (key === 'custom') {
      setRecipe({ ...BLANK_CUSTOM_RECIPE, id: `rec_manual_${Date.now()}` });
    } else if (SAMPLE_RECIPES[key]) {
      setRecipe({ ...SAMPLE_RECIPES[key] });
    }
  };

  const handleBOMChange = (updatedBOM: BOMItem[]) => {
    setRecipe((prev) => ({ ...prev, bom: updatedBOM }));
  };

  const handleMoistureLossChange = (loss: number) => {
    setRecipe((prev) => ({ ...prev, moistureLossPercent: loss }));
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto pb-12 text-[#0F172A]">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. CORPORATE HEADER BANNER                                    */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-6 sm:p-8 bg-white border border-slate-200 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="pill-badge pill-success text-[10px]">
                PHASE 1 OPERATIONAL VERTICAL: R&amp;D
              </span>
              <span className="pill-badge pill-neutral font-mono text-[10px]">
                ICMR-NIN 2024 &amp; FSSAI APPENDIX A
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-outfit">
              AI Recipe Formulator &amp; Additive Compliance Engine
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Manual ingredient ingestion, 4-4-9 macro balance calculation, ICMR-NIN RDA % metrics, and additive limits.
            </p>
          </div>

          {/* Preset Selector & Feedback Action */}
          <div className="flex items-center gap-2 flex-wrap">
            {onOpenFeedback && (
              <button
                onClick={() => onOpenFeedback('recipe_mate')}
                className="btn-modern-secondary text-xs border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 flex items-center gap-1.5 font-bold cursor-pointer"
                title="Share feedback or suggest RDA & formulation improvements"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Give Feedback &amp; Improvements</span>
              </button>
            )}

            <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
              <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">Mode:</span>
              <select
                value={selectedTemplateKey}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white text-[#0F172A] border border-slate-300 focus:outline-none focus:border-blue-600"
              >
                <option value="custom">✏️ Clean Custom Recipe (Add Manual Data)</option>
                <option value="high_protein_shake">🍫 High Protein Shake (Dairy Preset)</option>
                <option value="alphonso_mango_nectar">🥭 Alphonso Mango Nectar (Beverage Preset)</option>
                <option value="whole_wheat_digestive_biscuit">🍪 Whole Grain Biscuit (Bakery Preset)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Recipe Continuous Improvement Callout */}
        {onOpenFeedback && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-white border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-xs text-slate-700">
                <span className="font-bold text-slate-900">Formulation Feedback &amp; Suggestions: </span>
                Have feedback on ICMR RDA %, ingredient databases, or additive limits? Share your thoughts to help us continually develop RecipeMate.
              </div>
            </div>

            <button
              onClick={() => onOpenFeedback('recipe_mate')}
              className="btn-modern-primary text-xs py-1.5 px-3.5 whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 border-emerald-600 font-bold flex-shrink-0 cursor-pointer"
            >
              <span>Give Feedback</span>
            </button>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. SUB-VERTICAL NAVIGATION TABS (Mobile Touch Scrollable)     */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('formulator')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'formulator'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FlaskConical className="w-4 h-4 text-blue-600" />
          <span>1. Recipe Formulator &amp; HFSS / RDA</span>
        </button>

        <button
          onClick={() => setActiveSubTab('additives')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'additives'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4 text-blue-600" />
          <span>2. Food Additive &amp; INS Validator</span>
        </button>

        <button
          onClick={() => setActiveSubTab('cost_optimizer')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'cost_optimizer'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Scale className="w-4 h-4 text-blue-600" />
          <span>3. Cost vs. Compliance Optimizer</span>
        </button>

        <button
          onClick={() => setActiveSubTab('database')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'database'
              ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-4 h-4 text-blue-600" />
          <span>4. Saved Formulations Database ({savedRecipes.length})</span>
        </button>
      </div>

      {/* Save Notification Toast */}
      {saveSuccessMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-between animate-fade-in shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{saveSuccessMsg}</span>
          </div>
          <button
            onClick={() => setActiveSubTab('database')}
            className="text-emerald-700 underline text-xs cursor-pointer"
          >
            View in Database →
          </button>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. TAB 1: AI RECIPE FORMULATOR & HFSS / RDA CALCULATOR         */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'formulator' && (
        <div className="space-y-6">
          {/* Full Customization Recipe Formulation Metadata Panel */}
          <div className="modern-card p-4 sm:p-6 bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="pill-badge pill-brand font-mono text-[10px]">FORMULATION METADATA</span>
                <span className="pill-badge pill-neutral font-mono text-[10px]">100% USER EDITABLE</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveRecipe}
                  className="btn-modern-primary text-xs flex items-center gap-1.5 py-1.5 px-3"
                  title="Save active formulation to database"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save to Database</span>
                </button>

                <button
                  onClick={() => setRecipe({
                    id: `rec_manual_${Date.now()}`,
                    name: 'New Custom Food Formulation',
                    fcsCategoryCode: '01.1.2',
                    fcsCategoryName: 'Dairy-Based Drinks & Flavoured Milk',
                    isLiquid: false,
                    servingSizeG: 100,
                    servingsPerPack: 1,
                    moistureLossPercent: 0,
                    packagingCostPerUnit: 5,
                    targetGrossMarginPercent: 40,
                    bom: [],
                  })}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
                  title="Clear all ingredients and reset formulation"
                >
                  Clear Formulation
                </button>
              </div>
            </div>

            {/* Editable Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
              {/* Product Name */}
              <div className="sm:col-span-4 space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Product / Recipe Name
                </label>
                <input
                  type="text"
                  value={recipe.name}
                  onChange={(e) => setRecipe({ ...recipe, name: e.target.value })}
                  placeholder="e.g. ProBio Vanilla Greek Yogurt"
                  className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] font-medium border border-slate-300 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {/* Statutory FCS Category Selector */}
              <div className="sm:col-span-4 space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Statutory Food Category (IN-FCS)
                </label>
                <select
                  value={recipe.fcsCategoryCode}
                  onChange={(e) => {
                    const found = IN_FCS_CATEGORIES_REGISTRY.find(c => c.code === e.target.value);
                    setRecipe({
                      ...recipe,
                      fcsCategoryCode: e.target.value,
                      fcsCategoryName: found ? found.name : recipe.fcsCategoryName,
                    });
                  }}
                  className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] font-medium border border-slate-300 focus:border-blue-600 focus:outline-none"
                >
                  {IN_FCS_CATEGORIES_REGISTRY.map((cat) => (
                    <option key={cat.code} value={cat.code}>
                      [{cat.code}] {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Physical State (Liquid / Solid) */}
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Physical Form
                </label>
                <select
                  value={recipe.isLiquid ? 'liquid' : 'solid'}
                  onChange={(e) => setRecipe({ ...recipe, isLiquid: e.target.value === 'liquid' })}
                  className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] font-medium border border-slate-300 focus:border-blue-600 focus:outline-none"
                >
                  <option value="solid">🍞 Solid (per 100g)</option>
                  <option value="liquid">🥤 Liquid (per 100ml)</option>
                </select>
              </div>

              {/* Serving Size */}
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Serving Size ({recipe.isLiquid ? 'ml' : 'g'})
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={recipe.servingSizeG}
                  onChange={(e) => setRecipe({ ...recipe, servingSizeG: parseFloat(e.target.value) || 100 })}
                  className="w-full text-xs px-3 py-2 rounded-lg bg-white text-[#0F172A] font-bold border border-slate-300 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* BOM Editor */}
          <BOMEditor
            bom={recipe.bom}
            onChangeBOM={handleBOMChange}
            isLiquid={recipe.isLiquid}
            moistureLossPercent={recipe.moistureLossPercent}
            onChangeMoistureLoss={handleMoistureLossChange}
          />

          {/* AI Reformulation Assistant Card */}
          <AIReformulationCard
            recipe={recipe}
            nutrition={nutrition}
            hfss={hfss}
            claims={claims}
            onApplyAdjustments={handleBOMChange}
          />

          {/* Nutrition Facts, HFSS & Claims Panel */}
          <NutritionAndHFSSPanel
            nutrition={nutrition}
            hfss={hfss}
            claims={claims}
            isLiquid={recipe.isLiquid}
            servingSizeG={recipe.servingSizeG}
          />
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. TAB 2: FOOD ADDITIVE & INS VALIDATOR                       */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'additives' && <AdditiveValidatorView />}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 5. TAB 3: COST VS COMPLIANCE OPTIMIZER                        */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'cost_optimizer' && <CostOptimizerView />}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 6. TAB 4: SAVED FORMULATIONS DATABASE                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeSubTab === 'database' && (
        <div className="modern-card p-6 bg-white space-y-4 border border-slate-200 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="pill-badge pill-brand font-mono text-[10px]">PERSISTENT R&amp;D STORAGE</span>
                <span className="pill-badge pill-neutral font-mono text-[10px]">{savedRecipes.length} FORMULATIONS</span>
              </div>
              <h3 className="font-bold text-sm text-[#0F172A] mt-1">Saved Recipe Formulations Database</h3>
              <p className="text-xs text-slate-500">
                Manage your saved food products, custom BOMs, yield adjustments, and cost profiles.
              </p>
            </div>

            {savedRecipes.length > 0 && (
              <button
                onClick={handleClearAllRecipes}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Formulations</span>
              </button>
            )}
          </div>

          {savedRecipes.length === 0 ? (
            <div className="p-12 text-center space-y-2 border border-dashed border-slate-200 rounded-xl bg-slate-50">
              <Database className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="text-xs font-bold text-slate-700">No Formulations Saved Yet</div>
              <p className="text-[11px] text-slate-500">
                Click "Save to Database" in the formulator to store your custom recipes here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedRecipes.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 hover:border-blue-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-[#0F172A]">{rec.name}</span>
                      <span className="pill-badge pill-neutral font-mono text-[10px]">
                        [{rec.fcsCategoryCode}] {rec.fcsCategoryName}
                      </span>
                      <span className="pill-badge pill-success text-[10px] font-mono">
                        ₹{rec.totalCostINR} Batch Cost
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 font-mono flex items-center gap-3 flex-wrap">
                      <span>Saved: {new Date(rec.timestamp).toLocaleString()}</span>
                      <span>•</span>
                      <span>{rec.recipe.bom.length} Ingredients</span>
                      <span>•</span>
                      <span>{rec.energyKcal} kcal / 100{rec.isLiquid ? 'ml' : 'g'}</span>
                      <span>•</span>
                      <span>{rec.proteinG}g Protein</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      onClick={() => handleLoadRecipe(rec)}
                      className="btn-modern-primary text-xs py-1.5 px-3 flex items-center gap-1.5"
                    >
                      <span>Load in Formulator</span>
                    </button>
                    <button
                      onClick={() => handleDeleteRecipe(rec.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition cursor-pointer"
                      title="Delete this formulation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
