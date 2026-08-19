export type RuleSeverity = 'CRITICAL' | 'MAJOR' | 'MINOR';

export type EvaluationType =
  | 'PRESENCE'
  | 'RANGE'
  | 'REGEX'
  | 'ARRAY_DESCENDING'
  | 'QUID_CHECK'
  | 'ALLERGEN_CHECK'
  | 'INS_LOOKUP'
  | 'NUTRITION_CALCULATION'
  | 'RESTRICTED_WORDS'
  | 'FSSAI_LICENSE_CHECK'
  | 'FONT_SIZE_CHECK'
  | 'SYMBOL_CHECK'
  | 'RECIPE_RECONCILIATION';

/**
 * Enterprise FSSAIRuleRecord Schema:
 * Preserves Regulatory Master business/legal parameters + technical automated execution fields.
 */
export interface FSSAIRuleRecord {
  // Business / Legal Parameters (Preserved from Regulatory Master)
  provisional_rule_id: string;        // e.g., "TMP-00008"
  original_rule_id: string;           // e.g., "PI-008", "ING-009", "ADD-015"
  module_id: string;                  // LM-M01 to LM-M30
  checklist: string;                  // Name of the checklist module
  attribute_id: string;               // ATTR-001 to ATTR-114
  regulation_reference: string;       // e.g., "FSS (Advertising and Claims) Regulations, 2018 – Reg. 4(4)"
  what_should_be_there: string;      // Legal statutory requirement
  why: string;                        // Regulatory rationale
  validation_check: string;           // Human verification instruction
  non_compliance_consequence: string; // Statutory penalty or risk
  corrective_action: string;          // Actionable remediation steps
  severity: RuleSeverity;

  // Technical Engine Parameters (For Automated Evaluation)
  applicable_fcs_codes: string[];     // ["ALL"] or specific codes ["01.0", "01.1.2"]
  excluded_fcs_codes: string[];       // e.g. ["13.1"] (infant foods excluded)
  target_field: string;               // Dot-notation path to the JSON input
  evaluation_type: EvaluationType;
  rule_parameters: Record<string, any>; // JSON object for thresholds, sort keys, regex patterns
  is_active: boolean;

  // Multi-Authority Extended Fields
  regulatory_body?: string;           // e.g. "FSSAI", "AGMARK", "BIS", "Legal Metrology", "EIC", "APEDA", "MPEDA", "Spices Board", "Tea Board", "Coffee Board", "Coconut Development Board", "AQCS", "DPPQS", "Ministry of AYUSH"
  module_corrected?: string;          // e.g. "Y", "N", "N-newly-added"
  content_status?: string;            // e.g. "VERIFIED", "NEEDS_REWRITE"
  source_note?: string;               // e.g. "Directly researched & verified against FSS (Labelling) 2020"

  // --- Optional Legacy Compatibility Aliases ---
  rule_id?: string;
  module_code?: string;
  category?: string;
  regulation_clause?: string;
  check_instruction?: string;
  failure_impact?: string;
  fcs_category_prefix?: string;
  target_attribute_id?: string;
  why_should_it_be_there?: string;
}

/** Legacy type alias for backwards compatibility */
export type FSSAIRule = FSSAIRuleRecord;
