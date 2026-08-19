import {
  RecipeState,
  CalculatedNutritionPer100g,
  HFSSScoreReport,
  ClaimValidationResult,
  RawIngredient,
} from '../types/formulation';
import { RAW_INGREDIENTS_LIBRARY } from '../data/rawIngredientsLibrary';

/**
 * ICMR-NIN (2024 Dietary Guidelines for Indians) Standard RDA Daily Values
 * Based on 2,000 kcal standard adult reference diet
 */
export const ICMR_NIN_2024_RDA = {
  ENERGY_KCAL: 2000,
  PROTEIN_G: 54.0,       // 54g for adult reference
  ADDED_SUGARS_G: 25.0,  // Stricter ICMR guidance: max 5% of energy = ~25g/day
  TOTAL_FAT_G: 67.0,     // ~30% of energy
  SATURATED_FAT_G: 20.0, // <10% of energy
  TRANS_FAT_MAX_G: 2.0,  // <1% of energy
  SODIUM_MG: 2000.0,     // 2000mg sodium (~5g salt)
  DIETARY_FIBER_G: 30.0, // 30g minimum fiber
  CALCIUM_MG: 1000.0,
  IRON_MG: 19.0,
};

/**
 * FSSAI Draft Front-of-Pack Label (FOPL) / HFSS Warning Thresholds
 * Solid foods vs Liquid foods per 100g/100ml
 */
export const FSSAI_HFSS_THRESHOLDS = {
  SOLIDS: {
    SODIUM_MG: 250,       // > 250mg is high sodium
    ADDED_SUGARS_G: 6.0,  // > 6.0g is high added sugar
    SAT_FAT_G: 3.5,       // > 3.5g is high sat fat
    TRANS_FAT_G: 0.2,     // > 0.2g is high trans fat
  },
  LIQUIDS: {
    SODIUM_MG: 100,      // > 100mg is high sodium
    ADDED_SUGARS_G: 3.0, // > 3.0g is high added sugar
    SAT_FAT_G: 1.5,      // > 1.5g is high sat fat
    TRANS_FAT_G: 0.1,    // > 0.1g is high trans fat
  },
};

/**
 * Helper to find raw ingredient definition by ID
 */
export function getRawIngredientById(id: string): RawIngredient | undefined {
  return RAW_INGREDIENTS_LIBRARY.find((item) => item.id === id);
}

/**
 * Core Nutritional Calculation Engine:
 * Ingests BOM weights, moisture loss yield factor, costs, and computes:
 * - 4-4-9 macro energy balances
 * - per-100g & per-serving nutritionals
 * - ICMR-NIN RDA % metrics
 */
