import { FSSAILabelAuditPayload, AuditReportResponse } from '../types/fssaiAudit';
import { Product, ComplianceReport } from '../types/fssai';

/**
 * Master Enterprise Sample Payload: Almond Flavoured Milk Drink (FCS 01.1.2)
 * Adheres strictly to the 114 Attribute Taxonomy (ATTR-001 to ATTR-114) and Recipe Formulation Schema.
 */
export const ALMOND_FLAVOURED_MILK_PAYLOAD: FSSAILabelAuditPayload = {
  product_metadata: {
    product_id: 'SKU-BEV-2026-001',
    brand_name: 'NutriPure',
    product_name: 'Almond Flavoured Milk Drink',
    product_description: 'Sterilized Flavoured Milk with Badam Bits',
    fcs_category_code: '01.1.2',
    fcs_category_name: 'Dairy-based Drinks',
    product_variant: 'Badam / Almond',
    fop_statement: 'Real Badam Flavoured Milk',
    characterising_ingredient: 'Almond',
    standard_id: 'FSS-DAIRY-004',
    is_proprietary_food: false,
    is_imported: false,
    country_of_origin: 'India',
    category: 'Dairy-based Drinks',
    target_consumer_group: 'General Adult',
  },
  geometry: {
    pdp_area_sq_cm: 180.0,
    total_surface_area_sq_cm: 420.0,
    is_small_pack: false,
    packaging_material_type: 'Flexible Multi-Layer Plastic',
  },
  symbols: {
    veg_non_veg: {
      type: 'Veg',
      shape: 'Circle',
      color: 'Green',
      size_mm: 4.0,
      is_on_pdp: true,
    },
  },
  recipe_formulation: {
    batch_size_kg: 100.0,
    basis: 'incoming_raw_weight',
    raw_components: [
      {
        component_id: 'RAW-001',
        name: 'Standardized Milk (3.5% Fat, 8.5% SNF)',
        category: 'Dairy',
        weight_kg: 82.0,
        weight_pct: 82.0,
        is_compound: false,
        allergens: ['Milk'],
      },
      {
        component_id: 'RAW-002',
        name: 'Sugar (Sucrose)',
        category: 'Sweetener',
        weight_kg: 10.0,
        weight_pct: 10.0,
        is_compound: false,
        allergens: [],
      },
      {
        component_id: 'RAW-003',
        name: 'Almond Kernel Bits',
        category: 'Nut',
        weight_kg: 6.0,
        weight_pct: 6.0,
        is_compound: false,
        allergens: ['Tree Nuts (Almond)'],
      },
      {
        component_id: 'RAW-004',
        name: 'Emulsifier & Stabilizer Blend',
        category: 'Additive',
        weight_kg: 2.0,
        weight_pct: 2.0,
        is_compound: true,
        sub_ingredients: [
          { name: 'Lecithin', ins_number: '322(i)', functional_class: 'Emulsifier', ppm_in_batch: 15000 },
          { name: 'Sodium Phosphate', ins_number: '339(ii)', functional_class: 'Acidity Regulator', ppm_in_batch: 5000 },
        ],
      },
    ],
    added_water_kg: 0.0,
    water_retention_loss_pct: 0.0,
  },
  ingredients_panel: {
    header_text: 'Ingredients:',
    ingredient_list: [
      { name: 'Standardized Milk', incoming_weight_pct: 82.0, ins_number: null, functional_class: null, quid_declared_pct: null },
      { name: 'Sugar', incoming_weight_pct: 10.0, ins_number: null, functional_class: null, quid_declared_pct: null },
      { name: 'Almond Bits', incoming_weight_pct: 6.0, ins_number: null, functional_class: null, quid_declared_pct: 6.0 },
      { name: 'Emulsifier (INS 322)', incoming_weight_pct: 1.5, ins_number: '322', functional_class: 'Emulsifier', quid_declared_pct: null },
      { name: 'Acidity Regulator (INS 339)', incoming_weight_pct: 0.5, ins_number: '339', functional_class: 'Acidity Regulator', quid_declared_pct: null },
    ],
    added_water_pct: 0.0,
    flavouring_declaration: 'Nature-Identical Flavouring Substances',
    descending_order_valid: true,
  },
  allergens: {
    contains: ['Milk', 'Tree Nuts (Almond)'],
    is_bolded: true,
    may_contain_statement: 'May contain Soy',
  },
  nutritional_information: {
    heading: 'Nutritional Information',
    nutrition_basis: 'per 100 mL',
    serving_size: '200 mL',
    servings_per_pack: 1,
    per_100g_or_100ml: {
      energy_kcal: 85.0,
      protein_g: 3.2,
      carbohydrates_g: 11.5,
      total_sugars_g: 10.8,
      added_sugars_g: 6.0,
      total_fat_g: 3.0,
      saturated_fat_g: 1.8,
      trans_fat_g: 0.05,
      sodium_mg: 45.0,
    },
    per_serving_rda_pct: {
      energy_pct: 8.5,
      added_sugars_pct: 24.0,
      total_fat_pct: 9.0,
      sodium_pct: 4.5,
    },
  },
  fssai_and_logos: {
    fssai_license_number: '10020011000123',
    is_license_format_valid: true,
    is_logo_on_pdp: true,
    is_on_pdp: true,
    special_logos: ['+F'],
    category_logos: ['+F'],
  },
  traceability_and_legal: {
    net_quantity: '200 mL',
    net_quantity_unit: 'mL',
    mrp_inr: 40.0,
    unit_sale_price: '₹0.20 per mL',
    batch_number: 'B.No. ALM-2026-89',
    lot_number: null,
    date_of_manufacture: '14/08/2026',
    date_of_packaging: '14/08/2026',
    best_before: '180 days from packaging',
    best_before_expiry: '180 days from packaging',
    expiry_date: '10/02/2027',
    manufacturer_details: {
      name: 'DairyFresh Processing Pvt Ltd',
      address: 'Plot 42, Food Park, Phase 2, Industrial Area, Bengaluru, Karnataka',
      pincode: '560066',
    },
    consumer_care: {
      contact_person: 'Consumer Grievance Officer',
      contact_no: '+91-80-28001122',
      phone: '+91-80-28001122',
      email: 'care@dairyfresh.in',
      address: 'Plot 42, Food Park, Phase 2, Industrial Area, Bengaluru, Karnataka - 560066',
    },
  },
  instructions: {
    storage_instructions: 'Store in a cool, dry and hygienic place.',
    refrigeration_instruction: 'Refrigerate after opening.',
    after_opening_instruction: 'Consume within 24 hours of opening.',
    directions_for_use: 'Shake well before use. Serve chilled.',
  },
  claims_and_text: {
    claims: ['High Protein', '100% Pure Badam'],
    restricted_words_detected: ['100% Pure'],
    trademark_disclaimer_present: false,
  },
  formatting: {
    language: ['English', 'Hindi'],
    net_quantity_font_height_mm: 2.5,
    general_font_height_mm: 1.2,
    contrast_high: true,
    text_contrast_high: true,
    is_indelible: true,
    mandatory_info_clear_of_folds: true,
    mandatory_info_clear_of_seals: true,
  },
};

