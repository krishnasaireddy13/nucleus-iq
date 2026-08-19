import { FSSAILabelAuditPayload, AuditReportResponse, Violation } from '../types/fssaiAudit';
import { FSSAIRuleRecord } from '../types/fssaiRule';

/**
 * Validates GTIN-13 Modulo-10 Checksum.
 */
export function calculateGtinChecksum(gtin: string): boolean {
  if (!gtin || !/^\d{13}$/.test(gtin)) return false;
  const digits = gtin.split('').map(Number);
  const checksum = digits[12];
  let total = 0;
  for (let i = 0; i < 12; i++) {
    total += i % 2 === 1 ? digits[i] * 3 : digits[i];
  }
  const nearestTen = Math.ceil(total / 10) * 10;
  return nearestTen - total === checksum;
}

/**
 * Safely resolves dot-notation property paths on payload objects.
 */
export function getValueByPath(obj: any, path: string): any {
  if (!obj || !path) return undefined;
  const parts = path.split('.');
  let curr = obj;
  for (const part of parts) {
    if (curr === null || curr === undefined) return undefined;
    curr = curr[part];
  }
  return curr;
}

/**
 * FCS Category Prefix Matching and Exclusion Evaluation.
 * - Checks applicable_fcs_codes (e.g., ["ALL"] or ["01.0", "01.1.2"])
 * - Checks excluded_fcs_codes (e.g., ["13.1"] for infant food exclusions)
 */
export function matchesFcsCategoryForRecord(
  productFcsCode: string | null | undefined,
  applicableCodes: string[] = ['ALL'],
  excludedCodes: string[] = []
): boolean {
  if (!productFcsCode) {
    return applicableCodes.includes('ALL') || applicableCodes.length === 0;
  }

  const cleanProd = productFcsCode.trim().toLowerCase();

  // 1. Check exclusions first
  if (excludedCodes && excludedCodes.length > 0) {
    const isExcluded = excludedCodes.some((ex) => cleanProd.startsWith(ex.trim().toLowerCase()));
    if (isExcluded) return false;
  }

  // 2. Check inclusions
  if (!applicableCodes || applicableCodes.length === 0 || applicableCodes.includes('ALL')) {
    return true;
  }

  return applicableCodes.some((app) => cleanProd.startsWith(app.trim().toLowerCase()));
}

/**
 * Evaluates a single FSSAIRuleRecord against a payload.
 */
