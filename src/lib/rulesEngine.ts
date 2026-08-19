import { Product, ComplianceReport, ComplianceIssue, RegulatoryRule } from '../types/fssai';

/**
 * Empty catalogs — all rules come from user's database via Excel import
 */
export const INITIAL_DEFAULT_RULES: RegulatoryRule[] = [];
export const FSSAI_RULES_CATALOG: RegulatoryRule[] = [];

/**
 * Calculates overall FSSAI compliance score (0–100%) based on issue severity counts.
 */
export function calculateComplianceScore(criticalCount: number, majorCount: number, minorCount: number): number {
  let score = 100;
  score -= criticalCount * 30;
  score -= majorCount * 10;
  score -= minorCount * 5;
  return Math.max(0, Math.min(100, score));
}

/**
 * Calculates sum of ingredient raw percentages.
 */
export function calculateFormulationSum(ingredients: Product['ingredients']): number {
  if (!ingredients || ingredients.length === 0) return 0;
  const rawSum = ingredients.reduce((sum, ing) => sum + (ing.percentage || 0), 0);
  return Number(rawSum.toFixed(2));
}

/**
 * Re-orders ingredients in strict descending percentage order.
 */
export function getTrueWetWeightOrder(ingredients: Product['ingredients']): Product['ingredients'] {
  if (!ingredients || ingredients.length === 0) return [];
  return [...ingredients].sort((a, b) => (b.percentage || 0) - (a.percentage || 0));
}

/**
 * Pre-Audit Readiness Guard
 */
export function validateProductReadiness(product: Product): { isReady: boolean; missingFields: string[] } {
  const missing: string[] = [];
  if (!product.productName || product.productName.trim().length === 0) missing.push('Product Name');
  if (!product.brandName || product.brandName.trim().length === 0) missing.push('Brand Name');
  if (!product.fssaiLicenseNo || product.fssaiLicenseNo.trim().length !== 14) missing.push('14-digit FSSAI License Number');
  if (!product.netQuantity || product.netQuantity <= 0) missing.push('Net Quantity (> 0)');
  if (!product.ingredients || product.ingredients.length === 0) missing.push('At least 1 Ingredient');
  return { isReady: missing.length === 0, missingFields: missing };
}

// ─── KEYWORD FIELD MAPPER ────────────────────────────────────────────────────
// Maps keywords found in rule's `whatShouldLabelMateCheck` to product fields.
// This lets 1000+ user-imported rules dynamically bind to product data.

interface FieldCheck {
  fieldPath: string;
  getValue: (p: Product) => string | number | boolean | undefined;
  isEmpty: (val: any) => boolean;
}