export const COMPLIANT_MILK_POWDER_PAYLOAD: FSSAILabelAuditPayload = {
  product_metadata: {
    product_id: 'PROD-MILK-001',
    product_name: 'NutriPure Fortified Whole Milk Powder',
    trade_name: 'NutriPure',
    category: 'Dairy Products',
    fcs_category_code: '01.0',
    target_consumer_group: 'General Adult',
    is_imported: false,
    country_of_origin: 'India',
  },
  geometry: {
    pdp_area_sq_cm: 250.0,
    total_surface_area_sq_cm: 600.0,
    is_small_pack: false,
    packaging_material_type: 'Multi-Layered Packaging',
  },
  symbols: {
    veg_non_veg: {
      type: 'Veg',
      shape: 'Circle',
      color: 'Green',
      size_mm: 4.0,
      is_on_pdp: true,
    },
  },
  ingredients_panel: {
    header_text: 'Ingredients:',
    ingredient_list: [
      {
        name: 'Whole Milk Solids',
        incoming_weight_pct: 98.5,
        quid_declared_pct: 98.5,
        ins_number: null,
        functional_class: null,
      },
      {
        name: 'Soy Lecithin',
        incoming_weight_pct: 1.0,
        quid_declared_pct: null,
        ins_number: 'INS 322',
        functional_class: 'Emulsifier',
      },
      {
        name: 'Vitamin A & D Premix',
        incoming_weight_pct: 0.5,
        quid_declared_pct: null,
        ins_number: null,
        functional_class: 'Nutrient Supplement',
      },
    ],
    added_water_pct: 0.0,
    flavouring_declaration: null,
    descending_order_valid: true,
  },
  allergens: {
    contains: ['Milk', 'Soy'],
    is_bolded: true,
    cross_contact_statement: 'CONTAINS: MILK, SOY.',
  },
  nutritional_information: {
    serving_size: '30g',
    servings_per_pack: 15,
    per_100g_or_100ml: {
      energy_kcal: 496.0,
      protein_g: 26.0,
      carbohydrates_g: 38.0,
      total_sugars_g: 38.0,
      added_sugars_g: 0.0,
      total_fat_g: 26.0,
      saturated_fat_g: 16.5,
      trans_fat_g: 0.1,
      sodium_mg: 380.0,
      dietary_fibre_g: 0.0,
    },
  },
  fssai_and_logos: {
    fssai_license_number: '10020022001234',
    is_license_format_valid: true,
    is_logo_on_pdp: true,
    category_logos: ['+F'],
  },
  traceability_and_legal: {
    net_quantity: '450 g',
    drained_weight: null,
    batch_number: 'LOT-2026-08A',
    date_of_manufacture: '2026-08-01',
    best_before_expiry: '12 Months from Packaging',
    mrp_inr: 385.0,
    manufacturer_details: {
      name: 'Apex Dairy Foods Pvt Ltd',
      address: 'Plot 42, GIDC Industrial Estate, Anand, Gujarat',
      pincode: '388001',
    },
    consumer_care: {
      contact_no: '1800-222-9900',
      email: 'care@nutripure.in',
    },
  },
  conditional_warnings: {
    contains_artificial_sweeteners: false,
    caffeine_content_mg_per_kg: null,
  },
  claims_and_text: {
    claims: ['Fortified with Vitamin A & D', 'High Protein'],
    restricted_words_detected: [],
    trademark_disclaimer_present: true,
  },
  formatting: {
    language: ['English', 'Hindi'],
    net_quantity_font_height_mm: 4.5,
    general_font_height_mm: 2.5,
    text_contrast_high: true,
    is_indelible: true,
  },
  optional_environmental: {
    plastic_thickness_microns: 65.0,
    epr_registration_no: 'CPCB/EPR/2025/88219',
    has_tidyman_logo: true,
  },
  optional_retail_identifiers: {
    barcode_type: 'EAN-13',
    gtin_number: '8901234567891',
    has_qr_code: true,
  },
};

