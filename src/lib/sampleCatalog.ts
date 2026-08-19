import { FSSAILabelAuditPayload } from '../types/fssaiAudit';

/**
 * 4 Diverse Regulatory Test Samples for Instant In-Browser Audits
 * Demonstrating FSSAI, Legal Metrology, AGMARK, AYUSH, BIS, and Section 53 LLM Reasoning
 */

// 1. DEFECTIVE SKU: Choco Energy Protein Bar (Triggers 4 Deterministic Violations + Banned Superlatives)
export const DEFECTIVE_PROTEIN_BAR_PAYLOAD: FSSAILabelAuditPayload = {
  product_metadata: {
    product_id: 'SKU-PROD-2026',
    brand_name: 'NutriFit',
    product_name: 'Choco Energy Protein Bar',
    fcs_category_code: '15.0',
    fcs_category_name: 'Ready-to-Eat Savoury Snacks & Bars',
    country_of_origin: 'India',
    category: 'Ready-to-Eat Savoury Snacks & Bars',
    target_consumer_group: 'General Adult',
    is_imported: false,
  },
  geometry: {
    pdp_area_sq_cm: 350.0,
    total_surface_area_sq_cm: 700.0,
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
  ingredients_panel: {
    header_text: 'Ingredients:',
    ingredient_list: [
      { name: 'Peanut Butter', incoming_weight_pct: 40.0 },
      { name: 'Sugar', incoming_weight_pct: 30.0 },
      { name: 'Whey Protein (Milk)', incoming_weight_pct: 20.0 },
      { name: 'Hydrogenated Palm Oil', incoming_weight_pct: 10.0 },
    ],
    descending_order_valid: true,
  },
  allergens: {
    contains: ['Peanut', 'Milk'],
    is_bolded: true,
  },
  nutritional_information: {
    heading: 'Nutritional Information',
    nutrition_basis: 'per 100g',
    serving_size: '50g',
    servings_per_pack: 2,
    per_100g_or_100ml: {
      energy_kcal: 450.0, // Calculated 4*20 + 4*40 + 9*16 = 384 kcal (Deviation > 10%)
      protein_g: 20.0,
      carbohydrates_g: 40.0,
      total_sugars_g: 15.0,
      added_sugars_g: 22.0, // Violation: Added Sugars > Total Sugars
      total_fat_g: 16.0,
      saturated_fat_g: 6.0,
      trans_fat_g: 0.8, // Violation: 0.8/16 = 5.0% > 2.0% Statutory Cap
      sodium_mg: 120.0,
    },
  },
  fssai_and_logos: {
    fssai_license_number: '10012011000123',
    is_logo_on_pdp: true,
    category_logos: [],
  },
  traceability_and_legal: {
    net_quantity: '100 g',
    mrp_inr: 60.0,
    unit_sale_price: 'Rs. 1.20 / g',
    batch_number: 'B-2026-08',
    date_of_manufacture: '08/2026',
    best_before_expiry: '180 days from packaging',
    manufacturer_details: {
      name: 'NutriFit Foods Pvt Ltd',
      address: 'Plot 12, Food Processing Zone, Phase 1',
      pincode: '560001',
    },
    consumer_care: {
      email: 'care@nutrifit.in',
      contact_no: '1800-111-222',
    },
  },
  claims_and_text: {
    claims: ['100% Pure Natural Health Drink Alternative', 'High Protein'], // Violation: Banned "100% Pure" and "Health Drink"
    restricted_words_detected: ['100% Pure', 'Health Drink'],
    trademark_disclaimer_present: false,
  },
  formatting: {
    net_quantity_font_height_mm: 2.5, // Violation: Below 4.0mm required for PDP 350 cm²
    general_font_height_mm: 2.0,
    language: ['English', 'Hindi'],
  },
};

// 2. COMPLIANT SKU: Ayush Aahar Herbal Formulation (100% Zero-Defect Pass)
export const COMPLIANT_AYUSH_AAHAR_PAYLOAD: FSSAILabelAuditPayload = {
  product_metadata: {
    product_id: 'SKU-AYU-2026',
    brand_name: 'Arogya Organic',
    product_name: 'Ayush Chyawanprash Health Aahar',
    product_description: 'Proprietary Ayurvedic Herbal Food Formulation',
    fcs_category_code: 'FCS-AYU-01',
    fcs_category_name: 'Ayush Aahar Herbal Formulation',
    country_of_origin: 'India',
    category: 'Ayush Aahar Herbal Formulation',
    target_consumer_group: 'General Adult',
    is_imported: false,
  },
  geometry: {
    pdp_area_sq_cm: 350.0,
    total_surface_area_sq_cm: 750.0,
    is_small_pack: false,
    packaging_material_type: 'Glass Jar / Bottle',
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
      { name: 'Fresh Amla Fruit (Emblica officinalis)', incoming_weight_pct: 55.0, quid_declared_pct: 55.0 },
      { name: 'Clarified Butter (Desi Cow Ghee)', incoming_weight_pct: 20.0 },
      { name: 'Honey', incoming_weight_pct: 15.0 },
      { name: 'Ayurvedic Herbal Blend', incoming_weight_pct: 10.0 },
    ],
    descending_order_valid: true,
  },
  allergens: {
    contains: ['Milk'],
    is_bolded: true,
  },
  nutritional_information: {
    heading: 'Nutritional Information',
    nutrition_basis: 'per 100g',
    serving_size: '10g',
    servings_per_pack: 50,
    per_100g_or_100ml: {
      energy_kcal: 359.0, // 4*2 + 4*45 + 9*19 = 359 kcal (Exact Atwater Match)
      protein_g: 2.0,
      carbohydrates_g: 45.0,
      total_sugars_g: 35.0,
      added_sugars_g: 0.0,
      total_fat_g: 19.0,
      saturated_fat_g: 12.0,
      trans_fat_g: 0.3, // 0.3/19 = 1.57% < 2.0% Cap (Pass)
      sodium_mg: 25.0,
    },
  },
  fssai_and_logos: {
    fssai_license_number: '10012011000123',
    is_logo_on_pdp: true,
    category_logos: ['Jaivik Bharat', '+F'],
  },
  traceability_and_legal: {
    net_quantity: '500 g',
    mrp_inr: 399.0,
    unit_sale_price: 'Rs. 0.80 / g',
    batch_number: 'BATCH-AYU-2026',
    date_of_manufacture: '08/2026',
    best_before_expiry: '36 Months from packaging',
    manufacturer_details: {
      name: 'Arogya Herbals Private Limited',
      address: 'Plot 108, Industrial Area, SIDCUL, Haridwar, Uttarakhand',
      pincode: '249403',
    },
    consumer_care: {
      email: 'customercare@arogyaorganic.in',
      contact_no: '1800-200-8899',
    },
  },
  claims_and_text: {
    claims: ['Formulated with Organic Wild Amla', 'Rich in Vitamin C and Natural Antioxidants'],
    restricted_words_detected: [],
    trademark_disclaimer_present: false,
  },
  formatting: {
    net_quantity_font_height_mm: 4.5, // >= 4.0mm required (Pass)
    general_font_height_mm: 2.0,
    language: ['English', 'Hindi'],
  },
};

