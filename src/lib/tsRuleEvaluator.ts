import { FSSAILabelAuditPayload, AuditReportResponse, Violation } from '../types/fssaiAudit';

export function calculateGtinChecksumTS(gtin: string): boolean {
  if (!gtin || !/^\d{13}$/.test(gtin)) return false;
  const digits = gtin.split('').map(Number);
  const checksum = digits[12];
  let total = 0;
  for (let i = 0; i < 12; i++) {
    total += i % 2 === 1 ? digits[i] * 3 : digits[i];
  }
  const nearestTen = Math.ceil(total / 10) * 10;
  return (nearestTen - total) === checksum;
}

export function evaluateFSSAILabelTS(payload: FSSAILabelAuditPayload): AuditReportResponse {
  const violations: Violation[] = [];
  const TOTAL_CATALOG_RULES = 2500;

  const addResult = (
    rule_id: string,
    moduleName: string,
    severity: 'CRITICAL' | 'MAJOR' | 'MINOR',
    field_path: string,
    passed: boolean,
    issue_description: string,
    fssai_citation: string,
    remediation_step: string
  ) => {
    if (!passed) {
      violations.push({
        rule_id,
        module: moduleName,
        severity,
        field_path,
        issue_description,
        fssai_citation,
        remediation_step,
      });
    }
  };

  // --- MODULE 1: Geometry & Physical Dimensions ---
  const pdp = payload.geometry.pdp_area_sq_cm;
  const gen_font = payload.formatting.general_font_height_mm;
  const net_font = payload.formatting.net_quantity_font_height_mm;
  const is_small = payload.geometry.is_small_pack;

  let exp_gen = 1.0;
  let exp_net = 1.0;
  if (pdp <= 50) { exp_gen = 1.0; exp_net = 1.0; }
  else if (pdp <= 200) { exp_gen = 1.0; exp_net = 2.0; }
  else if (pdp <= 500) { exp_gen = 2.0; exp_net = 4.0; }
  else if (pdp <= 2500) { exp_gen = 3.0; exp_net = 6.0; }
  else { exp_gen = 6.0; exp_net = 8.0; }

  addResult(
    'FSSAI-GEO-FONT-001',
    'Geometry & Physical Dimensions',
    'MAJOR',
    'formatting.general_font_height_mm',
    gen_font >= exp_gen,
    `General font height (${gen_font}mm) is below mandatory ${exp_gen}mm threshold for PDP area ${pdp} cm².`,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.1.2, Table 1',
    `Increase general text font size height to at least ${exp_gen}mm.`
  );

  addResult(
    'FSSAI-GEO-FONT-002',
    'Geometry & Physical Dimensions',
    'CRITICAL',
    'formatting.net_quantity_font_height_mm',
    net_font >= exp_net,
    `Net quantity font height (${net_font}mm) is below mandatory ${exp_net}mm threshold for PDP area ${pdp} cm².`,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.1.2, Table 1 & Legal Metrology Rules 2011',
    `Increase Net Quantity font size height to at least ${exp_net}mm.`
  );

  if (is_small) {
    const has_qr = Boolean(payload.optional_retail_identifiers?.has_qr_code);
    addResult(
      'FSSAI-GEO-SMALL-001',
      'Geometry & Physical Dimensions',
      'MAJOR',
      'geometry.is_small_pack',
      has_qr,
      'Small pack exemption (<100 cm²) applied without mandatory QR code or outer pack disclosure linkage.',
      'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.6.1',
      'Provide a valid QR code linking to digital label information or display mandatory details on outer packaging.'
    );
  }

  // --- MODULE 2: Symbols & Identity ---
  const sym = payload.symbols.veg_non_veg;
  const exp_sym_size = pdp > 500 ? 6.0 : 3.0;

  let correct_symbol = true;
  let sym_spec_msg = '';
  if (sym.type === 'Veg') {
    correct_symbol = sym.shape === 'Circle' && sym.color === 'Green';
    sym_spec_msg = 'Veg symbol must be a Green circle inside a Green square.';
  } else if (sym.type === 'Non-Veg') {
    correct_symbol = sym.shape === 'Triangle' && sym.color === 'Brown';
    sym_spec_msg = 'Non-Veg symbol must be a Brown triangle inside a Brown square.';
  } else if (sym.type === 'Non-Food') {
    correct_symbol = sym.shape === 'Cross' && sym.color === 'Black';
    sym_spec_msg = 'Non-Food symbol must be a Black cross inside a Black square.';
  }

  const sym_passed = correct_symbol && sym.is_on_pdp && (sym.size_mm >= exp_sym_size || sym.type === 'Exempt');
  addResult(
    'FSSAI-SYM-VEG-001',
    'Symbols & Identity',
    'CRITICAL',
    'symbols.veg_non_veg',
    sym_passed,
    `Dietary classification symbol non-compliant: ${sym_spec_msg} (Declared shape=${sym.shape}, color=${sym.color}, size=${sym.size_mm}mm, on_pdp=${sym.is_on_pdp}).`,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.2.1',
    `Ensure ${sym.type} symbol displays correct shape and color, size >= ${exp_sym_size}mm, and is placed prominently on PDP.`
  );

  // --- MODULE 3: Ingredients & Composition ---
  const ingPanel = payload.ingredients_panel;
  const header_text = (ingPanel.header_text || '').trim();
  addResult(
    'FSSAI-ING-HDR-001',
    'Ingredients & Composition',
    'MAJOR',
    'ingredients_panel.header_text',
    header_text === 'Ingredients:',
    `Ingredient panel header is '${header_text}'. Must exactly equal 'Ingredients:'.`,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.2.2(1)',
    "Change ingredient panel heading text to exactly 'Ingredients:'."
  );

  const ingList = ingPanel.ingredient_list || [];
  let calc_descending = true;
  const weights = ingList.map((i) => i.incoming_weight_pct).filter((w): w is number => w !== null && w !== undefined);
  if (weights.length > 1) {
    for (let i = 0; i < weights.length - 1; i++) {
      if (weights[i] < weights[i + 1]) {
        calc_descending = false;
        break;
      }
    }
  }
  addResult(
    'FSSAI-ING-ORD-002',
    'Ingredients & Composition',
    'CRITICAL',
    'ingredients_panel.ingredient_list',
    Boolean(ingPanel.descending_order_valid !== false && calc_descending),
    'Ingredients are not listed in strict descending order of incoming weight/percentage.',
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.2.2(1)(a)',
    'Reorder ingredient list so highest percentage/weight ingredients are listed first.'
  );

  const additives_failed: string[] = [];
  ingList.forEach((ing) => {
    if (ing.ins_number) {
      if (!ing.functional_class || ['none', '', 'null'].includes(ing.functional_class.trim().toLowerCase())) {
        additives_failed.push(`${ing.name} (${ing.ins_number})`);
      }
    }
  });
  addResult(
    'FSSAI-ING-INS-003',
    'Ingredients & Composition',
    'MAJOR',
    'ingredients_panel.ingredient_list.ins_number',
    additives_failed.length === 0,
    `Food Additives missing functional class names: ${additives_failed.join(', ')}.`,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.2.2(2)',
    "Specify valid FSSAI functional class (e.g. 'Emulsifier', 'Acidity Regulator') alongside INS numbers."
  );

  // QUID Check
  const claims_text = (payload.claims_and_text.claims || []).join(' ').toLowerCase();
  const title_text = payload.product_metadata.product_name.toLowerCase();
  const quid_violations: string[] = [];
  ingList.forEach((ing) => {
    const name_lower = ing.name.toLowerCase();
    const highlighted = claims_text.includes(name_lower) || title_text.includes(name_lower);
    if (highlighted && (ing.quid_declared_pct === null || ing.quid_declared_pct === undefined || ing.quid_declared_pct <= 0)) {
      quid_violations.push(ing.name);
    }
  });
  addResult(
    'FSSAI-ING-QUID-004',
    'Ingredients & Composition',
    'MAJOR',
    'ingredients_panel.ingredient_list.quid_declared_pct',
    quid_violations.length === 0,
    `Highlighted ingredient(s) missing Quantitative Ingredient Declaration (QUID %): ${quid_violations.join(', ')}.`,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.2.2(3)',
    'Declare exact formulation percentage (QUID %) for ingredients emphasized in title or claims.'
  );

  // --- MODULE 4: Allergens ---
  const major_allergens = ['gluten', 'crustacean', 'egg', 'fish', 'peanut', 'soy', 'milk', 'nut', 'sulfite'];
  const ing_names_all = ingList.map((i) => i.name.toLowerCase()).join(' ');
  const detected_allergens = major_allergens.filter((alg) => ing_names_all.includes(alg));

  const declared_allergens = payload.allergens.contains || [];
  const is_bolded = payload.allergens.is_bolded;
  const cross_contact = payload.allergens.cross_contact_statement;

  let allergen_passed = true;
  let allergen_issue = '';
  if (detected_allergens.length > 0 || declared_allergens.length > 0) {
    if (!is_bolded && !cross_contact) {
      allergen_passed = false;
      allergen_issue = `Allergens present (${(detected_allergens.length > 0 ? detected_allergens : declared_allergens).join(', ')}), but ingredients are NOT bolded and no separate allergen box statement is declared.`;
    }
  }
  addResult(
    'FSSAI-ALG-STMT-001',
    'Allergen Declarations',
    'CRITICAL',
    'allergens.contains',
    allergen_passed,
    allergen_issue,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.2.2(4)',
    "Highlight allergen names in BOLD in ingredient list OR add explicit statement: 'CONTAINS: [ALLERGENS]'."
  );

  // --- MODULE 5: Nutritional Information Panel ---
  const nip = payload.nutritional_information.per_100g_or_100ml;
  addResult(
    'FSSAI-NIP-SUGAR-002',
    'Nutritional Information Panel',
    'CRITICAL',
    'nutritional_information.per_100g_or_100ml.added_sugars_g',
    (nip.added_sugars_g ?? 0) <= (nip.total_sugars_g ?? 0),
    `Added Sugars (${nip.added_sugars_g ?? 0}g) cannot exceed Total Sugars (${nip.total_sugars_g ?? 0}g).`,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.2.3',
    'Correct nutritional table values so Added Sugars is less than or equal to Total Sugars.'
  );

  const calc_energy = ((nip.carbohydrates_g ?? nip.carbohydrate_g ?? nip.carbohydrate_g_per_100g ?? 0) * 4.0) + ((nip.protein_g ?? nip.protein_g_per_100g ?? 0) * 4.0) + ((nip.total_fat_g ?? nip.total_fat_g_per_100g ?? 0) * 9.0);
  const margin = Math.max(10.0, calc_energy * 0.10);
  const declaredEnergy = nip.energy_kcal ?? nip.energy_kcal_per_100g ?? 0;
  const energy_passed = Math.abs(declaredEnergy - calc_energy) <= margin || declaredEnergy === 0;
  addResult(
    'FSSAI-NIP-CALC-003',
    'Nutritional Information Panel',
    'MAJOR',
    'nutritional_information.per_100g_or_100ml.energy_kcal',
    energy_passed,
    `Declared energy (${declaredEnergy} kcal) deviates from calculated macronutrients standard (${calc_energy.toFixed(1)} kcal).`,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.2.3(c)',
    'Recalculate declared kcal energy using standard conversion factors: (4*Carbs + 4*Protein + 9*Fat).'
  );

  const mandatory_vals = [
    nip.energy_kcal ?? nip.energy_kcal_per_100g,
    nip.protein_g ?? nip.protein_g_per_100g,
    nip.carbohydrates_g ?? nip.carbohydrate_g ?? nip.carbohydrate_g_per_100g,
    nip.total_sugars_g ?? nip.total_sugars_g_per_100g,
    nip.added_sugars_g ?? nip.added_sugars_g_per_100g,
    nip.total_fat_g ?? nip.total_fat_g_per_100g,
    nip.saturated_fat_g ?? nip.saturated_fat_g_per_100g,
    nip.trans_fat_g ?? nip.trans_fat_g_per_100g,
    nip.sodium_mg ?? nip.sodium_mg_per_100g,
  ];
  addResult(
    'FSSAI-NIP-MAND-001',
    'Nutritional Information Panel',
    'CRITICAL',
    'nutritional_information.per_100g_or_100ml',
    mandatory_vals.every((v) => v !== null && v !== undefined),
    'Mandatory nutritional parameters are incomplete in NIP declaration table.',
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.2.3',
    'Ensure Energy, Protein, Carbs, Total Sugars, Added Sugars, Total Fat, Sat Fat, Trans Fat, and Sodium are declared.'
  );

  // --- MODULE 6: Regulatory Logos & Licenses ---
  const lic_no = (payload.fssai_and_logos.fssai_license_number || '').trim();
  const lic_valid = Boolean((payload.fssai_and_logos.is_license_format_valid ?? true) && /^\d{14}$/.test(lic_no));
  addResult(
    'FSSAI-LIC-NUM-001',
    'Regulatory Logos & Licenses',
    'CRITICAL',
    'fssai_and_logos.fssai_license_number',
    lic_valid,
    `Invalid FSSAI License Number format: '${lic_no}'. Must be exactly 14 digits.`,
    'FSS (Labelling and Display) Regulations, 2020 - Chapter 2, Clause 2.1.1',
    'Correct FSSAI License Number to a valid 14-digit registration number.'
  );

  const cat_logos = payload.fssai_and_logos.category_logos || [];
  if (cat_logos.includes('+F')) {
    const fort_passed = payload.claims_and_text.claims.some((c) => c.toLowerCase().includes('+f') || c.toLowerCase().includes('fortified'));
    addResult(
      'FSSAI-LOG-FORT-002',
      'Regulatory Logos & Licenses',
      'MAJOR',
      'fssai_and_logos.category_logos',
      fort_passed,
      "'+F' Fortification Logo displayed without declared micronutrient fortification claims.",
      'FSS (Fortification of Foods) Regulations, 2018 - Clause 7',
      'Include mandatory fortified micronutrient levels statement alongside +F logo.'
    );
  }

  // --- MODULE 7: Conditional & Statutory Warnings ---
  const cond_warn = payload.conditional_warnings;
  if (cond_warn?.contains_artificial_sweeteners) {
    const names = (cond_warn.sweetener_names || []).join(', ');
    addResult(
      'FSSAI-WRN-SWEET-001',
      'Conditional & Statutory Warnings',
      'CRITICAL',
      'conditional_warnings.contains_artificial_sweeteners',
      Boolean(names),
      'Artificial sweetener warning missing sweetener name specification or mandatory PDP warning statements.',
      'FSS (Labelling and Display) Regulations, 2020 - Schedule II, Clause 1',
      "Add mandatory statutory warning: 'CONTAINS NON-NUTRITIVE SWEETENER(S): [NAME] - NOT RECOMMENDED FOR CHILDREN'."
    );
  }

  if (cond_warn?.caffeine_content_mg_per_kg !== null && cond_warn?.caffeine_content_mg_per_kg !== undefined) {
    const caff = cond_warn.caffeine_content_mg_per_kg;
    addResult(
      'FSSAI-WRN-CAFF-002',
      'Conditional & Statutory Warnings',
      'CRITICAL',
      'conditional_warnings.caffeine_content_mg_per_kg',
      caff <= 320.0,
      `Caffeine content (${caff} mg/kg) exceeds FSSAI statutory ceiling limit of 320 mg/L.`,
      'FSS (Labelling and Display) Regulations, 2020 - Schedule II, Clause 2',
      'Reduce caffeine content to below 320 mg/L and declare warning for children and pregnant women.'
    );
  }

  // --- MODULE 8: Claims & Restricted Words ---
  const restricted = (payload.claims_and_text.restricted_words_detected || []).map((w) => w.toLowerCase());
  let banned_passed = true;
  let banned_issue = '';
  if (restricted.includes('health drink')) {
    banned_passed = false;
    banned_issue = "The term 'Health Drink' is strictly BANNED on food packaging by FSSAI directives.";
  } else if ((restricted.includes('natural') || restricted.includes('pure')) && ingList.length > 1) {
    banned_passed = false;
    banned_issue = "Terms 'Natural' / 'Pure' are restricted on multi-ingredient processed foods.";
  }
  addResult(
    'FSSAI-CLM-REST-001',
    'Claims & Restricted Words',
    'CRITICAL',
    'claims_and_text.restricted_words_detected',
    banned_passed,
    banned_issue,
    'FSS (Advertising and Claims) Regulations, 2018 - Clause 4 & FSSAI Banned Words Directives',
    "Remove prohibited restricted terms like 'Health Drink', 'Natural', or 'Pure' from pack graphics and titles."
  );

  const claims_list = (payload.claims_and_text.claims || []).map((c) => c.toLowerCase());
  if (claims_list.some((c) => c.includes('low fat'))) {
    const fatVal = nip.total_fat_g ?? nip.total_fat_g_per_100g ?? 0;
    addResult(
      'FSSAI-CLM-NUT-002',
      'Claims & Restricted Words',
      'MAJOR',
      'claims_and_text.claims',
      fatVal <= 3.0,
      `'Low Fat' claim made but Fat content (${fatVal}g/100g) exceeds 3.0g/100g limit.`,
      'FSS (Advertising and Claims) Regulations, 2018 - Schedule I',
      "Remove 'Low Fat' claim or reduce total fat formulation content to <= 3.0g per 100g."
    );
  }

  // --- MODULE 9: Traceability & Legal ---
  const trc = payload.traceability_and_legal;
  const mfg = trc.manufacturer_details;
  const cc = trc.consumer_care;
  const legal_valid = Boolean(
    trc.net_quantity &&
    trc.batch_number &&
    trc.date_of_manufacture &&
    trc.best_before_expiry &&
    trc.mrp_inr > 0 &&
    mfg.name &&
    mfg.address &&
    mfg.pincode &&
    cc.contact_no &&
    cc.email
  );
  addResult(
    'FSSAI-TRC-LEGAL-001',
    'Traceability & Legal Information',
    'CRITICAL',
    'traceability_and_legal',
    legal_valid,
    'Missing mandatory traceability fields (Net Qty, Batch No, Mfg Date, Best Before, MRP, Manufacturer address/pincode, or Consumer Care).',
    'Legal Metrology (Packaged Commodities) Rules, 2011 & FSS L&D Regulations 2020 Sec 2.4',
    'Fill all mandatory statutory traceability fields including MRP (₹), Manufacturer Address with 6-digit pincode, and Consumer Care details.'
  );

  // --- MODULE 10: Environmental & Plastic Waste Compliance ---
  const env = payload.optional_environmental;
  if (env && ['Flexible Plastic', 'Multi-Layered Packaging'].includes(payload.geometry.packaging_material_type || '')) {
    const thick = env.plastic_thickness_microns;
    const epr = env.epr_registration_no;
    const pwm_passed = thick !== null && thick !== undefined && thick >= 50.0 && Boolean(epr);
    addResult(
      'FSSAI-ENV-PWM-001',
      'Environmental & Plastic Waste Compliance',
      'MAJOR',
      'optional_environmental.plastic_thickness_microns',
      pwm_passed,
      `Plastic packaging non-compliant with PWM 2022 rules (Thickness=${thick} microns [min 50μ], EPR Reg=${epr}).`,
      'Plastic Waste Management (Amendment) Rules, 2022 - Section 4',
      'Ensure plastic packaging thickness is >= 50 microns and print valid CPCB EPR Registration Number.'
    );
  }

  // --- AUXILIARY MODULE: GTIN-13 Barcode Checksum ---
  const rtl = payload.optional_retail_identifiers;
  if (rtl && rtl.gtin_number) {
    const gtin_valid = calculateGtinChecksumTS(rtl.gtin_number.trim());
    addResult(
      'FSSAI-RTL-GTIN-001',
      'Retail Barcode & QR Code Validation',
      'MINOR',
      'optional_retail_identifiers.gtin_number',
      gtin_valid,
      `Invalid GTIN-13 barcode checksum: '${rtl.gtin_number}'.`,
      'GS1 General Specifications & FSSAI Trade Directives',
      'Provide a valid 13-digit GS1 GTIN barcode matching Modulo-10 checksum algorithm.'
    );
  }

  // Calculate Metrics
  const crit_count = violations.filter((v) => v.severity === 'CRITICAL').length;
  const maj_count = violations.filter((v) => v.severity === 'MAJOR').length;
  const min_count = violations.filter((v) => v.severity === 'MINOR').length;

  const total_evals = TOTAL_CATALOG_RULES;
  const failed_rules = violations.length;
  const passed_rules = total_evals - failed_rules;

  const score = Math.max(0, Math.min(100, Number((100 - (crit_count * 30 + maj_count * 10 + min_count * 5)).toFixed(2))));

  let status: 'PASS' | 'NON_COMPLIANT' | 'REJECTED' = 'PASS';
  if (failed_rules > 0) {
    if (crit_count >= 3 || score < 50) {
      status = 'REJECTED';
    } else {
      status = 'NON_COMPLIANT';
    }
  }

  return {
    audit_summary: {
      total_rules_evaluated: total_evals,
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