export const NON_COMPLIANT_BAR_PAYLOAD: FSSAILabelAuditPayload = {
  product_metadata: {
    product_id: 'PROD-ENERGY-999',
    product_name: 'ChocoMax Ultimate Health Drink Energy Bar',
    trade_name: 'ChocoMax',
    category: 'Confectionery & Bars',
    fcs_category_code: '05.0',
    target_consumer_group: 'General Adult',
    is_imported: false,
    country_of_origin: 'India',
  },
  geometry: {
    pdp_area_sq_cm: 220.0,
    total_surface_area_sq_cm: 450.0,
    is_small_pack: false,
    packaging_material_type: 'Flexible Plastic',
  },
  symbols: {
    veg_non_veg: {
      type: 'Veg',
      shape: 'Circle',
      color: 'Green',
      size_mm: 1.5,
      is_on_pdp: false,
    },
  },
  ingredients_panel: {
    header_text: 'Ingredients List:',
    ingredient_list: [
      {
        name: 'Sucrose (Sugar)',
        incoming_weight_pct: 35.0,
        quid_declared_pct: null,
        ins_number: null,
      },
      {
        name: 'Whole Wheat Flour',
        incoming_weight_pct: 45.0,
        quid_declared_pct: null,
        ins_number: null,
      },
      {
        name: 'Soy Lecithin',
        incoming_weight_pct: 2.0,
        ins_number: 'INS 322',
        functional_class: null,
      },
    ],
    added_water_pct: 0.0,
    descending_order_valid: false,
  },
  allergens: {
    contains: ['Gluten', 'Soy'],
    is_bolded: false,
    cross_contact_statement: null,
  },
  nutritional_information: {
    serving_size: '40g',
    servings_per_pack: 1,
    per_100g_or_100ml: {
      energy_kcal: 320.0,
      protein_g: 4.0,
      carbohydrates_g: 65.0,
      total_sugars_g: 6.5,
      added_sugars_g: 8.0, // Violation: Added Sugars > Total Sugars
      total_fat_g: 12.0,
      saturated_fat_g: 6.0,
      trans_fat_g: 0.5,
      sodium_mg: 210.0,
    },
  },
  fssai_and_logos: {
    fssai_license_number: '100200', // Violation: Invalid format (< 14 digits)
    is_license_format_valid: false,
    is_logo_on_pdp: false,
  },
  traceability_and_legal: {
    net_quantity: '40g',
    batch_number: 'B101',
    date_of_manufacture: '2026-07-01',
    best_before_expiry: '6 Months',
    mrp_inr: 40.0,
    manufacturer_details: {
      name: 'ChocoMax Foods',
      address: 'Industrial Area, Delhi',
      pincode: '110001',
    },
    consumer_care: {
      contact_no: '9999999999',
      email: 'help@chocomax.com',
    },
  },
  conditional_warnings: {
    contains_artificial_sweeteners: true,
    sweetener_names: [],
    caffeine_content_mg_per_kg: 350.0,
  },
  claims_and_text: {
    claims: ['Low Fat', '100% Pure Natural', 'Health Drink'],
    restricted_words_detected: ['Health Drink', 'Natural', 'Pure'],
    trademark_disclaimer_present: false,
  },
  formatting: {
    language: ['English'],
    net_quantity_font_height_mm: 1.5,
    general_font_height_mm: 0.8,
    text_contrast_high: true,
    is_indelible: true,
  },
  optional_environmental: {
    plastic_thickness_microns: 30.0,
    epr_registration_no: null,
  },
  optional_retail_identifiers: {
    gtin_number: '1234567890123',
  },
};