const FIELD_KEYWORD_MAP: Array<{ keywords: string[]; check: FieldCheck }> = [
  {
    keywords: ['food name', 'product name', 'name of the food', 'front panel', 'principal display'],
    check: {
      fieldPath: 'productName',
      getValue: (p) => p.productName,
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['brand name', 'brand'],
    check: {
      fieldPath: 'brandName',
      getValue: (p) => p.brandName,
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['fssai', 'license', 'licence', '14-digit', '14 digit', 'foscos'],
    check: {
      fieldPath: 'fssaiLicenseNo',
      getValue: (p) => p.fssaiLicenseNo,
      isEmpty: (v) => !v || !/^[0-9]{14}$/.test(String(v)),
    },
  },
  {
    keywords: ['ingredient', 'composition', 'formulation', 'raw material'],
    check: {
      fieldPath: 'ingredients',
      getValue: (p) => (p.ingredients || []).length > 0 ? p.ingredients.map((i) => i.name).join(', ') : '',
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['allergen', 'contains:', 'gluten', 'milk', 'soy', 'nut', 'egg', 'fish', 'crustacean', 'sulphite'],
    check: {
      fieldPath: 'allergensDeclaredString',
      getValue: (p) => p.allergensDeclaredString,
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['nutrition', 'energy', 'protein', 'carbohydrate', 'fat', 'sodium', 'sugar', 'nutritional information', 'nutrition fact'],
    check: {
      fieldPath: 'nutrition',
      getValue: (p) => p.nutrition ? JSON.stringify(p.nutrition) : '',
      isEmpty: (v) => {
        if (!v) return true;
        try {
          const n = typeof v === 'string' ? JSON.parse(v) : v;
          return n.energyKcal === 0 && n.proteinG === 0 && n.carbsG === 0;
        } catch { return true; }
      },
    },
  },
  {
    keywords: ['net quantity', 'net content', 'net weight', 'net volume', 'metric unit'],
    check: {
      fieldPath: 'netQuantity',
      getValue: (p) => p.netQuantity,
      isEmpty: (v) => !v || Number(v) <= 0,
    },
  },
  {
    keywords: ['manufacturer', 'packer', 'importer', 'marketer', 'address'],
    check: {
      fieldPath: 'manufacturerDetails',
      getValue: (p) => p.manufacturerDetails?.name,
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['batch', 'lot number', 'lot no'],
    check: {
      fieldPath: 'batchInfo.batchNo',
      getValue: (p) => p.batchInfo?.batchNo,
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['date of manufacture', 'manufacturing date', 'mfg date', 'date of mfg'],
    check: {
      fieldPath: 'batchInfo.mfgDate',
      getValue: (p) => p.batchInfo?.mfgDate,
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['best before', 'expiry', 'use by', 'shelf life', 'best by'],
    check: {
      fieldPath: 'batchInfo.bestBeforeMonths',
      getValue: (p) => p.batchInfo?.bestBeforeMonths || p.batchInfo?.expiryDate,
      isEmpty: (v) => !v || (typeof v === 'number' && v <= 0),
    },
  },
  {
    keywords: ['veg', 'non-veg', 'vegetarian', 'non vegetarian', 'green dot', 'brown dot'],
    check: {
      fieldPath: 'isVeg',
      getValue: (p) => p.isVeg !== undefined ? String(p.isVeg) : undefined,
      isEmpty: (v) => v === undefined || v === null,
    },
  },
  {
    keywords: ['serving size', 'serving', 'per serve'],
    check: {
      fieldPath: 'servingSizeG',
      getValue: (p) => p.servingSizeG,
      isEmpty: (v) => !v || Number(v) <= 0,
    },
  },
  {
    keywords: ['category', 'food category', 'product category', 'type of food'],
    check: {
      fieldPath: 'category',
      getValue: (p) => p.category,
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['claim', 'health claim', 'nutrition claim', 'no added sugar', 'sugar free', 'low fat', 'high protein'],
    check: {
      fieldPath: 'claims',
      getValue: (p) => (p.claims || []).join(', '),
      isEmpty: () => false, // claims are optional; rule will provide context
    },
  },
  {
    keywords: ['customer care', 'consumer care', 'helpline', 'toll free', 'contact'],
    check: {
      fieldPath: 'manufacturerDetails.customerCarePhone',
      getValue: (p) => p.manufacturerDetails?.customerCarePhone,
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['email', 'e-mail'],
    check: {
      fieldPath: 'manufacturerDetails.email',
      getValue: (p) => p.manufacturerDetails?.email,
      isEmpty: (v) => !v || String(v).trim().length === 0,
    },
  },
  {
    keywords: ['ins number', 'ins no', 'additive', 'food additive', 'e number'],
    check: {
      fieldPath: 'ingredients.insNumber',
      getValue: (p) => {
        const additives = (p.ingredients || []).filter((i) => i.insNumber);
        return additives.map((a) => `${a.name} (${a.insNumber})`).join(', ');
      },
      isEmpty: () => false, // not always required
    },
  },
  {
    keywords: ['trans fat', 'trans-fat'],
    check: {
      fieldPath: 'nutrition.transFatG',
      getValue: (p) => p.nutrition?.transFatG,
      isEmpty: (v) => v === undefined || v === null,
    },
  },
  {
    keywords: ['added sugar', 'added sugars'],
    check: {
      fieldPath: 'nutrition.addedSugarsG',
      getValue: (p) => p.nutrition?.addedSugarsG,
      isEmpty: (v) => v === undefined || v === null,
    },
  },
  {
    keywords: ['saturated fat', 'sat fat'],
    check: {
      fieldPath: 'nutrition.satFatG',
      getValue: (p) => p.nutrition?.satFatG,
      isEmpty: (v) => v === undefined || v === null,
    },
  },
];

/**
 * Finds the best matching field check for a rule based on its inspection text.
 * Returns null if no keyword match is found (rule is informational / context-only).
 */
function findFieldCheckForRule(rule: RegulatoryRule): FieldCheck | null {
  const searchText = [
    rule.whatShouldLabelMateCheck || '',
    rule.whatShouldBeThere || '',
    rule.title || '',
    rule.description || '',
  ].join(' ').toLowerCase();

  let bestMatch: { check: FieldCheck; matchCount: number } | null = null;

  for (const entry of FIELD_KEYWORD_MAP) {
    let matchCount = 0;
    for (const kw of entry.keywords) {
      if (searchText.includes(kw.toLowerCase())) {
        matchCount++;
      }
    }
    if (matchCount > 0 && (!bestMatch || matchCount > bestMatch.matchCount)) {
      bestMatch = { check: entry.check, matchCount };
    }
  }

  return bestMatch ? bestMatch.check : null;
}

// ─── CORE COMPLIANCE VALIDATION ENGINE ───────────────────────────────────────
// Evaluates product against ALL user-imported database rules + system checks.

export interface RuleEvaluation {
  ruleCode: string;
  ruleTitle: string;
  severity: 'CRITICAL' | 'MAJOR' | 'MINOR';
  clauseReference: string;
  fieldChecked: string;
  passed: boolean;
  issueMessage?: string;
  suggestedFix?: string;
}

export function validateProduct(product: Product, customRules?: RegulatoryRule[]): ComplianceReport {
  const issues: ComplianceIssue[] = [];
  const ruleEvaluations: RuleEvaluation[] = [];

  // ── SYSTEM CORE CHECKS (always active regardless of imported rules) ──────

  // 1: FSSAI License Number (14-digit)
  const licenseRegex = /^[0-9]{14}$/;
  if (!product.fssaiLicenseNo || !licenseRegex.test(product.fssaiLicenseNo)) {
    issues.push({
      ruleCode: 'SYS-LIC-001',
      ruleTitle: '14-Digit FSSAI License Number Validation',
      severity: 'CRITICAL',
      category: 'Labelling',
      field: 'fssaiLicenseNo',
      clauseReference: 'FSSAI L&D Regulations 2020, Sec 2.1.1',
      issueMessage: `Invalid FSSAI License Number: "${product.fssaiLicenseNo || ''}". Must be exactly 14 digits.`,
      suggestedFix: 'Enter a valid 14-digit FSSAI license number (e.g., 10020022001234).',
    });
    ruleEvaluations.push({ ruleCode: 'SYS-LIC-001', ruleTitle: '14-Digit FSSAI License', severity: 'CRITICAL', clauseReference: 'Sec 2.1.1', fieldChecked: 'fssaiLicenseNo', passed: false });
  } else {
    ruleEvaluations.push({ ruleCode: 'SYS-LIC-001', ruleTitle: '14-Digit FSSAI License', severity: 'CRITICAL', clauseReference: 'Sec 2.1.1', fieldChecked: 'fssaiLicenseNo', passed: true });
  }

  // 2: Ingredient Descending Order
  if (product.ingredients && product.ingredients.length > 1) {
    let isDescending = true;
    let failedPair: { prev: string; prevPct: number; curr: string; currPct: number } | null = null;
    for (let i = 0; i < product.ingredients.length - 1; i++) {
      const prev = product.ingredients[i];
      const next = product.ingredients[i + 1];
      if ((prev.percentage || 0) < (next.percentage || 0)) {
        isDescending = false;
        failedPair = { prev: prev.name, prevPct: prev.percentage, curr: next.name, currPct: next.percentage };
        break;
      }
    }
    if (!isDescending && failedPair) {
      issues.push({
        ruleCode: 'SYS-ING-001',
        ruleTitle: 'Descending Order of Ingredients',
        severity: 'MAJOR',
        category: 'Ingredients',
        field: 'ingredients',
        clauseReference: 'FSSR L&D Regulations 2020, Sec 2.2.2(1)',
        issueMessage: `"${failedPair.curr}" (${failedPair.currPct}%) listed after "${failedPair.prev}" (${failedPair.prevPct}%) — violates descending weight order.`,
        suggestedFix: 'Reorder ingredients in strict descending order of formulation percentage.',
      });
    }
    ruleEvaluations.push({ ruleCode: 'SYS-ING-001', ruleTitle: 'Descending Ingredient Order', severity: 'MAJOR', clauseReference: 'Sec 2.2.2(1)', fieldChecked: 'ingredients', passed: isDescending });
  }

  // 3: Formulation Sum = 100%
  const totalSum = calculateFormulationSum(product.ingredients);
  const sumValid = Math.abs(totalSum - 100) <= 0.1 || !product.ingredients || product.ingredients.length === 0;
  if (!sumValid) {
    issues.push({
      ruleCode: 'SYS-ING-002',
      ruleTitle: 'Formulation Balance (100%)',
      severity: 'MINOR',
      category: 'Ingredients',
      field: 'ingredients',
      clauseReference: 'FSSAI Quality Control Standards',
      issueMessage: `Total formulation = ${totalSum}%. Must equal exactly 100.0%.`,
      suggestedFix: 'Adjust ingredient percentages so their sum equals 100%.',
    });
  }
  ruleEvaluations.push({ ruleCode: 'SYS-ING-002', ruleTitle: 'Formulation Balance (100%)', severity: 'MINOR', clauseReference: 'QC Standards', fieldChecked: 'ingredients', passed: sumValid });

  // 4: Allergen Declaration
  const allergenIngs = (product.ingredients || []).filter((ing) => ing.isAllergen);
  let allergenPassed = true;
  if (allergenIngs.length > 0) {
    const declared = (product.allergensDeclaredString || '').trim().toLowerCase();
    if (declared.length === 0) {
      allergenPassed = false;
      const names = allergenIngs.map((a) => a.name).join(', ');
      issues.push({
        ruleCode: 'SYS-ALG-001',
        ruleTitle: 'Mandatory Allergen Statement',
        severity: 'CRITICAL',
        category: 'Allergens',
        field: 'allergensDeclaredString',
        clauseReference: 'FSSR L&D Regulations 2020, Sec 2.2.2(4)',
        issueMessage: `Formulation contains allergens (${names}), but allergen declaration is missing.`,
        suggestedFix: `Add: "CONTAINS: ${names.toUpperCase()}".`,
      });
    }
  }
  ruleEvaluations.push({ ruleCode: 'SYS-ALG-001', ruleTitle: 'Allergen Declaration', severity: 'CRITICAL', clauseReference: 'Sec 2.2.2(4)', fieldChecked: 'allergensDeclaredString', passed: allergenPassed });

  // ── DYNAMIC EVALUATION OF ALL USER-IMPORTED DATABASE RULES ──────────────
  // This is the critical section: every rule from the user's Excel import
  // (PI-001 through PI-999+) is checked against the product.

  if (customRules && customRules.length > 0) {
    for (const rule of customRules) {
      const fieldCheck = findFieldCheckForRule(rule);

      if (fieldCheck) {
        const value = fieldCheck.getValue(product);
        const missing = fieldCheck.isEmpty(value);

        if (missing) {
          // Only add issue if not already reported by a system check
          if (!issues.some((i) => i.ruleCode === rule.ruleCode)) {
            issues.push({
              ruleCode: rule.ruleCode,
              ruleTitle: rule.title,
              severity: rule.severity,
              category: rule.category || 'Labelling',
              field: fieldCheck.fieldPath,
              clauseReference: rule.clauseReference,
              issueMessage: rule.ifAbsentNonCompliant || `Non-compliant: ${rule.title}`,
              suggestedFix: rule.correctiveAction || 'Update food label to comply with this regulation.',
            });
          }
          ruleEvaluations.push({
            ruleCode: rule.ruleCode,
            ruleTitle: rule.title,
            severity: rule.severity,
            clauseReference: rule.clauseReference,
            fieldChecked: fieldCheck.fieldPath,
            passed: false,
            issueMessage: rule.ifAbsentNonCompliant,
            suggestedFix: rule.correctiveAction,
          });
        } else {
          ruleEvaluations.push({
            ruleCode: rule.ruleCode,
            ruleTitle: rule.title,
            severity: rule.severity,
            clauseReference: rule.clauseReference,
            fieldChecked: fieldCheck.fieldPath,
            passed: true,
          });
        }
      } else {
        // No keyword match — treat as informational / context rule (auto-pass)
        ruleEvaluations.push({
          ruleCode: rule.ruleCode,
          ruleTitle: rule.title,
          severity: rule.severity,
          clauseReference: rule.clauseReference,
          fieldChecked: 'informational',
          passed: true,
        });
      }
    }
  }

  // ── SCORE CALCULATION ──────────────────────────────────────────────────────
  const criticalCount = issues.filter((i) => i.severity === 'CRITICAL').length;
  const majorCount = issues.filter((i) => i.severity === 'MAJOR').length;
  const minorCount = issues.filter((i) => i.severity === 'MINOR').length;
  const overallScore = calculateComplianceScore(criticalCount, majorCount, minorCount);
  const isCompliant = issues.length === 0 && overallScore === 100;

  return {
    id: `report_${product.id}_${Date.now()}`,
    productId: product.id,
    overallScore,
    criticalCount,
    majorCount,
    minorCount,
    isCompliant,
    issues,
    validatedAt: new Date().toISOString(),
    totalRulesChecked: ruleEvaluations.length,
    rulesPass: ruleEvaluations.filter((r) => r.passed).length,
    rulesFail: ruleEvaluations.filter((r) => !r.passed).length,
    ruleEvaluations,
  };
}