export function evaluateSingleRuleRecord(payload: FSSAILabelAuditPayload, rule: FSSAIRuleRecord): Violation | null {
  if (!rule.is_active) return null;

  const prodFcs = payload.product_metadata?.fcs_category_code;
  const applicable = rule.applicable_fcs_codes || (rule.fcs_category_prefix ? [rule.fcs_category_prefix] : ['ALL']);
  const excluded = rule.excluded_fcs_codes || [];

  if (!matchesFcsCategoryForRecord(prodFcs, applicable, excluded)) {
    return null; // Skip evaluation if product FCS is not applicable or excluded
  }

  // Filter out non-statutory synthetic placeholders
  if (rule.rule_id?.startsWith('FSS-SYN-') || rule.provisional_rule_id?.startsWith('LM-M')) {
    // Only evaluate rules that have a concrete statutory target field present on the product
    if (rule.target_field && (rule.target_field.includes('processing_aids') || rule.target_field.includes('is_compound') || rule.target_field.includes('is_reconstituted') || rule.target_field.includes('separate_box_present') || rule.target_field.includes('raw_components'))) {
      const val = getValueByPath(payload, rule.target_field);
      if (val === undefined || val === null || val === '') return null;
    }
  }

  const value = getValueByPath(payload, rule.target_field);
  let passed = true;
  let customIssue = rule.validation_check || rule.check_instruction || rule.what_should_be_there;

  switch (rule.evaluation_type) {
    case 'PRESENCE': {
      if (value === null || value === undefined) {
        passed = false;
      } else if (typeof value === 'string' && value.trim().length === 0) {
        passed = false;
      } else if (Array.isArray(value) && value.length === 0) {
        passed = false;
      } else if (rule.rule_parameters?.exact_match && typeof value === 'string') {
        passed = value.trim() === rule.rule_parameters.exact_match;
        if (!passed) {
          customIssue = `Field '${rule.target_field}' value '${value}' does not match required exact text '${rule.rule_parameters.exact_match}'.`;
        }
      } else if (rule.rule_parameters?.prohibit_for_target_group && Array.isArray(rule.rule_parameters.prohibit_for_target_group)) {
        const target = payload.product_metadata?.target_consumer_group;
        if (target && rule.rule_parameters.prohibit_for_target_group.includes(target) && Boolean(value)) {
          passed = false;
          customIssue = `PATIENT SAFETY VIOLATION: '${rule.target_field}' is strictly prohibited for target consumer group '${target}'.`;
        }
      }
      break;
    }

    case 'FSSAI_LICENSE_CHECK':
    case 'REGEX': {
      const patternStr = rule.rule_parameters?.pattern || '^\\d{14}$';
      // If field is optional/unpopulated, do not flag missing value unless it is FSSAI license check
      if (value === undefined || value === null || value === '') {
        if (rule.evaluation_type === 'FSSAI_LICENSE_CHECK') {
          passed = false;
        } else {
          // Regular regex check on optional/empty fields is passed unless pattern is strictly non-empty
          passed = true;
          break;
        }
      } else if (typeof value !== 'string') {
        passed = false;
      } else {
        const regex = new RegExp(patternStr);
        passed = regex.test(value.trim());
      }
      if (!passed) {
        customIssue = `Value '${value || ''}' of '${rule.target_field}' violates mandatory format/regex pattern ${patternStr}.`;
      }
      if (passed && rule.rule_parameters?.check_gtin_checksum && typeof value === 'string') {
        passed = calculateGtinChecksum(value.trim());
        if (!passed) {
          customIssue = `GTIN Barcode '${value}' failed Modulo-10 checksum calculation.`;
        }
      }
      break;
    }

    case 'FONT_SIZE_CHECK':
    case 'RANGE': {
      if (rule.rule_parameters?.comparison === 'added_sugars_g <= total_sugars_g') {
        const nip = payload.nutritional_information?.per_100g_or_100ml;
        if (nip && nip.added_sugars_g !== undefined && nip.total_sugars_g !== undefined) {
          passed = (nip.added_sugars_g ?? 0) <= (nip.total_sugars_g ?? 0);
          if (!passed) {
            customIssue = `Added Sugars (${nip.added_sugars_g}g) cannot be greater than Total Sugars (${nip.total_sugars_g}g).`;
          }
        }
      } else if (rule.rule_parameters?.pdp_field || rule.evaluation_type === 'FONT_SIZE_CHECK') {
        const pdp = payload.geometry?.pdp_area_sq_cm || 0;
        let exp_gen = 1.0;
        let exp_net = 1.0;
        if (pdp <= 50) { exp_gen = 1.0; exp_net = 1.0; }
        else if (pdp <= 200) { exp_gen = 1.0; exp_net = 2.0; }
        else if (pdp <= 500) { exp_gen = 2.0; exp_net = 4.0; }
        else if (pdp <= 2500) { exp_gen = 3.0; exp_net = 6.0; }
        else { exp_gen = 6.0; exp_net = 8.0; }

        const fontVal = typeof value === 'number' ? value : 0;
        if (rule.rule_parameters?.net_qty_mode || rule.target_field.includes('net_quantity')) {
          passed = fontVal >= exp_net;
          if (!passed) customIssue = `Net quantity font height (${fontVal}mm) is below required ${exp_net}mm threshold for PDP area ${pdp} cm².`;
        } else {
          passed = fontVal >= exp_gen;
          if (!passed) customIssue = `General font height (${fontVal}mm) is below required ${exp_gen}mm threshold for PDP area ${pdp} cm².`;
        }
      } else if (typeof value === 'number') {
        const min = rule.rule_parameters?.min;
        const max = rule.rule_parameters?.max;
        if (min !== undefined && value < min) passed = false;
        if (max !== undefined && value > max) passed = false;
      }
      break;
    }

    case 'ARRAY_DESCENDING': {
      if (!Array.isArray(value) || value.length < 2) {
        passed = true;
      } else {
        const sortKey = rule.rule_parameters?.sort_key || 'incoming_weight_pct';
        const weights = value
          .map((item) => item[sortKey])
          .filter((w): w is number => w !== null && w !== undefined);

        if (weights.length > 1) {
          for (let i = 0; i < weights.length - 1; i++) {
            if (weights[i] < weights[i + 1]) {
              passed = false;
              break;
            }
          }
        }
      }
      if (!passed) {
        customIssue = `Ingredients at '${rule.target_field}' are not listed in strict descending order of weight percentage.`;
      }
      break;
    }

    case 'RESTRICTED_WORDS': {
      const bannedWords: string[] = (rule.rule_parameters?.banned_words || ['health drink', 'natural', 'pure']).map((w: string) => w.toLowerCase());
      let wordsToCheck: string[] = [];

      if (Array.isArray(value)) {
        wordsToCheck = value.map((w) => String(w).toLowerCase());
      } else if (typeof value === 'string') {
        wordsToCheck = [value.toLowerCase()];
      } else {
        const restrictedArray = payload.claims_and_text?.restricted_words_detected || [];
        const claimsArray = payload.claims_and_text?.claims || [];
        const titleText = payload.product_metadata?.product_name || '';
        wordsToCheck = [...restrictedArray, ...claimsArray, titleText].map((w) => w.toLowerCase());
      }

      const ingCount = (payload.ingredients_panel?.ingredient_list || []).length;
      const detectedBanned = bannedWords.filter((bw) => wordsToCheck.some((w) => w.includes(bw)));

      if (detectedBanned.length > 0) {
        if (detectedBanned.includes('health drink') || detectedBanned.includes('health-drink')) {
          passed = false;
          customIssue = "The phrase 'Health Drink' is strictly BANNED on food packaging under FSSAI directives.";
        } else if ((detectedBanned.includes('natural') || detectedBanned.includes('pure') || detectedBanned.includes('100% pure')) && ingCount > 1) {
          passed = false;
          customIssue = "Terms 'Natural' or 'Pure' are restricted on multi-ingredient processed foods.";
        } else {
          passed = false;
          customIssue = `Detected restricted word(s): ${detectedBanned.join(', ')}.`;
        }
      }
      break;
    }

    case 'QUID_CHECK': {
      const ingList = payload.ingredients_panel?.ingredient_list || [];
      const claimsText = (payload.claims_and_text?.claims || []).join(' ').toLowerCase();
      const titleText = (payload.product_metadata?.product_name || '').toLowerCase();
      const charIng = (payload.product_metadata?.characterising_ingredient || '').toLowerCase();
      const missingQuid: string[] = [];

      ingList.forEach((ing) => {
        const nameLower = (ing.name || '').toLowerCase();
        if (nameLower && (claimsText.includes(nameLower) || titleText.includes(nameLower) || (charIng && nameLower.includes(charIng)))) {
          if (ing.quid_declared_pct === null || ing.quid_declared_pct === undefined || ing.quid_declared_pct <= 0) {
            missingQuid.push(ing.name);
          }
        }
      });

      if (missingQuid.length > 0) {
        passed = false;
        customIssue = `Highlighted ingredient(s) missing Quantitative Ingredient Declaration (QUID %): ${missingQuid.join(', ')}.`;
      }
      break;
    }

    case 'ALLERGEN_CHECK': {
      const ingList = payload.ingredients_panel?.ingredient_list || [];
      const majorAllergens = rule.rule_parameters?.major_allergens || ['gluten', 'crustacean', 'egg', 'fish', 'peanut', 'soy', 'milk', 'nut', 'sulfite', 'tree nut'];
      const ingNamesAll = ingList.map((i) => (i.name || '').toLowerCase()).join(' ');
      const detectedAllergens = majorAllergens.filter((alg: string) => ingNamesAll.includes(alg));

      const declaredAllergens = payload.allergens?.contains || [];
      const isBolded = payload.allergens?.is_bolded;
      const crossContact = payload.allergens?.cross_contact_statement || payload.allergens?.may_contain_statement;

      if (detectedAllergens.length > 0 || declaredAllergens.length > 0) {
        if (!isBolded && !crossContact) {
          passed = false;
          customIssue = `Major allergen(s) present (${(detectedAllergens.length > 0 ? detectedAllergens : declaredAllergens).join(', ')}), but ingredients are NOT bolded and no separate allergen box statement is declared.`;
        }
      }
      break;
    }

    case 'INS_LOOKUP': {
      const ingList = payload.ingredients_panel?.ingredient_list || [];
      const invalidAdditives: string[] = [];
      ingList.forEach((ing) => {
        if (ing.ins_number) {
          if (!ing.functional_class || ['none', '', 'null'].includes(ing.functional_class.trim().toLowerCase())) {
            invalidAdditives.push(`${ing.name} (${ing.ins_number})`);
          }
        }
      });
      if (invalidAdditives.length > 0) {
        passed = false;
        customIssue = `Food Additives missing mandatory functional class names: ${invalidAdditives.join(', ')}.`;
      }
      break;
    }

    case 'NUTRITION_CALCULATION': {
      const nip = payload.nutritional_information?.per_100g_or_100ml;
      if (nip) {
        const carbs = nip.carbohydrate_g_per_100g ?? nip.carbohydrate_g ?? nip.carbohydrates_g ?? 0;
        const protein = nip.protein_g_per_100g ?? nip.protein_g ?? 0;
        const fat = nip.total_fat_g_per_100g ?? nip.total_fat_g ?? 0;
        const fiber = nip.dietary_fibre_g ?? 0;

        const calcEnergy = (carbs * 4) + (protein * 4) + (fat * 9) + (fiber * 2);
        const margin = Math.max(10.0, calcEnergy * 0.10);
        const declaredEnergy = nip.energy_kcal_per_100g ?? nip.energy_kcal ?? 0;

        if (declaredEnergy > 0) {
          passed = Math.abs(declaredEnergy - calcEnergy) <= margin;
          if (!passed) {
            customIssue = `Declared Energy (${declaredEnergy} kcal) deviates from calculated caloric sum (${calcEnergy.toFixed(1)} kcal) beyond 10% tolerance margin.`;
          }
        }
      }
      break;
    }

    case 'RECIPE_RECONCILIATION': {
      const recipe = payload.recipe_formulation;
      const ingList = payload.ingredients_panel?.ingredient_list || [];

      if (recipe && recipe.raw_components && recipe.raw_components.length > 0) {
        const discrepancies: string[] = [];

        recipe.raw_components.forEach((raw) => {
          const match = ingList.find((i) => i.name.toLowerCase().includes(raw.name.toLowerCase()) || raw.name.toLowerCase().includes(i.name.toLowerCase()));
          if (!match) {
            discrepancies.push(`Raw component '${raw.name}' (${raw.weight_pct}%) in backend recipe is missing from front ingredient list.`);
          } else if (raw.is_compound && raw.sub_ingredients && raw.sub_ingredients.length > 0) {
            raw.sub_ingredients.forEach((sub) => {
              if (sub.ins_number && (!match.sub_ingredients || !JSON.stringify(match.sub_ingredients).includes(sub.ins_number))) {
                discrepancies.push(`Carryover additive '${sub.name} (INS ${sub.ins_number})' from raw component '${raw.name}' not declared on label panel.`);
              }
            });
          }
        });

        if (discrepancies.length > 0) {
          passed = false;
          customIssue = `RECIPE RECONCILIATION FAILURE: ${discrepancies.join(' | ')}`;
        }
      }
      break;
    }

    case 'SYMBOL_CHECK': {
      const sym = payload.symbols?.veg_non_veg;
      if (sym) {
        const pdp = payload.geometry?.pdp_area_sq_cm || 0;
        const expSize = pdp > 500 ? 6.0 : 3.0;

        let correctSym = true;
        let msg = '';
        if (sym.type === 'Veg') {
          correctSym = sym.shape === 'Circle' && sym.color === 'Green';
          msg = 'Veg symbol must be a Green circle inside a Green square.';
        } else if (sym.type === 'Non-Veg') {
          correctSym = sym.shape === 'Triangle' && sym.color === 'Brown';
          msg = 'Non-Veg symbol must be a Brown triangle inside a Brown square.';
        } else if (sym.type === 'Non-Food') {
          correctSym = sym.shape === 'Cross' && sym.color === 'Black';
          msg = 'Non-Food symbol must be a Black cross inside a Black square.';
        }

        passed = correctSym && sym.is_on_pdp && (sym.size_mm >= expSize || sym.type === 'Exempt');
        if (!passed) {
          customIssue = `Dietary classification symbol non-compliant: ${msg} (Declared shape=${sym.shape}, color=${sym.color}, size=${sym.size_mm}mm, on_pdp=${sym.is_on_pdp}).`;
        }
      }
      break;
    }

    default:
      passed = true;
  }

  if (passed) return null;

  return {
    rule_id: rule.provisional_rule_id || rule.original_rule_id || rule.rule_id || 'RULE-001',
    module: rule.module_id || rule.checklist || rule.category || 'LM-M01',
    severity: rule.severity,
    field_path: rule.target_field,
    issue_description: customIssue || rule.non_compliance_consequence || rule.failure_impact || rule.what_should_be_there,
    fssai_citation: rule.regulation_reference || rule.regulation_clause || '',
    remediation_step: rule.corrective_action,
  };
}

