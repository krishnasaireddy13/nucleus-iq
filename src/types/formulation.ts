/**
 * TypeScript Definitions for Phase 1: Formulation, R&D & Recipe Engineering Suite
 */

export interface RawIngredient {
  id: string;
  name: string;
  category: 'dairy' | 'cereal_grain' | 'fat_oil' | 'sweetener' | 'fruit_veg' | 'protein_pulse' | 'additive' | 'spice_seasoning' | 'water_liquid' | 'other';
  costPerKg: number; // in INR
  energyKcal: number; // per 100g
  proteinG: number;
  carbohydratesG: number;
  totalSugarsG: number;
  addedSugarsG: number;
  totalFatG: number;
  saturatedFatG: number;
  transFatG: number;
  dietaryFiberG: number;
  sodiumMg: number;
  cholesterolMg: number;
  calciumMg?: number;
  ironMg?: number;
  moisturePercent?: number;
  allergens?: string[];
  insNumber?: string;
}

export interface BOMItem {
  id: string;
  ingredientId: string;
  ingredientName: string;
  weightG: number; // in grams
  costPerKg: number;
  customNutrients?: Partial<RawIngredient>;
  isAdditive?: boolean;
  insCode?: string;
}

export interface RecipeState {
  id: string;
  name: string;
  fcsCategoryCode: string;
  fcsCategoryName: string;
  isLiquid: boolean; // True for beverages/liquids (per 100ml), false for solids (per 100g)
  servingSizeG: number;
  servingsPerPack: number;
  moistureLossPercent: number; // Yield adjustment: e.g. 5% baking evaporation
  packagingCostPerUnit: number;
  targetGrossMarginPercent: number;
  bom: BOMItem[];
}

export interface CalculatedNutritionPer100g {
  totalRawBatchWeightG: number;
  finishedYieldWeightG: number;
  batchCostINR: number;
  costPer100g: number;
  costPerServing: number;
  suggestedMSRP: number;

  // Macros per 100g / 100ml
  energyKcal: number;
  calculatedMacroKcal: number; // 4-4-9 balance
  proteinG: number;
  carbohydratesG: number;
  totalSugarsG: number;
  addedSugarsG: number;
  totalFatG: number;
  saturatedFatG: number;
  transFatG: number;
  dietaryFiberG: number;
  sodiumMg: number;
  cholesterolMg: number;
  calciumMg: number;
  ironMg: number;

  // Energy distribution %
  energyFromProteinPercent: number;
  energyFromCarbPercent: number;
  energyFromFatPercent: number;
  energyFromSatFatPercent: number;
  energyFromAddedSugarPercent: number;

  // Per serving values
  servingEnergyKcal: number;
  servingProteinG: number;
  servingCarbsG: number;
  servingAddedSugarG: number;
  servingTotalFatG: number;
  servingSatFatG: number;
  servingSodiumMg: number;

  // ICMR-NIN 2024 RDA % metrics (based on 2000 kcal standard diet)
  rdaPercentages: {
    energy: number;      // based on 2000 kcal
    protein: number;     // based on 54g
    addedSugar: number;  // based on 25g
    totalFat: number;    // based on 67g (30% E)
    saturatedFat: number;// based on 20g (less than 10% E)
    sodium: number;      // based on 2000mg
    dietaryFiber: number;// based on 30g
    calcium: number;     // based on 1000mg
    iron: number;        // based on 19mg
  };
}

export interface HFSSScoreReport {
  isHFSS: boolean;
  sodiumAlert: {
    isHigh: boolean;
    value: number;
    threshold: number;
    unit: string;
    severity: 'low' | 'moderate' | 'high' | 'critical';
  };
  sugarAlert: {
    isHigh: boolean;
    value: number;
    threshold: number;
    unit: string;
    severity: 'low' | 'moderate' | 'high' | 'critical';
  };
  satFatAlert: {
    isHigh: boolean;
    value: number;
    threshold: number;
    unit: string;
    severity: 'low' | 'moderate' | 'high' | 'critical';
  };
  transFatAlert: {
    isHigh: boolean;
    value: number;
    threshold: number;
    unit: string;
    severity: 'low' | 'moderate' | 'high' | 'critical';
  };
  frontOfPackWarningRequired: boolean;
  warningsList: string[];
}

export interface ClaimValidationResult {
  claimId: string;
  claimTitle: string;
  status: 'ELIGIBLE' | 'INELIGIBLE' | 'QUALIFIED_WITH_CONDITIONS';
  statutoryCriteria: string;
  currentValueDescription: string;
  fssaiClause: string;
}

export interface FoodAdditiveRecord {
  insNumber: string;
  additiveName: string;
  synonyms?: string[];
  functionalClass: string[];
  permittedFCSCategories: {
    fcsCode: string;
    categoryName: string;
    maxPermittedLevel: string; // e.g. "100 mg/kg", "GMP", "1000 mg/kg"
    numericMPLmgKg: number | null; // null if GMP
    notes?: string;
  }[];
  adi_mg_per_kg_bw?: string; // Acceptable Daily Intake
  mandatoryLabelDeclarations: string[];
  fssaiSectionReference: string;
  codexStanReference?: string;
  warningAlert?: string;
}

export interface AdditiveCheckResult {
  insNumber: string;
  additiveName: string;
  fcsCategoryCode: string;
  fcsCategoryName: string;
  inputDosageMgKg: number;
  permittedLimit: string;
  numericLimitMgKg: number | null;
  status: 'COMPLIANT' | 'EXCEEDS_MPL' | 'PROHIBITED_IN_CATEGORY' | 'GMP_PERMITTED';
  complianceMarginPercent?: number;
  mandatoryDeclarations: string[];
  statutoryReference: string;
  remarks: string;
}

export interface CompositionalStandard {
  id: string;
  fcsCode: string;
  productTypeName: string;
  regulationsReference: string;
  parameters: {
    name: string;
    parameterKey: string;
    minRequirement?: number;
    maxRequirement?: number;
    unit: string;
    description: string;
  }[];
}

export interface CompositionalOptimizationReport {
  standard: CompositionalStandard;
  evaluationResults: {
    parameterName: string;
    actualValue: number;
    requiredMin?: number;
    requiredMax?: number;
    unit: string;
    isCompliant: boolean;
    margin: number;
  }[];
  isAllCompliant: boolean;
  costEfficiencySummary: string;
}