export function calculateRecipeNutrition(recipe: RecipeState): CalculatedNutritionPer100g {
  let totalRawBatchWeightG = 0;
  let totalBatchCostINR = 0;

  // Accumulated totals in raw batch
  let rawProteinG = 0;
  let rawCarbsG = 0;
  let rawTotalSugarsG = 0;
  let rawAddedSugarsG = 0;
  let rawTotalFatG = 0;
  let rawSatFatG = 0;
  let rawTransFatG = 0;
  let rawFiberG = 0;
  let rawSodiumMg = 0;
  let rawCholesterolMg = 0;
  let rawCalciumMg = 0;
  let rawIronMg = 0;

  recipe.bom.forEach((bomItem) => {
    const rawDef = getRawIngredientById(bomItem.ingredientId);
    const weight = bomItem.weightG || 0;
    const factor = weight / 100.0;

    totalRawBatchWeightG += weight;

    // Cost calculation (costPerKg / 1000 * weight in grams)
    const costRate = bomItem.costPerKg > 0 ? bomItem.costPerKg : (rawDef?.costPerKg || 0);
    totalBatchCostINR += (costRate / 1000.0) * weight;

    const p = bomItem.customNutrients?.proteinG ?? rawDef?.proteinG ?? 0;
    const c = bomItem.customNutrients?.carbohydratesG ?? rawDef?.carbohydratesG ?? 0;
    const ts = bomItem.customNutrients?.totalSugarsG ?? rawDef?.totalSugarsG ?? 0;
    const as = bomItem.customNutrients?.addedSugarsG ?? rawDef?.addedSugarsG ?? 0;
    const tf = bomItem.customNutrients?.totalFatG ?? rawDef?.totalFatG ?? 0;
    const sf = bomItem.customNutrients?.saturatedFatG ?? rawDef?.saturatedFatG ?? 0;
    const trf = bomItem.customNutrients?.transFatG ?? rawDef?.transFatG ?? 0;
    const fib = bomItem.customNutrients?.dietaryFiberG ?? rawDef?.dietaryFiberG ?? 0;
    const sod = bomItem.customNutrients?.sodiumMg ?? rawDef?.sodiumMg ?? 0;
    const chol = bomItem.customNutrients?.cholesterolMg ?? rawDef?.cholesterolMg ?? 0;
    const calc = bomItem.customNutrients?.calciumMg ?? rawDef?.calciumMg ?? 0;
    const fe = bomItem.customNutrients?.ironMg ?? rawDef?.ironMg ?? 0;

    rawProteinG += p * factor;
    rawCarbsG += c * factor;
    rawTotalSugarsG += ts * factor;
    rawAddedSugarsG += as * factor;
    rawTotalFatG += tf * factor;
    rawSatFatG += sf * factor;
    rawTransFatG += trf * factor;
    rawFiberG += fib * factor;
    rawSodiumMg += sod * factor;
    rawCholesterolMg += chol * factor;
    rawCalciumMg += calc * factor;
    rawIronMg += fe * factor;
  });

  // Calculate yield after moisture loss / baking / evaporation
  const moistureLossFraction = Math.max(0, Math.min(0.9, (recipe.moistureLossPercent || 0) / 100.0));
  const finishedYieldWeightG = totalRawBatchWeightG > 0
    ? totalRawBatchWeightG * (1 - moistureLossFraction)
    : 0;

  // Scale to per-100g of finished product (if total raw weight is 0, all nutrients scale to 0)
  const scaleTo100g = finishedYieldWeightG > 0 ? 100.0 / finishedYieldWeightG : 0;

  const proteinG = totalRawBatchWeightG > 0 ? +(rawProteinG * scaleTo100g).toFixed(2) : 0;
  const carbohydratesG = totalRawBatchWeightG > 0 ? +(rawCarbsG * scaleTo100g).toFixed(2) : 0;
  const totalSugarsG = totalRawBatchWeightG > 0 ? +(rawTotalSugarsG * scaleTo100g).toFixed(2) : 0;
  const addedSugarsG = totalRawBatchWeightG > 0 ? +(rawAddedSugarsG * scaleTo100g).toFixed(2) : 0;
  const totalFatG = totalRawBatchWeightG > 0 ? +(rawTotalFatG * scaleTo100g).toFixed(2) : 0;
  const saturatedFatG = totalRawBatchWeightG > 0 ? +(rawSatFatG * scaleTo100g).toFixed(2) : 0;
  const transFatG = totalRawBatchWeightG > 0 ? +(rawTransFatG * scaleTo100g).toFixed(2) : 0;
  const dietaryFiberG = totalRawBatchWeightG > 0 ? +(rawFiberG * scaleTo100g).toFixed(2) : 0;
  const sodiumMg = totalRawBatchWeightG > 0 ? +(rawSodiumMg * scaleTo100g).toFixed(1) : 0;
  const cholesterolMg = totalRawBatchWeightG > 0 ? +(rawCholesterolMg * scaleTo100g).toFixed(1) : 0;
  const calciumMg = totalRawBatchWeightG > 0 ? +(rawCalciumMg * scaleTo100g).toFixed(1) : 0;
  const ironMg = totalRawBatchWeightG > 0 ? +(rawIronMg * scaleTo100g).toFixed(2) : 0;

  // 4-4-9 Macro Energy Balance:
  // Energy = (Protein * 4) + (Carbs * 4) + (Fat * 9) + (Fiber * 2)
  const energyKcal = totalRawBatchWeightG > 0 ? +(proteinG * 4 + carbohydratesG * 4 + totalFatG * 9 + dietaryFiberG * 2).toFixed(1) : 0;
  const calculatedMacroKcal = energyKcal;

  // Energy distribution percentages
  const totalMacroEnergy = (proteinG * 4) + (carbohydratesG * 4) + (totalFatG * 9) || 1;
  const energyFromProteinPercent = +((proteinG * 4 / totalMacroEnergy) * 100).toFixed(1);
  const energyFromCarbPercent = +((carbohydratesG * 4 / totalMacroEnergy) * 100).toFixed(1);
  const energyFromFatPercent = +((totalFatG * 9 / totalMacroEnergy) * 100).toFixed(1);
  const energyFromSatFatPercent = +((saturatedFatG * 9 / totalMacroEnergy) * 100).toFixed(1);
  const energyFromAddedSugarPercent = +((addedSugarsG * 4 / totalMacroEnergy) * 100).toFixed(1);

  // Serving values
  const servingSize = recipe.servingSizeG || 100;
  const servingFactor = servingSize / 100.0;

  const servingEnergyKcal = +(energyKcal * servingFactor).toFixed(1);
  const servingProteinG = +(proteinG * servingFactor).toFixed(2);
  const servingCarbsG = +(carbohydratesG * servingFactor).toFixed(2);
  const servingAddedSugarG = +(addedSugarsG * servingFactor).toFixed(2);
  const servingTotalFatG = +(totalFatG * servingFactor).toFixed(2);
  const servingSatFatG = +(saturatedFatG * servingFactor).toFixed(2);
  const servingSodiumMg = +(sodiumMg * servingFactor).toFixed(1);

  // ICMR-NIN 2024 RDA % calculations (per serving against standard 2000 kcal diet)
  const rdaPercentages = {
    energy: +((servingEnergyKcal / ICMR_NIN_2024_RDA.ENERGY_KCAL) * 100).toFixed(1),
    protein: +((servingProteinG / ICMR_NIN_2024_RDA.PROTEIN_G) * 100).toFixed(1),
    addedSugar: +((servingAddedSugarG / ICMR_NIN_2024_RDA.ADDED_SUGARS_G) * 100).toFixed(1),
    totalFat: +((servingTotalFatG / ICMR_NIN_2024_RDA.TOTAL_FAT_G) * 100).toFixed(1),
    saturatedFat: +((servingSatFatG / ICMR_NIN_2024_RDA.SATURATED_FAT_G) * 100).toFixed(1),
    sodium: +((servingSodiumMg / ICMR_NIN_2024_RDA.SODIUM_MG) * 100).toFixed(1),
    dietaryFiber: +(((dietaryFiberG * servingFactor) / ICMR_NIN_2024_RDA.DIETARY_FIBER_G) * 100).toFixed(1),
    calcium: +(((calciumMg * servingFactor) / ICMR_NIN_2024_RDA.CALCIUM_MG) * 100).toFixed(1),
    iron: +(((ironMg * servingFactor) / ICMR_NIN_2024_RDA.IRON_MG) * 100).toFixed(1),
  };

  // Costings
  const costPer100g = finishedYieldWeightG > 0 ? +((totalBatchCostINR / finishedYieldWeightG) * 100).toFixed(2) : 0;
  const costPerServing = +(costPer100g * servingFactor).toFixed(2);
  const totalUnitCost = costPerServing + (recipe.packagingCostPerUnit || 0);
  const marginMultiplier = 1 / (1 - (recipe.targetGrossMarginPercent || 40) / 100.0);
  const suggestedMSRP = +(totalUnitCost * marginMultiplier).toFixed(2);

  return {
    totalRawBatchWeightG,
    finishedYieldWeightG,
    batchCostINR: +totalBatchCostINR.toFixed(2),
    costPer100g,
    costPerServing,
    suggestedMSRP,
    energyKcal,
    calculatedMacroKcal,
    proteinG,
    carbohydratesG,
    totalSugarsG,
    addedSugarsG,
    totalFatG,
    saturatedFatG,
    transFatG,
    dietaryFiberG,
    sodiumMg,
    cholesterolMg,
    calciumMg,
    ironMg,
    energyFromProteinPercent,
    energyFromCarbPercent,
    energyFromFatPercent,
    energyFromSatFatPercent,
    energyFromAddedSugarPercent,
    servingEnergyKcal,
    servingProteinG,
    servingCarbsG,
    servingAddedSugarG,
    servingTotalFatG,
    servingSatFatG,
    servingSodiumMg,
    rdaPercentages,
  };
}

