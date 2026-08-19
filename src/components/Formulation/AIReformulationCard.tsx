import React, { useState } from 'react';
import {
  Sparkles, Wand2, CheckCircle2, ArrowRight, RefreshCw,
  TrendingDown, ShieldCheck, AlertOctagon, Lightbulb, ChevronDown,
  Check, Cpu, Zap
} from 'lucide-react';
import { RecipeState, CalculatedNutritionPer100g, HFSSScoreReport, ClaimValidationResult, BOMItem } from '../../types/formulation';
import { getAIRecipeReformulation, AIRecipeRecommendation } from '../../lib/aiRecipeAssistant';
import { getStoredGeminiApiKey } from '../../lib/aiExplainer';

interface AIReformulationCardProps {
  recipe: RecipeState;
  nutrition: CalculatedNutritionPer100g;
  hfss: HFSSScoreReport;
  claims: ClaimValidationResult[];
  onApplyAdjustments: (updatedBOM: BOMItem[]) => void;
}

export const AIReformulationCard: React.FC<AIReformulationCardProps> = ({
  recipe,
  nutrition,
  hfss,
  claims,
  onApplyAdjustments,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<AIRecipeRecommendation | null>(null);
  const [targetFocus, setTargetFocus] = useState<string>('Eliminate HFSS Warnings (Sugar/Sodium/Fat)');
  const [applied, setApplied] = useState(false);

  const hasApiKey = Boolean(getStoredGeminiApiKey());

  const handleGenerateAIProposal = async () => {
    setIsLoading(true);
    setApplied(false);
    try {
      const result = await getAIRecipeReformulation(recipe, nutrition, hfss, claims, targetFocus);
      setRecommendation(result);
    } catch (err) {
      console.error('Failed to generate AI proposal:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyToBOM = () => {
    if (!recommendation) return;
    const newBOM = recipe.bom.map((bomItem) => {
      const match = recommendation.suggestedAdjustments.find(
        (adj) => adj.ingredientName.toLowerCase() === bomItem.ingredientName.toLowerCase()
      );
      if (match) {
        return {
          ...bomItem,
          weightG: match.recommendedWeightG,
        };
      }
      return bomItem;
    });
    onApplyAdjustments(newBOM);
    setApplied(true);
  };

  return (
    <div className="modern-card p-4 sm:p-6 bg-white space-y-4 text-[#0F172A] border border-blue-200 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex-shrink-0">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                AI Recipe Reformulator &amp; R&amp;D Assistant
              </h3>
              <span className="pill-badge pill-brand text-[9px] font-mono">
                {hasApiKey ? 'GEMINI 1.5 ACTIVE' : 'STATUTORY ENGINE ACTIVE'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Automated ingredient adjustments to eliminate HFSS warnings and unlock statutory nutrition claims.
            </p>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerateAIProposal}
          disabled={isLoading}
          className="btn-modern-primary text-xs py-2 px-3.5 self-start sm:self-auto flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing Recipe...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate AI Proposal</span>
            </>
          )}
        </button>
      </div>

      {/* Target Focus Selector */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
        <span className="text-[10px] font-bold text-slate-500 uppercase">Target Goal:</span>
        {[
          'Eliminate HFSS Warnings (Sugar/Sodium/Fat)',
          'Maximize Protein Claim (High Protein)',
          'Clean Label (No Added Sugar & Trans-Fat Free)',
          'Cost vs Margin Optimization',
        ].map((goal) => (
          <button
            key={goal}
            onClick={() => setTargetFocus(goal)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              targetFocus === goal
                ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 shadow-xs'
                : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {goal}
          </button>
        ))}
      </div>

      {/* Recommendation Results Card */}
      {recommendation && (
        <div className="space-y-4 pt-3 border-t border-slate-100 animate-fade-in text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-[#0F172A] flex items-center gap-1.5 text-xs">
              <Lightbulb className="w-4 h-4 text-blue-600" />
              Reformulation Strategy
            </div>
            <p className="text-slate-700 leading-relaxed">{recommendation.summary}</p>
          </div>

          {/* Ingredient Adjustments List */}
          <div className="space-y-2">
            <div className="font-bold text-xs text-[#0F172A] uppercase tracking-wider">
              Suggested BOM Adjustments:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {recommendation.suggestedAdjustments.map((adj, i) => (
                <div key={i} className="p-3 rounded-lg bg-white border border-slate-200 space-y-1 shadow-xs">
                  <div className="flex items-center justify-between font-bold text-xs text-[#0F172A]">
                    <span>{adj.ingredientName}</span>
                    <span className="font-mono text-blue-700 font-bold">
                      {adj.currentWeightG}g → {adj.recommendedWeightG}g
                    </span>
                  </div>
                  {adj.substituteIngredientName && (
                    <div className="text-[11px] text-emerald-700 font-semibold">
                      Substitute: {adj.substituteIngredientName}
                    </div>
                  )}
                  <p className="text-[10.5px] text-slate-500 leading-relaxed">{adj.rationale}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Unlocked Claims & Apply Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold uppercase text-slate-500">Unlocked Claims:</span>
              {recommendation.predictedClaimsUnlocked.map((clm, i) => (
                <span key={i} className="pill-badge pill-success text-[10px]">
                  {clm}
                </span>
              ))}
            </div>

            <button
              onClick={handleApplyToBOM}
              disabled={applied}
              className={`btn-modern-primary text-xs py-2 px-3.5 flex items-center gap-1.5 ${
                applied ? 'bg-emerald-600 border-emerald-600 text-white' : ''
              }`}
            >
              {applied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Applied to BOM</span>
                </>
              ) : (
                <>
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>Apply AI Adjustments to BOM</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
