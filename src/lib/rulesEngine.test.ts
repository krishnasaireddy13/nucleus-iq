import { validateProduct, calculateComplianceScore, calculateFormulationSum, getTrueWetWeightOrder } from './rulesEngine';
import { Product } from '../types/fssai';

/**
 * Test Runner / Assertion Utility for Rules Engine
 */
export function runRulesEngineTests(): { passed: boolean; testResults: Array<{ name: string; success: boolean; details?: string }> } {
  const testResults: Array<{ name: string; success: boolean; details?: string }> = [];

  // Helper mock product builder
  const createMockProduct = (overrides?: Partial<Product>): Product => ({
    id: 'prod_test_001',
    userId: 'user_001',
    productName: 'Crunchy Chocolate Almond Cookies',
    brandName: 'NutriBite',
    category: 'Biscuits & Cookies',
    isVeg: true,
    fssaiLicenseNo: '10020022001234', // valid 14 digit
    netQuantity: 200,
    netQuantityUnit: 'g',
    servingSizeG: 25,
    servingsPerPack: 8,
    ingredients: [
      { id: '1', name: 'Refined Wheat Flour (Maida)', percentage: 45, isAllergen: true, allergenCategory: 'Gluten' },
      { id: '2', name: 'Sugar', percentage: 25, isAllergen: false },
      { id: '3', name: 'Edible Vegetable Oil (Palm)', percentage: 15, isAllergen: false },
      { id: '4', name: 'Almonds', percentage: 10, isAllergen: true, allergenCategory: 'Nuts' },
      { id: '5', name: 'Cocoa Powder', percentage: 5, isAllergen: false },
    ],
    allergensDeclaredString: 'CONTAINS: REFINED WHEAT FLOUR (MAIDA), ALMONDS',
    nutrition: {
      energyKcal: 480,
      proteinG: 7.5,
      carbsG: 64,
      totalSugarsG: 26,
      addedSugarsG: 24,
      totalFatG: 22,
      satFatG: 10,
      transFatG: 0.1,
      sodiumMg: 180,
    },
    manufacturerDetails: {
      name: 'NutriBite Foods Pvt Ltd',
      address: 'Plot 42, Food Park, Pune, MH 411001',
      customerCarePhone: '1800-123-4567',
    },
    batchInfo: {
      batchNo: 'NB-2026-08',
      mfgDate: '2026-08-01',
      bestBeforeMonths: 6,
    },
    claims: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  });

  // TEST 1: Fully Compliant Product
  try {
    const validProd = createMockProduct();
    const report = validateProduct(validProd);
    const pass = report.isCompliant && report.overallScore === 100 && report.issues.length === 0;
    testResults.push({
      name: 'Test 1: Fully Compliant Product (Score = 100)',
      success: pass,
      details: pass ? 'Passed with 100% score and 0 issues' : `Failed. Issues count: ${report.issues.length}`,
    });
  } catch (err: any) {
    testResults.push({ name: 'Test 1: Fully Compliant Product', success: false, details: err.message });
  }

  // TEST 2: FSSAI_LIC_001 (Invalid License Number Format)
  try {
    const invalidLicProd = createMockProduct({ fssaiLicenseNo: '12345' }); // only 5 digits
    const report = validateProduct(invalidLicProd);
    const issue = report.issues.find((i) => i.ruleCode === 'FSSAI_LIC_001');
    const pass = issue !== undefined && issue.severity === 'CRITICAL' && report.criticalCount >= 1;
    testResults.push({
      name: 'Test 2: FSSAI_LIC_001 Invalid License Detection',
      success: pass,
      details: pass ? 'Detected non-14-digit license number as CRITICAL' : 'Failed to flag invalid license',
    });
  } catch (err: any) {
    testResults.push({ name: 'Test 2: FSSAI_LIC_001', success: false, details: err.message });
  }

  // TEST 3: FSSAI_ING_001 (Ingredient Descending Order Failure)
  try {
    const outOfOrderProd = createMockProduct({
      ingredients: [
        { id: '1', name: 'Refined Wheat Flour', percentage: 20, isAllergen: true }, // lower % before higher %
        { id: '2', name: 'Sugar', percentage: 50, isAllergen: false },
        { id: '3', name: 'Palm Oil', percentage: 30, isAllergen: false },
      ],
    });
    const report = validateProduct(outOfOrderProd);
    const issue = report.issues.find((i) => i.ruleCode === 'FSSAI_ING_001');
    const pass = issue !== undefined && issue.severity === 'MAJOR';
    testResults.push({
      name: 'Test 3: FSSAI_ING_001 Out of Descending Order Detection',
      success: pass,
      details: pass ? 'Detected out-of-order ingredients as MAJOR violation' : 'Failed to flag out-of-order ingredients',
    });
  } catch (err: any) {
    testResults.push({ name: 'Test 3: FSSAI_ING_001', success: false, details: err.message });
  }

  // TEST 4: FSSAI_ALG_001 (Missing Allergen Statement)
  try {
    const noAllergenWarningProd = createMockProduct({
      allergensDeclaredString: '', // Empty allergen statement despite wheat & almonds in ingredients
    });
    const report = validateProduct(noAllergenWarningProd);
    const issue = report.issues.find((i) => i.ruleCode === 'FSSAI_ALG_001');
    const pass = issue !== undefined && issue.severity === 'CRITICAL';
    testResults.push({
      name: 'Test 4: FSSAI_ALG_001 Missing Allergen Warning Box',
      success: pass,
      details: pass ? 'Flagged missing allergen warning box as CRITICAL' : 'Failed to flag missing allergen statement',
    });
  } catch (err: any) {
    testResults.push({ name: 'Test 4: FSSAI_ALG_001', success: false, details: err.message });
  }

  // TEST 5: FSSAI_NUT_001 (Incomplete / Negative Nutrition Values)
  try {
    const missingNutProd = createMockProduct({
      nutrition: {
        energyKcal: -50, // negative
        proteinG: 5,
        carbsG: 40,
        totalSugarsG: 10,
        addedSugarsG: 5,
        totalFatG: 10,
        satFatG: 2,
        transFatG: 0,
        sodiumMg: 100,
      },
    });
    const report = validateProduct(missingNutProd);
    const issue = report.issues.find((i) => i.ruleCode === 'FSSAI_NUT_001');
    const pass = issue !== undefined && issue.severity === 'MAJOR';
    testResults.push({
      name: 'Test 5: FSSAI_NUT_001 Negative/Missing Nutrition Value',
      success: pass,
      details: pass ? 'Flagged negative energyKcal as MAJOR violation' : 'Failed to flag nutrition error',
    });
  } catch (err: any) {
    testResults.push({ name: 'Test 5: FSSAI_NUT_001', success: false, details: err.message });
  }

  // TEST 6: FSSAI_MET_001 (Invalid Legal Metrology Net Quantity Unit)
  try {
    const invalidUnitProd = createMockProduct({
      netQuantityUnit: 'lbs' as any, // non metric
    });
    const report = validateProduct(invalidUnitProd);
    const issue = report.issues.find((i) => i.ruleCode === 'FSSAI_MET_001');
    const pass = issue !== undefined && issue.severity === 'MINOR';
    testResults.push({
      name: 'Test 6: FSSAI_MET_001 Invalid Imperial Unit Flagging',
      success: pass,
      details: pass ? 'Flagged non-metric unit "lbs" as MINOR violation' : 'Failed to flag invalid net quantity unit',
    });
  } catch (err: any) {
    testResults.push({ name: 'Test 6: FSSAI_MET_001', success: false, details: err.message });
  }

  // TEST 7: Compliance Score Calculation Test
  try {
    const score = calculateComplianceScore(1, 1, 1); // 100 - (30 + 10 + 5) = 55
    const pass = score === 55;
    testResults.push({
      name: 'Test 7: Compliance Score Formula (1 Critical + 1 Major + 1 Minor = 55)',
      success: pass,
      details: pass ? 'Calculated score 55 correctly' : `Score returned: ${score}`,
    });
  } catch (err: any) {
    testResults.push({ name: 'Test 7: Score Formula', success: false, details: err.message });
  }

  const allPassed = testResults.every((t) => t.success);
  return { passed: allPassed, testResults };
}