/**
 * Predicts High Fat, Sugar, Salt (HFSS) warning thresholds under FSSAI FOPL Guidelines
 */
export function evaluateHFSSScore(nutrition: CalculatedNutritionPer100g, isLiquid: boolean): HFSSScoreReport {
  const limits = isLiquid ? FSSAI_HFSS_THRESHOLDS.LIQUIDS : FSSAI_HFSS_THRESHOLDS.SOLIDS;
  const unitSuffix = isLiquid ? 'mg/100ml' : 'mg/100g';
  const gUnitSuffix = isLiquid ? 'g/100ml' : 'g/100g';

  const sodiumVal = nutrition.sodiumMg;
  const isHighSodium = sodiumVal > limits.SODIUM_MG;
  const sodiumSeverity = sodiumVal > limits.SODIUM_MG * 2 ? 'critical' : sodiumVal > limits.SODIUM_MG ? 'high' : sodiumVal > limits.SODIUM_MG * 0.7 ? 'moderate' : 'low';

  const sugarVal = nutrition.addedSugarsG;
  const isHighSugar = sugarVal > limits.ADDED_SUGARS_G;
  const sugarSeverity = sugarVal > limits.ADDED_SUGARS_G * 2 ? 'critical' : sugarVal > limits.ADDED_SUGARS_G ? 'high' : sugarVal > limits.ADDED_SUGARS_G * 0.7 ? 'moderate' : 'low';

  const satFatVal = nutrition.saturatedFatG;
  const isHighSatFat = satFatVal > limits.SAT_FAT_G;
  const satFatSeverity = satFatVal > limits.SAT_FAT_G * 2 ? 'critical' : satFatVal > limits.SAT_FAT_G ? 'high' : satFatVal > limits.SAT_FAT_G * 0.7 ? 'moderate' : 'low';

  const transFatVal = nutrition.transFatG;
  const isHighTransFat = transFatVal > limits.TRANS_FAT_G;
  const transFatSeverity = transFatVal > 0.5 ? 'critical' : transFatVal > limits.TRANS_FAT_G ? 'high' : 'low';

  const warningsList: string[] = [];
  if (isHighSodium) {
    warningsList.push(`HIGH SODIUM: ${sodiumVal}${unitSuffix} exceeds statutory threshold of ${limits.SODIUM_MG}${unitSuffix}`);
  }
  if (isHighSugar) {
    warningsList.push(`HIGH ADDED SUGAR: ${sugarVal}${gUnitSuffix} exceeds threshold of ${limits.ADDED_SUGARS_G}${gUnitSuffix}`);
  }
  if (isHighSatFat) {
    warningsList.push(`HIGH SATURATED FAT: ${satFatVal}${gUnitSuffix} exceeds limit of ${limits.SAT_FAT_G}${gUnitSuffix}`);
  }
  if (isHighTransFat) {
    warningsList.push(`HIGH TRANS FAT: ${transFatVal}${gUnitSuffix} exceeds limit of ${limits.TRANS_FAT_G}${gUnitSuffix}`);
  }

  const isHFSS = isHighSodium || isHighSugar || isHighSatFat || isHighTransFat;

  return {
    isHFSS,
    frontOfPackWarningRequired: isHFSS,
    sodiumAlert: {
      isHigh: isHighSodium,
      value: sodiumVal,
      threshold: limits.SODIUM_MG,
      unit: unitSuffix,
      severity: sodiumSeverity,
    },
    sugarAlert: {
      isHigh: isHighSugar,
      value: sugarVal,
      threshold: limits.ADDED_SUGARS_G,
      unit: gUnitSuffix,
      severity: sugarSeverity,
    },
    satFatAlert: {
      isHigh: isHighSatFat,
      value: satFatVal,
      threshold: limits.SAT_FAT_G,
      unit: gUnitSuffix,
      severity: satFatSeverity,
    },
    transFatAlert: {
      isHigh: isHighTransFat,
      value: transFatVal,
      threshold: limits.TRANS_FAT_G,
      unit: gUnitSuffix,
      severity: transFatSeverity,
    },
    warningsList,
  };
}