// 3. DAIRY BEVERAGE SKU: Badam Flavoured Milk (FCS 01.1.2)
export const COMPLIANT_BADAM_MILK_PAYLOAD: FSSAILabelAuditPayload = {
  product_metadata: {
    product_id: 'SKU-BEV-2026-001',
    brand_name: 'NutriPure',
    product_name: 'Almond Flavoured Milk Drink',
    product_description: 'Sterilized Flavoured Milk with Badam Bits',
    fcs_category_code: '01.1.2',
    fcs_category_name: 'Dairy-based Drinks & Flavoured Milk',
    country_of_origin: 'India',
    category: 'Dairy-based Drinks & Flavoured Milk',
    target_consumer_group: 'General Adult',
    is_imported: false,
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
  ingredients_panel: {
    header_text: 'Ingredients:',
    ingredient_list: [
      { name: 'Standardized Milk (3.5% Fat)', incoming_weight_pct: 82.0 },
      { name: 'Sugar', incoming_weight_pct: 10.0 },
      { name: 'Almond Bits', incoming_weight_pct: 6.0, quid_declared_pct: 6.0 },
      { name: 'Emulsifier (INS 322)', incoming_weight_pct: 1.5 },
      { name: 'Acidity Regulator (INS 339)', incoming_weight_pct: 0.5 },
    ],
    descending_order_valid: true,
  },
  allergens: {
    contains: ['Milk', 'Tree Nuts (Almond)'],
    is_bolded: true,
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
  },
  fssai_and_logos: {
    fssai_license_number: '10020011000123',
    is_logo_on_pdp: true,
    category_logos: ['+F'],
  },
  traceability_and_legal: {
    net_quantity: '200 mL',
    mrp_inr: 40.0,
    unit_sale_price: 'Rs. 0.20 / mL',
    batch_number: 'B.No. ALM-2026-89',
    date_of_manufacture: '08/2026',
    best_before_expiry: '180 days from packaging',
    manufacturer_details: {
      name: 'DairyFresh Processing Pvt Ltd',
      address: 'Plot 42, Food Park, Phase 2, Industrial Area, Bengaluru, Karnataka',
      pincode: '560066',
    },
    consumer_care: {
      email: 'care@dairyfresh.in',
      contact_no: '+91-80-28001122',
    },
  },
  claims_and_text: {
    claims: ['Source of Calcium', 'Made with Real Badam'],
    restricted_words_detected: [],
    trademark_disclaimer_present: false,
  },
  formatting: {
    net_quantity_font_height_mm: 2.5, // >= 2.0mm for PDP 180 cm² (Pass)
    general_font_height_mm: 1.5,
    language: ['English', 'Hindi'],
  },
};

// 4. BIS PACKAGED WATER SKU: Packaged Drinking Water (IS 14543 Mandatory ISI)
export const COMPLIANT_WATER_PAYLOAD: FSSAILabelAuditPayload = {
  product_metadata: {
    product_id: 'SKU-WTR-2026',
    brand_name: 'AquaPure',
    product_name: 'Packaged Drinking Water',
    fcs_category_code: '14.1.4.1',
    fcs_category_name: 'Water & Carbonated Beverages',
    country_of_origin: 'India',
    category: 'Water & Carbonated Beverages',
    target_consumer_group: 'General Adult',
    is_imported: false,
  },
  geometry: {
    pdp_area_sq_cm: 150.0,
    total_surface_area_sq_cm: 350.0,
    is_small_pack: false,
    packaging_material_type: 'Rigid PET Bottle',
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
      { name: 'Purified Water (Ozonised, UV Treated)', incoming_weight_pct: 99.9 },
      { name: 'Minerals (Magnesium Sulphate, Potassium Bicarbonate)', incoming_weight_pct: 0.1 },
    ],
    descending_order_valid: true,
  },
  allergens: {
    contains: [],
    is_bolded: false,
  },
  nutritional_information: {
    heading: 'Nutritional Information',
    nutrition_basis: 'per 100 mL',
    serving_size: '1000 mL',
    servings_per_pack: 1,
    per_100g_or_100ml: {
      energy_kcal: 0.0,
      protein_g: 0.0,
      carbohydrates_g: 0.0,
      total_sugars_g: 0.0,
      added_sugars_g: 0.0,
      total_fat_g: 0.0,
      saturated_fat_g: 0.0,
      trans_fat_g: 0.0,
      sodium_mg: 0.8,
    },
  },
  fssai_and_logos: {
    fssai_license_number: '10015011000999',
    is_logo_on_pdp: true,
    category_logos: [],
  },
  traceability_and_legal: {
    net_quantity: '1 L',
    mrp_inr: 20.0,
    unit_sale_price: 'Rs. 20.00 / L',
    batch_number: 'WTR-2026-08-01',
    date_of_manufacture: '08/2026',
    best_before_expiry: '6 Months from packaging',
    manufacturer_details: {
      name: 'AquaPure Beverages India Ltd',
      address: 'Survey 44, Ground Water Zone, Chittoor, Andhra Pradesh',
      pincode: '517001',
    },
    consumer_care: {
      email: 'support@aquapure.in',
      contact_no: '1800-444-555',
    },
  },
  claims_and_text: {
    claims: ['Ozonised and Reverse Osmosis Treated', 'Added Minerals for Taste'],
    restricted_words_detected: [],
    trademark_disclaimer_present: false,
  },
  formatting: {
    net_quantity_font_height_mm: 2.5,
    general_font_height_mm: 1.5,
    language: ['English'],
  },
};
