export type SeverityLevel = 'CRITICAL' | 'MAJOR' | 'MINOR';
export type OverallAuditStatus = 'PASS' | 'NON_COMPLIANT' | 'REJECTED' | 'COMPLIANT';

export interface SubIngredientItem {
  name: string;
  ins_number?: string | null;
  functional_class?: string | null;
  ppm_in_batch?: number | null;
}

export interface RawComponentItem {
  component_id: string;
  name: string;
  category: string;
  weight_kg: number;
  weight_pct: number;
  is_compound: boolean;
  allergens?: string[];
  sub_ingredients?: SubIngredientItem[];
}

export interface ProcessingAidItem {
  name: string;
  functional_class: string;
  residual_ppm: number;
}

export interface RecipeFormulation {
  batch_size_kg: number;
  basis: string;
  raw_components: RawComponentItem[];
  added_water_kg: number;
  water_retention_loss_pct: number;
  processing_aids?: ProcessingAidItem[];
}

export interface ProductMetadata {
  product_id: string;
  product_name: string;
  brand_name?: string | null;
  product_description?: string | null;
  fcs_category_code?: string | null; // e.g. "01.1.2"
  fcs_category_name?: string | null;
  product_variant?: string | null;
  fop_statement?: string | null;
  characterising_ingredient?: string | null;
  standard_id?: string | null;
  is_proprietary_food?: boolean;
  trade_name?: string | null;
  category: string;
  target_consumer_group?: 'General Adult' | 'Infants (<24 months)' | 'Children' | 'Pregnant/Lactating Women' | 'Medical Patients' | string;
  is_imported: boolean;
  country_of_origin: string;
  net_quantity?: string | null;
}

export interface Geometry {
  pdp_area_sq_cm: number;
  total_surface_area_sq_cm: number;
  is_small_pack: boolean;
  packaging_material_type?: 'Flexible Plastic' | 'Rigid PET' | 'Glass' | 'Paperboard' | 'Multi-Layered Packaging' | 'Can/Metal' | 'Flexible Multi-Layer Plastic' | string | null;
}

export interface VegNonVegSymbol {
  type: 'Veg' | 'Non-Veg' | 'Non-Food' | 'Exempt';
  shape: 'Circle' | 'Triangle' | 'Cross' | 'None';
  color: 'Green' | 'Brown' | 'Black' | 'None';
  size_mm: number;
  is_on_pdp: boolean;
}

export interface Symbols {
  veg_non_veg: VegNonVegSymbol;
}

export interface IngredientItem {
  name: string;
  incoming_weight_pct?: number | null;
  quid_declared_pct?: number | null;
  ins_number?: string | null;
  functional_class?: string | null;
  sub_ingredients?: (string | SubIngredientItem)[] | null;
}

export interface IngredientsPanel {
  header_text: string;
  ingredient_list: IngredientItem[];
  added_water_pct?: number | null;
  flavouring_declaration?: 'Natural' | 'Nature-Identical' | 'Artificial' | string | null;
  descending_order_valid?: boolean;
}

export interface Allergens {
  contains_allergens?: boolean;
  declared_list?: string[];
  may_contain_cross_contact?: boolean;
  cross_contact_list?: string[];
  declaration_format?: 'Contains [Allergens]' | 'Allergen Advice: Contains [Allergens]' | string;
  // Legacy aliases
  contains?: string[];
  is_bolded?: boolean;
  cross_contact_statement?: string | null;
  may_contain_statement?: string | null;
}

export interface MandatoryNutrients {
  energy_kcal_per_100g?: number;
  protein_g_per_100g?: number;
  carbohydrate_g_per_100g?: number;
  total_sugars_g_per_100g?: number;
  added_sugars_g_per_100g?: number;
  total_fat_g_per_100g?: number;
  saturated_fat_g_per_100g?: number;
  trans_fat_g_per_100g?: number;
  cholesterol_mg_per_100g?: number;
  sodium_mg_per_100g?: number;
  // Legacy field names
  energy_kcal?: number;
  protein_g?: number;
  carbohydrates_g?: number;
  carbohydrate_g?: number;
  total_sugars_g?: number;
  added_sugars_g?: number;
  total_fat_g?: number;
  saturated_fat_g?: number;
  trans_fat_g?: number;
  cholesterol_mg?: number;
  sodium_mg?: number;
  dietary_fibre_g?: number | null;
}

export interface ServingSizeDeclaration {
  serving_size_value?: number;
  serving_size_unit?: 'g' | 'ml' | 'pack' | 'scoop' | 'piece' | 'serving' | string;
  number_of_servings_per_pack?: number;
}

export interface PerServingNutrients {
  energy_kcal?: number;
  protein_g?: number;
  carbohydrate_g?: number;
  carbohydrates_g?: number;
  total_sugars_g?: number;
  added_sugars_g?: number;
  total_fat_g?: number;
  saturated_fat_g?: number;
  trans_fat_g?: number;
  cholesterol_mg?: number;
  sodium_mg?: number;
}

export interface PerServeContributionRDA {
  energy_pct_rda?: number;
  added_sugars_pct_rda?: number;
  saturated_fat_pct_rda?: number;
  trans_fat_pct_rda?: number;
  sodium_pct_rda?: number;
}

export interface AdditionalNutrientDeclaration {
  name: string;
  amount_per_100g_or_100ml: number;
  unit: string;
  pct_rda_per_serve?: number | null;
}