export const SAMPLE_PAYLOADS_MAP = {
  almond_milk: ALMOND_FLAVOURED_MILK_PAYLOAD,
  compliant_milk: COMPLIANT_MILK_POWDER_PAYLOAD,
  non_compliant_bar: NON_COMPLIANT_BAR_PAYLOAD,
};

export function payloadToProduct(payload: FSSAILabelAuditPayload): Product {
  const meta = payload.product_metadata;
  const trc = payload.traceability_and_legal;
  const nip = payload.nutritional_information.per_100g_or_100ml;

  const numNetQty = parseFloat(trc.net_quantity) || 100;
  const unitNetQty = trc.net_quantity.toLowerCase().includes('ml') ? 'ml' : (trc.net_quantity.toLowerCase().includes('kg') ? 'kg' : 'g');

  return {
    id: meta.product_id,
    userId: 'local_user',
    productName: meta.product_name,
    brandName: meta.brand_name || meta.trade_name || meta.product_name.split(' ')[0],
    category: meta.category,
    isVeg: payload.symbols.veg_non_veg.type === 'Veg',
    fssaiLicenseNo: payload.fssai_and_logos.fssai_license_number,
    netQuantity: numNetQty,
    netQuantityUnit: unitNetQty as any,
    servingSizeG: typeof payload.nutritional_information.serving_size === 'string'
      ? parseFloat(payload.nutritional_information.serving_size) || 30
      : (payload.nutritional_information.serving_size?.serving_size_value || 30),
    servingsPerPack: payload.nutritional_information.servings_per_pack || (typeof payload.nutritional_information.serving_size === 'object' ? payload.nutritional_information.serving_size?.number_of_servings_per_pack : undefined) || 1,
    ingredients: payload.ingredients_panel.ingredient_list.map((ing, i) => {
      const allergenList = payload.allergens.declared_list || payload.allergens.contains || [];
      return {
        id: `ing_${i}`,
        name: ing.name,
        percentage: ing.incoming_weight_pct || 0,
        isAllergen: allergenList.some((a: string) => ing.name.toLowerCase().includes(a.toLowerCase())),
        insNumber: ing.ins_number || undefined,
      };
    }),
    allergensDeclaredString:
      payload.allergens.cross_contact_statement ||
      (payload.allergens.declared_list || payload.allergens.contains || []).length > 0
        ? `CONTAINS: ${(payload.allergens.declared_list || payload.allergens.contains || []).join(', ')}.`
        : '',
    nutrition: {
      energyKcal: nip.energy_kcal_per_100g || nip.energy_kcal || 0,
      proteinG: nip.protein_g_per_100g || nip.protein_g || 0,
      carbsG: nip.carbohydrate_g_per_100g || nip.carbohydrate_g || nip.carbohydrates_g || 0,
      totalSugarsG: nip.total_sugars_g_per_100g || nip.total_sugars_g || 0,
      addedSugarsG: nip.added_sugars_g_per_100g || nip.added_sugars_g || 0,
      totalFatG: nip.total_fat_g_per_100g || nip.total_fat_g || 0,
      satFatG: nip.saturated_fat_g_per_100g || nip.saturated_fat_g || 0,
      transFatG: nip.trans_fat_g_per_100g || nip.trans_fat_g || 0,
      sodiumMg: nip.sodium_mg_per_100g || nip.sodium_mg || 0,
    },
    manufacturerDetails: {
      name: trc.manufacturer_details.name,
      address: trc.manufacturer_details.address,
      customerCarePhone: trc.consumer_care.contact_no || trc.consumer_care.phone,
      email: trc.consumer_care.email,
    },
    batchInfo: {
      batchNo: trc.batch_number,
      mfgDate: trc.date_of_manufacture,
      bestBeforeMonths: 6,
      expiryDate: trc.best_before_expiry || trc.expiry_date || '',
    },
    claims: payload.claims_and_text.claims,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function auditReportToComplianceReport(report: AuditReportResponse, productId: string): ComplianceReport {
  const summary = report.audit_summary;
  return {
    id: `rep_${Date.now()}`,
    productId,
    overallScore: summary.compliance_score_percentage,
    criticalCount: summary.critical_violations_count,
    majorCount: summary.major_violations_count,
    minorCount: summary.minor_violations_count,
    isCompliant: summary.overall_status === 'PASS',
    issues: report.violations.map((v) => ({
      ruleCode: v.rule_id,
      severity: v.severity,
      category: v.module,
      field: v.field_path,
      issueMessage: v.issue_description,
      clauseReference: v.fssai_citation,
      suggestedFix: v.remediation_step,
    })),
    validatedAt: new Date().toISOString(),
    totalRulesChecked: summary.total_rules_evaluated,
    rulesPass: summary.passed_rules,
    rulesFail: summary.failed_rules,
  };
}