/**
 * Statutory FSSAI Nutrition & Health Claims Verification
 * Evaluates claims under FSSAI (Advertising and Claims) Regulations 2018
 */
export function validateStatutoryClaims(nutrition: CalculatedNutritionPer100g, isLiquid: boolean): ClaimValidationResult[] {
  const results: ClaimValidationResult[] = [];

  // 1. Trans-Fat Free Claim
  const transFatEligible = nutrition.transFatG < 0.2 && nutrition.saturatedFatG <= 1.5;
  results.push({
    claimId: 'claim_trans_fat_free',
    claimTitle: 'Trans-Fat Free / Zero Trans Fat',
    status: transFatEligible ? 'ELIGIBLE' : 'INELIGIBLE',
    statutoryCriteria: 'Must contain less than 0.2g trans fat per 100g/100ml and max 1.5g saturated fat.',
    currentValueDescription: `Trans Fat: ${nutrition.transFatG}g, Sat Fat: ${nutrition.saturatedFatG}g per 100g`,
    fssaiClause: 'FSS (Advertising and Claims) Regulations 2018, Schedule-I Item 4',
  });

  // 2. High Protein / Source of Protein
  const proteinServing = nutrition.servingProteinG;
  const isHighProtein = proteinServing >= 10.8; // >= 20% of RDA (54g * 0.20 = 10.8g)
  const isSourceOfProtein = proteinServing >= 5.4; // >= 10% of RDA (5.4g)
  results.push({
    claimId: 'claim_high_protein',
    claimTitle: 'High Protein / Rich in Protein',
    status: isHighProtein ? 'ELIGIBLE' : isSourceOfProtein ? 'QUALIFIED_WITH_CONDITIONS' : 'INELIGIBLE',
    statutoryCriteria: 'High Protein requires >= 20% of RDA (10.8g/serving). Source of Protein requires >= 10% RDA (5.4g/serving).',
    currentValueDescription: `Protein per serving: ${proteinServing}g (${nutrition.rdaPercentages.protein}% RDA)`,
    fssaiClause: 'FSS (Advertising and Claims) 2018, Schedule-I Item 1',
  });

  // 3. Low Sodium / Very Low Sodium
  const sodiumVal = nutrition.sodiumMg;
  const isVeryLowSodium = sodiumVal <= 40;
  const isLowSodium = sodiumVal <= 120;
  results.push({
    claimId: 'claim_low_sodium',
    claimTitle: 'Low Sodium / Salt',
    status: isLowSodium ? 'ELIGIBLE' : 'INELIGIBLE',
    statutoryCriteria: 'Low Sodium requires <= 120 mg/100g. Very Low Sodium requires <= 40 mg/100g.',
    currentValueDescription: `Sodium: ${sodiumVal} mg/100g ${isVeryLowSodium ? '(Qualifies for Very Low Sodium!)' : ''}`,
    fssaiClause: 'FSS (Advertising and Claims) 2018, Schedule-I Item 5',
  });

  // 4. Low Sugar / Sugar Free / No Added Sugar
  const isSugarFree = nutrition.totalSugarsG <= 0.5;
  const isLowSugar = isLiquid ? nutrition.totalSugarsG <= 2.5 : nutrition.totalSugarsG <= 5.0;
  const isNoAddedSugar = nutrition.addedSugarsG === 0;
  results.push({
    claimId: 'claim_sugar_claims',
    claimTitle: isSugarFree ? 'Sugar Free' : isLowSugar ? 'Low Sugar' : isNoAddedSugar ? 'No Added Sugar' : 'Reduced Sugar',
    status: (isSugarFree || isLowSugar || isNoAddedSugar) ? 'ELIGIBLE' : 'INELIGIBLE',
    statutoryCriteria: 'Sugar Free: <= 0.5g/100g. Low Sugar: <= 5g/100g (solid) or <= 2.5g/100ml (liquid). No Added Sugar: 0g added sugar.',
    currentValueDescription: `Total Sugars: ${nutrition.totalSugarsG}g, Added Sugars: ${nutrition.addedSugarsG}g per 100g`,
    fssaiClause: 'FSS (Advertising and Claims) 2018, Schedule-I Item 3',
  });

  // 5. High Dietary Fiber / Source of Fiber
  const fiber100g = nutrition.dietaryFiberG;
  const isHighFiber = fiber100g >= 6.0;
  const isSourceOfFiber = fiber100g >= 3.0;
  results.push({
    claimId: 'claim_dietary_fiber',
    claimTitle: 'High Fiber / Source of Dietary Fiber',
    status: isHighFiber ? 'ELIGIBLE' : isSourceOfFiber ? 'QUALIFIED_WITH_CONDITIONS' : 'INELIGIBLE',
    statutoryCriteria: 'High Fiber requires >= 6.0g/100g. Source of Fiber requires >= 3.0g/100g.',
    currentValueDescription: `Dietary Fiber: ${fiber100g}g per 100g`,
    fssaiClause: 'FSS (Advertising and Claims) 2018, Schedule-I Item 2',
  });

  // 6. Low Saturated Fat
  const satFatVal = nutrition.saturatedFatG;
  const isLowSatFat = isLiquid ? satFatVal <= 0.75 : satFatVal <= 1.5;
  results.push({
    claimId: 'claim_low_sat_fat',
    claimTitle: 'Low Saturated Fat',
    status: isLowSatFat ? 'ELIGIBLE' : 'INELIGIBLE',
    statutoryCriteria: 'Low Sat Fat requires <= 1.5g/100g (solid) or <= 0.75g/100ml (liquid) and sat fat must not provide > 10% of total energy.',
    currentValueDescription: `Saturated Fat: ${satFatVal}g per 100g (${nutrition.energyFromSatFatPercent}% of total kcal)`,
    fssaiClause: 'FSS (Advertising and Claims) 2018, Schedule-I Item 4',
  });

  return results;
}