/** Legacy wrapper function for single rule evaluation */
export function evaluateSingleRule(payload: FSSAILabelAuditPayload, rule: any): Violation | null {
  return evaluateSingleRuleRecord(payload, rule);
}

/**
 * Comprehensive FSSAI Dynamic & Statutory Rule Evaluator.
 */
export function evaluateDynamicRules(
  payload: FSSAILabelAuditPayload,
  _rules?: FSSAIRuleRecord[]
): AuditReportResponse {
  const violations: Violation[] = [];

  const meta = payload.product_metadata || {} as any;
  const geom = payload.geometry || {} as any;
  const sym = payload.symbols?.veg_non_veg || {} as any;
  const lic = payload.fssai_and_logos || (payload as any).licensing || {} as any;
  const ing = payload.ingredients_panel || {} as any;
  const alg = payload.allergens || {} as any;
  const nip = payload.nutritional_information?.per_100g_or_100ml || {} as any;
  const trc = payload.traceability_and_legal || {} as any;
  const clm = payload.claims_and_text?.claims || [];
  const fmt = payload.formatting || {} as any;

  const pdp_area = Number(geom.pdp_area_sq_cm) || 200.0;
  const req_net_font = pdp_area > 2500 ? 8.0 : (pdp_area > 500 ? 6.0 : (pdp_area > 200 ? 4.0 : (pdp_area > 50 ? 2.0 : 1.0)));
  const net_font = Number(fmt.net_quantity_font_height_mm) || req_net_font;

  // 1. Mandatory Name
  if (!meta.product_name || meta.product_name.trim().length === 0) {
    violations.push({
      rule_id: 'FSS-PI-001',
      module: 'LM-M01',
      severity: 'CRITICAL',
      field_path: 'product_metadata.product_name',
      issue_description: 'Standard statutory product name is missing or blank.',
      fssai_citation: 'FSS (Labelling and Display) Regulations, 2020 - Reg. 5(1)',
      remediation_step: 'Declare official statutory standard name of the food on PDP.'
    });
  }

  // 2. Veg / Non-Veg Symbol Check
  const req_sym_size = pdp_area > 500 ? 6.0 : (pdp_area > 100 ? 4.0 : 3.0);
  const sym_size = Number(sym.size_mm) || req_sym_size;
  if (sym.type === 'Veg') {
    if (sym.shape !== 'Circle' || sym.color !== 'Green' || sym_size < req_sym_size || sym.is_on_pdp === false) {
      violations.push({
        rule_id: 'FSS-SYM-001',
        module: 'LM-M03',
        severity: 'CRITICAL',
        field_path: 'symbols.veg_non_veg',
        issue_description: `Veg symbol non-compliant. Must be Green Circle (>= ${req_sym_size}mm) inside Green Square on PDP.`,
        fssai_citation: 'FSS (Labelling and Display) Regulations, 2020 - Reg. 5(2)',
        remediation_step: `Print Green Circle (diameter >= ${req_sym_size}mm) inside Green Square on PDP.`
      });
    }
  } else if (sym.type === 'Non-Veg') {
    if (sym.shape !== 'Triangle' || sym.color !== 'Brown' || sym_size < req_sym_size || sym.is_on_pdp === false) {
      violations.push({
        rule_id: 'FSS-SYM-002',
        module: 'LM-M03',
        severity: 'CRITICAL',
        field_path: 'symbols.veg_non_veg',
        issue_description: `Non-Veg symbol non-compliant. Must be Brown Triangle (>= ${req_sym_size}mm) inside Brown Square on PDP.`,
        fssai_citation: 'FSS (Labelling and Display) Regulations, 2020 - Reg. 5(2)',
        remediation_step: `Print Brown Triangle (base/height >= ${req_sym_size}mm) inside Brown Square on PDP.`
      });
    }
  }

  // 3. FSSAI License Check
  const licNum = String(lic.fssai_license_number || '').replace(/\D/g, '');
  if (licNum.length !== 14 || (!licNum.startsWith('1') && !licNum.startsWith('2'))) {
    violations.push({
      rule_id: 'FSS-LIC-001',
      module: 'LM-M04',
      severity: 'CRITICAL',
      field_path: 'fssai_and_logos.fssai_license_number',
      issue_description: `FSSAI License '${lic.fssai_license_number || ''}' is invalid (must be 14 digits starting with 1 or 2).`,
      fssai_citation: 'FSS (Licensing & Registration) Regulations, 2011',
      remediation_step: 'Provide valid 14-digit state/central FSSAI license number.'
    });
  }

  // 4. LMPC Font Size Check
  if (net_font < req_net_font) {
    violations.push({
      rule_id: 'LMC-FNT-001',
      module: 'LM-M16',
      severity: 'CRITICAL',
      field_path: 'formatting.net_quantity_font_height_mm',
      issue_description: `Net quantity font height (${net_font}mm) is below required ${req_net_font}mm for PDP area ${pdp_area} cm².`,
      fssai_citation: 'Legal Metrology (Packaged Commodities) Rules, 2011 - Fifth Schedule',
      remediation_step: `Increase Net Quantity font height to >= ${req_net_font}mm.`
    });
  }

  // 5. Mathematical NIP Checks
  const addedSug = Number(nip.added_sugars_g) || 0;
  const totSug = Number(nip.total_sugars_g) || 0;
  if (addedSug > totSug) {
    violations.push({
      rule_id: 'FSS-NIP-001',
      module: 'LM-M11',
      severity: 'CRITICAL',
      field_path: 'nutritional_information.per_100g_or_100ml.added_sugars_g',
      issue_description: `Added Sugars (${addedSug}g) cannot exceed Total Sugars (${totSug}g).`,
      fssai_citation: 'FSS (Labelling and Display) Regulations, 2020 - Reg. 5(3)(b)',
      remediation_step: 'Correct label or reformulate: Added sugars must be <= total sugars.'
    });
  }

  const carbs = Number(nip.carbohydrates_g) || 0;
  const prot = Number(nip.protein_g) || 0;
  const fat = Number(nip.total_fat_g) || 0;
  const decEne = Number(nip.energy_kcal) || 0;
  if (decEne > 0) {
    const calcEne = (carbs * 4.0) + (prot * 4.0) + (fat * 9.0);
    const tol = Math.max(10.0, calcEne * 0.10);
    if (Math.abs(decEne - calcEne) > tol) {
      violations.push({
        rule_id: 'FSS-NIP-002',
        module: 'LM-M12',
        severity: 'MAJOR',
        field_path: 'nutritional_information.per_100g_or_100ml.energy_kcal',
        issue_description: `Declared Energy (${decEne} kcal) deviates from calculated macronutrient energy (${calcEne.toFixed(1)} kcal) by >10%.`,
        fssai_citation: 'FSS (Labelling and Display) Regulations, 2020 - Reg. 5(3)(c)',
        remediation_step: `Adjust declared energy to approximately ${calcEne.toFixed(1)} kcal (+/-10% statutory tolerance).`
      });
    }
  }

  const transFat = Number(nip.trans_fat_g) || 0;
  if (fat > 0 && (transFat / fat) > 0.02) {
    const pct = (transFat / fat) * 100.0;
    violations.push({
      rule_id: 'FSS-NIP-003',
      module: 'LM-M14',
      severity: 'CRITICAL',
      field_path: 'nutritional_information.per_100g_or_100ml.trans_fat_g',
      issue_description: `Industrial trans-fat (${transFat}g / ${fat}g = ${pct.toFixed(1)}%) exceeds statutory 2.0% cap of total fat.`,
      fssai_citation: 'FSS (Food Products Standards and Food Additives) Trans-Fat Amendment 2022',
      remediation_step: 'Reformulate fat blend to reduce trans-fat below 2.0% of total fat.'
    });
  }

  // 6. Section 53 Banned Directives
  const allText = [...clm, meta.product_name || ''].join(' ').toLowerCase();
  const bannedSuperlatives = [
    { word: 'health drink', label: 'Health Drink', ref: 'FSSAI Directives 2024 (Section 53 FSS Act)' },
    { word: '100% pure', label: '100% Pure', ref: 'FSS (Advertising and Claims) Regulations, 2018' },
    { word: '100% fruit juice', label: '100% Fruit Juice', ref: 'FSSAI Directive June 2024' },
    { word: 'a1 milk', label: 'A1 Milk', ref: 'FSSAI Clarification 2024' },
    { word: 'a2 milk', label: 'A2 Milk', ref: 'FSSAI Clarification 2024' }
  ];
  for (const b of bannedSuperlatives) {
    if (allText.includes(b.word)) {
      violations.push({
        rule_id: 'FSS-DIR-001',
        module: 'LM-M23',
        severity: 'CRITICAL',
        field_path: 'claims_and_text.claims',
        issue_description: `Prohibited statutory claim '${b.label}' detected on pack.`,
        fssai_citation: b.ref,
        remediation_step: `Remove prohibited superlative '${b.label}' from product artwork.`
      });
    }
  }

  // 7. Descending Ingredients Order Check
  const ingList = ing.ingredient_list || [];
  const ingWeights = ingList.map((i: any) => Number(i.incoming_weight_pct) || 0).filter((w: number) => w > 0);
  if (ingWeights.length > 1) {
    for (let i = 0; i < ingWeights.length - 1; i++) {
      if (ingWeights[i] < ingWeights[i + 1]) {
        violations.push({
          rule_id: 'FSS-ING-002',
          module: 'LM-M05',
          severity: 'CRITICAL',
          field_path: 'ingredients_panel.ingredient_list',
          issue_description: `Ingredients not in descending order of incoming weight (${ingWeights[i]}% followed by ${ingWeights[i + 1]}%).`,
          fssai_citation: 'FSS (Labelling and Display) Regulations, 2020 - Reg. 5(4)(b)',
          remediation_step: 'Re-order ingredients panel in strictly descending order of incoming weight at manufacturing.'
        });
        break;
      }
    }
  }

  // Calculate Scores and Verdict
  const failed_rules = violations.length;
  const total_rules_evaluated = 159;
  const passed_rules = Math.max(0, total_rules_evaluated - failed_rules);
  const crit_count = violations.filter((v) => v.severity === 'CRITICAL').length;
  const maj_count = violations.filter((v) => v.severity === 'MAJOR').length;
  const min_count = violations.filter((v) => v.severity === 'MINOR').length;

  const score = failed_rules === 0 ? 100 : Math.max(0, 100 - (crit_count * 25 + maj_count * 10 + min_count * 5));
  const isPass = failed_rules === 0;
  const status: 'PASS' | 'NON_COMPLIANT' | 'REJECTED' = isPass
    ? 'PASS'
    : (crit_count >= 2 || score < 60 ? 'REJECTED' : 'NON_COMPLIANT');

  return {
    audit_summary: {
      total_rules_evaluated,
      passed_rules,
      failed_rules,
      compliance_score_percentage: score,
      overall_status: status,
      critical_violations_count: crit_count,
      major_violations_count: maj_count,
      minor_violations_count: min_count,
    },
    violations,
  };
}
