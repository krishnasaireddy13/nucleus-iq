export type RuleCategory = 'Ingredients' | 'Allergens' | 'Nutrition' | 'Labelling' | 'Legal Metrology' | (string & {});

export type RuleSeverity = 'CRITICAL' | 'MAJOR' | 'MINOR';

export type RuleType = 'SEQUENCE_CHECK' | 'REGEX_MATCH' | 'ALLERGEN_TRIGGER' | 'REQUIRED_FIELDS' | 'MATH_CHECK';

export interface UserProfile {
  uid: string;
  email: string;
  companyName: string;
  createdAt: string;
}

export interface RegulatoryRule {
  ruleCode: string;
  title: string;
  description: string;
  clauseReference: string;
  category: RuleCategory;
  severity: RuleSeverity;
  ruleType: RuleType;
  ruleConfig?: Record<string, any>;
  // User Excel Format Specific Fields:
  whatShouldBeThere?: string;
  whyShouldItBeThere?: string;
  whatShouldLabelMateCheck?: string;
  ifAbsentNonCompliant?: string;
  correctiveAction?: string;
}

export interface IngredientItem {
  id: string;
  name: string;
  percentage: number;
  isAllergen: boolean;
  allergenCategory?: string;
  insNumber?: string; // INS Number for additives e.g., INS 330, INS 415
}

export interface NutritionInfo {
  energyKcal: number;
  proteinG: number;
  carbsG: number;
  totalSugarsG: number;
  addedSugarsG: number;
  totalFatG: number;
  satFatG: number;
  saturatedFatG?: number;
  transFatG: number;
  sodiumMg: number;
}

export type NetQuantityUnit = 'g' | 'kg' | 'ml' | 'L';

export interface ManufacturerDetails {
  name: string;
  address: string;
  email?: string;
  customerCarePhone?: string;
}

export interface BatchDetails {
  batchNo: string;
  mfgDate: string; // YYYY-MM-DD
  bestBeforeMonths?: number;
  expiryDate?: string; // YYYY-MM-DD
}

export interface Product {
  id: string;
  userId: string;
  productName: string;
  brandName: string;
  category: string;
  fcsCode?: string;
  fcsCategoryCode?: string;
  isVeg: boolean;
  fssaiLicenseNo: string;
  netQuantity: number;
  netQuantityUnit: NetQuantityUnit;
  servingSizeG: number;
  servingsPerPack: number;
  ingredients: IngredientItem[];
  allergensDeclaredString: string;
  allergens?: string[];
  nutrition: NutritionInfo;
  manufacturerDetails: ManufacturerDetails;
  batchInfo: BatchDetails;
  claims: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceIssue {
  ruleCode: string;
  ruleTitle?: string;
  severity: RuleSeverity;
  category: RuleCategory;
  field: string;
  issueMessage: string;
  clauseReference: string;
  suggestedFix: string;
  explanation?: string;
  actionableCorrection?: string;
}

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

export interface ComplianceReport {
  id: string;
  productId: string;
  overallScore: number; // 0 to 100
  criticalCount: number;
  majorCount: number;
  minorCount: number;
  isCompliant: boolean;
  issues: ComplianceIssue[];
  validatedAt: string;
  // Audit tracking fields
  totalRulesChecked?: number;
  rulesPass?: number;
  rulesFail?: number;
  ruleEvaluations?: RuleEvaluation[];
}

export interface AIExplanationResult {
  plainEnglishExplanation: string;
  actionableCorrection: string;
}