export interface NutritionalInformation {
  heading?: string;
  nutrition_basis?: string;
  serving_size?: string | ServingSizeDeclaration;
  servings_per_pack?: number | null;
  per_100g_or_100ml: MandatoryNutrients;
  per_serving_rda_pct?: Record<string, number> | null;
  per_serve?: PerServingNutrients;
  per_serve_contribution_to_rda?: PerServeContributionRDA;
  additional_nutrients?: AdditionalNutrientDeclaration[];
  is_exempt?: boolean;
}

export interface MultiUnitItem {
  fssai_license: string;
  unit_name: string;
  address: string;
  identifier_code: string;
}

export interface FortificationLogoItem {
  is_present: boolean;
  type: '+F' | 'None';
  size_mm: number;
  target_nutrients?: string[];
}

export interface OrganicLogoItem {
  is_present: boolean;
  type: 'Jaivik Bharat' | 'India Organic' | 'None';
  size_mm: number;
  accreditation_number?: string;
}

export interface FssaiAndLogos {
  fssai_license_number: string;
  is_license_format_valid?: boolean;
  is_logo_on_pdp?: boolean;
  is_on_pdp?: boolean;
  category_logos?: ('+F' | 'Jaivik Bharat' | 'Vegan' | 'Radura' | 'None' | string)[];
  special_logos?: string[];
}

export interface ManufacturerDetails {
  name: string;
  address: string;
  pincode: string;
}

export interface ConsumerCare {
  contact_person?: string;
  contact_no?: string;
  phone?: string;
  email: string;
  address?: string;
}

export interface TraceabilityAndLegal {
  net_quantity: string;
  net_quantity_unit?: string;
  drained_weight?: string | null;
  batch_number: string;
  lot_number?: string | null;
  date_of_manufacture: string;
  date_of_packaging?: string;
  best_before_expiry?: string;
  best_before?: string;
  expiry_date?: string;
  mrp_inr: number;
  unit_sale_price?: string;
  manufacturer_details: ManufacturerDetails;
  consumer_care: ConsumerCare;
}

export interface ConditionalWarnings {
  contains_artificial_sweeteners: boolean;
  sweetener_names?: string[] | null;
  caffeine_content_mg_per_kg?: number | null;
  has_mother_milk_disclaimer?: boolean | null;
  has_not_for_medicinal_use?: boolean | null;
}

export interface ClaimsAndText {
  claims: string[];
  restricted_words_detected: string[];
  trademark_disclaimer_present: boolean;
}

export interface Formatting {
  language: string[];
  net_quantity_font_height_mm: number;
  general_font_height_mm: number;
  text_contrast_high?: boolean;
  contrast_high?: boolean;
  is_indelible?: boolean;
  mandatory_info_clear_of_folds?: boolean;
  mandatory_info_clear_of_seals?: boolean;
}

export interface AgmarkCert {
  present?: boolean;
  grade?: string | null;
  ca_number?: string | null;
}

export interface BisIsiCert {
  present?: boolean;
  standard_no?: string | null;
  cml_number?: string | null;
}

export interface OptionalCertifications {
  agmark?: AgmarkCert | null;
  bis_isi?: BisIsiCert | null;
  third_party?: string[] | null;
  facility_standards?: string[] | null;
}

export interface OptionalEnvironmental {
  resin_identification_code?: number | null;
  plastic_thickness_microns?: number | null;
  epr_registration_no?: string | null;
  has_tidyman_logo?: boolean;
}

export interface OptionalRetailIdentifiers {
  barcode_type?: string | null;
  gtin_number?: string | null;
  has_qr_code?: boolean;
  qr_target_url?: string | null;
}

export interface OptionalMarketing {
  promotional_offer?: string | null;
  serving_suggestion_disclaimer_present?: boolean;
  badges?: string[] | null;
}

export interface OptionalUsageAndProvenance {
  post_opening_shelf_life?: string | null;
  gi_tag_present?: boolean;
  quality_grade?: string | null;
}

export interface Instructions {
  storage_instructions?: string;
  refrigeration_instruction?: string;
  after_opening_instruction?: string;
  directions_for_use?: string;
}

export interface FSSAILabelAuditPayload {
  product_metadata: ProductMetadata;
  geometry: Geometry;
  symbols: Symbols;
  recipe_formulation?: RecipeFormulation;
  ingredients_panel: IngredientsPanel;
  allergens: Allergens;
  nutritional_information: NutritionalInformation;
  fssai_and_logos: FssaiAndLogos;
  traceability_and_legal: TraceabilityAndLegal;
  claims_and_text: ClaimsAndText;
  formatting: Formatting;
  instructions?: Instructions;
  conditional_warnings?: ConditionalWarnings;
  optional_certifications?: OptionalCertifications;
  optional_environmental?: OptionalEnvironmental;
  optional_retail_identifiers?: OptionalRetailIdentifiers;
  optional_marketing?: OptionalMarketing;
  optional_usage_and_provenance?: OptionalUsageAndProvenance;
}

export interface Violation {
  rule_id: string;
  module: string;
  severity: SeverityLevel;
  field_path: string;
  issue_description: string;
  fssai_citation: string;
  remediation_step: string;
  consequence?: string;
  failure_impact?: string;
  statutory_requirement?: string;
  requirement?: string;
  corrective_action?: string;
  regulation_reference?: string;
}

export interface AuditSummary {
  total_rules_evaluated: number;
  passed_rules: number;
  failed_rules: number;
  compliance_score_percentage: number;
  overall_status: OverallAuditStatus;
  critical_violations_count: number;
  major_violations_count: number;
  minor_violations_count: number;
  health_score?: number;
}

export interface AuditReportResponse {
  audit_summary: AuditSummary;
  violations: Violation[];
  authorities_evaluated?: string[];
  ai_statutory_opinion?: string | null;
  ai_remediation_memo?: string | null;
}
