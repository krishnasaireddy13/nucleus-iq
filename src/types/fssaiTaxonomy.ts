/**
 * Master Label & Recipe Attribute Taxonomy (114 Attributes: ATTR-001 to ATTR-114)
 * Categorized across 30 Compliance Modules (LM-M01 to LM-M30)
 */

export interface AttributeTaxonomyItem {
  id: string; // e.g., "ATTR-001"
  name: string;
  categoryGroup: string;
  regulatoryBody?: string;
  moduleCode: string; // e.g., "LM-M01"
  description: string;
  jsonPath: string;
  datatype: 'string' | 'number' | 'boolean' | 'array' | 'object';
  fssaiRef: string;
}

export const COMPLIANCE_MODULES_30: Record<string, { code: string; name: string; category: string }> = {
  'LM-M01': { code: 'LM-M01', name: 'Product Identity & Standard Name', category: 'Product Identity' },
  'LM-M02': { code: 'LM-M02', name: 'Food Categorization System (FCS) Classification', category: 'Product Identity' },
  'LM-M03': { code: 'LM-M03', name: 'Veg / Non-Veg / Non-Food Symbol Specs', category: 'Product Identity' },
  'LM-M04': { code: 'LM-M04', name: 'FSSAI License & Logo Formatting', category: 'Product Identity' },
  'LM-M05': { code: 'LM-M05', name: 'Ingredients Panel Heading & Order', category: 'Ingredients' },
  'LM-M06': { code: 'LM-M06', name: 'Quantitative Ingredient Declaration (QUID)', category: 'Ingredients' },
  'LM-M07': { code: 'LM-M07', name: 'Allergen Declaration & Bolding Rules', category: 'Ingredients' },
  'LM-M08': { code: 'LM-M08', name: 'Food Additive & INS Functional Class Lookup', category: 'Additives' },
  'LM-M09': { code: 'LM-M09', name: 'Processing Aids & Carryover Additives', category: 'Additives' },
  'LM-M10': { code: 'LM-M10', name: 'Nutritional Panel Basis & Formatting', category: 'Nutritional Information' },
  'LM-M11': { code: 'LM-M11', name: 'Added Sugars vs Total Sugars Verification', category: 'Nutritional Information' },
  'LM-M12': { code: 'LM-M12', name: 'Energy & Caloric Calculation Accuracy', category: 'Nutritional Information' },
  'LM-M13': { code: 'LM-M13', name: 'RDA % Per Serving Calculations', category: 'Nutritional Information' },
  'LM-M14': { code: 'LM-M14', name: 'Trans-Fat & Saturated Fat Limits', category: 'Nutritional Information' },
  'LM-M15': { code: 'LM-M15', name: 'Sodium & Salt Content Limits', category: 'Nutritional Information' },
  'LM-M16': { code: 'LM-M16', name: 'Net Quantity & Unit Rules (Legal Metrology)', category: 'Traceability & Legal' },
  'LM-M17': { code: 'LM-M17', name: 'Manufacturing, Packaging & Expiry Dates', category: 'Traceability & Legal' },
  'LM-M18': { code: 'LM-M18', name: 'Batch / Lot Identification', category: 'Traceability & Legal' },
  'LM-M19': { code: 'LM-M19', name: 'Manufacturer Details & Address Traceability', category: 'Traceability & Legal' },
  'LM-M20': { code: 'LM-M20', name: 'Consumer Care Grievance Redressal', category: 'Traceability & Legal' },
  'LM-M21': { code: 'LM-M21', name: 'Storage & Usage Instructions', category: 'Instructions' },
  'LM-M22': { code: 'LM-M22', name: 'Health & Nutrition Claims Verification', category: 'Claims & Text' },
  'LM-M23': { code: 'LM-M23', name: 'Restricted & Prohibited Words Filter', category: 'Claims & Text' },
  'LM-M24': { code: 'LM-M24', name: 'Artificial Sweetener Warnings', category: 'Warnings & Claims' },
  'LM-M25': { code: 'LM-M25', name: 'Caffeine & High Energy Warnings', category: 'Warnings & Claims' },
  'LM-M26': { code: 'LM-M26', name: 'Infant & Child Special Population Safety', category: 'Warnings & Claims' },
  'LM-M27': { code: 'LM-M27', name: 'Proprietary Food Standard Reconciliation', category: 'Recipe & Standard' },
  'LM-M28': { code: 'LM-M28', name: 'PDP & Overall Font Height Thresholds', category: 'Formatting' },
  'LM-M29': { code: 'LM-M29', name: 'Environmental & Plastic Waste Management', category: 'Formatting' },
  'LM-M30': { code: 'LM-M30', name: 'Barcode & GTIN-13 Modulo-10 Integrity', category: 'Formatting' },
};

/**
 * Full 114 Attributes Taxonomy Registry (ATTR-001 to ATTR-114)
 */
export const MASTER_114_ATTRIBUTES: AttributeTaxonomyItem[] = [
  // --- Group 1: Product Metadata & FCS (ATTR-001 to ATTR-015) ---
  { id: 'ATTR-001', name: 'Product ID SKU', categoryGroup: 'Product Metadata', moduleCode: 'LM-M01', description: 'Unique product stock keeping unit identifier', jsonPath: 'product_metadata.product_id', datatype: 'string', fssaiRef: 'Reg. 5(1)' },
  { id: 'ATTR-002', name: 'Brand Name', categoryGroup: 'Product Metadata', moduleCode: 'LM-M01', description: 'Registered trademark or brand name', jsonPath: 'product_metadata.brand_name', datatype: 'string', fssaiRef: 'Reg. 5(1)' },
  { id: 'ATTR-003', name: 'Product Name', categoryGroup: 'Product Metadata', moduleCode: 'LM-M01', description: 'Statutory specific name of food', jsonPath: 'product_metadata.product_name', datatype: 'string', fssaiRef: 'Reg. 5(1)' },
  { id: 'ATTR-004', name: 'Product Description', categoryGroup: 'Product Metadata', moduleCode: 'LM-M01', description: 'Descriptor on front of pack', jsonPath: 'product_metadata.product_description', datatype: 'string', fssaiRef: 'Reg. 5(1)' },
  { id: 'ATTR-005', name: 'FCS Category Code', categoryGroup: 'Product Metadata', moduleCode: 'LM-M02', description: 'FSSAI Food Categorization System code (e.g. 01.1.2)', jsonPath: 'product_metadata.fcs_category_code', datatype: 'string', fssaiRef: 'FCS Standard 2021' },
  { id: 'ATTR-006', name: 'FCS Category Name', categoryGroup: 'Product Metadata', moduleCode: 'LM-M02', description: 'FSSAI Food Categorization System name', jsonPath: 'product_metadata.fcs_category_name', datatype: 'string', fssaiRef: 'FCS Standard 2021' },
  { id: 'ATTR-007', name: 'Product Variant', categoryGroup: 'Product Metadata', moduleCode: 'LM-M01', description: 'Flavour or size variant name', jsonPath: 'product_metadata.product_variant', datatype: 'string', fssaiRef: 'Reg. 5(1)' },
  { id: 'ATTR-008', name: 'FOP Statement', categoryGroup: 'Product Metadata', moduleCode: 'LM-M01', description: 'Front of Pack statement', jsonPath: 'product_metadata.fop_statement', datatype: 'string', fssaiRef: 'Reg. 5(1)' },
  { id: 'ATTR-009', name: 'Characterising Ingredient', categoryGroup: 'Product Metadata', moduleCode: 'LM-M06', description: 'Highlighted ingredient requiring QUID', jsonPath: 'product_metadata.characterising_ingredient', datatype: 'string', fssaiRef: 'Reg. 5(4)(c)' },
  { id: 'ATTR-010', name: 'Standard ID Citation', categoryGroup: 'Product Metadata', moduleCode: 'LM-M27', description: 'FSSAI vertical product identity standard code', jsonPath: 'product_metadata.standard_id', datatype: 'string', fssaiRef: 'FSS Standards Regs' },
  { id: 'ATTR-011', name: 'Is Proprietary Food', categoryGroup: 'Product Metadata', moduleCode: 'LM-M27', description: 'Flag for proprietary food category', jsonPath: 'product_metadata.is_proprietary_food', datatype: 'boolean', fssaiRef: 'Reg. 2.12' },
  { id: 'ATTR-012', name: 'Is Imported', categoryGroup: 'Product Metadata', moduleCode: 'LM-M01', description: 'Imported food indicator', jsonPath: 'product_metadata.is_imported', datatype: 'boolean', fssaiRef: 'Import Regs 2017' },
  { id: 'ATTR-013', name: 'Country of Origin', categoryGroup: 'Product Metadata', moduleCode: 'LM-M01', description: 'Manufacturing country of origin', jsonPath: 'product_metadata.country_of_origin', datatype: 'string', fssaiRef: 'Import Regs 2017' },
  { id: 'ATTR-014', name: 'Target Consumer Group', categoryGroup: 'Product Metadata', moduleCode: 'LM-M26', description: 'Target population (Infant, Adult, Patients)', jsonPath: 'product_metadata.target_consumer_group', datatype: 'string', fssaiRef: 'Schedule II' },
  { id: 'ATTR-015', name: 'Trade Name', categoryGroup: 'Product Metadata', moduleCode: 'LM-M01', description: 'Trade name', jsonPath: 'product_metadata.trade_name', datatype: 'string', fssaiRef: 'Reg. 5(1)' },

  // --- Group 2: Geometry & Materials (ATTR-016 to ATTR-025) ---
  { id: 'ATTR-016', name: 'PDP Area (cm²)', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M28', description: 'Principal Display Panel surface area', jsonPath: 'geometry.pdp_area_sq_cm', datatype: 'number', fssaiRef: 'Reg. 6 Table 1' },
  { id: 'ATTR-017', name: 'Total Surface Area (cm²)', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M28', description: 'Total package surface area', jsonPath: 'geometry.total_surface_area_sq_cm', datatype: 'number', fssaiRef: 'Reg. 6 Table 1' },
  { id: 'ATTR-018', name: 'Is Small Pack (<100 cm²)', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M28', description: 'Small pack exemption flag', jsonPath: 'geometry.is_small_pack', datatype: 'boolean', fssaiRef: 'Reg. 6(2)' },
  { id: 'ATTR-019', name: 'Packaging Material Type', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M29', description: 'Material composition type', jsonPath: 'geometry.packaging_material_type', datatype: 'string', fssaiRef: 'PWM Rules 2021' },
  { id: 'ATTR-020', name: 'Package Shape', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M28', description: 'Physical package shape', jsonPath: 'geometry.shape', datatype: 'string', fssaiRef: 'Reg. 6' },
  { id: 'ATTR-021', name: 'Small Pack Exemption Claimed', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M28', description: 'Small pack exemption flag', jsonPath: 'geometry.small_pack_exemption_claimed', datatype: 'boolean', fssaiRef: 'Reg. 6(2)' },
  { id: 'ATTR-022', name: 'Plastic Thickness (microns)', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M29', description: 'Thickness of plastic container', jsonPath: 'optional_environmental.plastic_thickness_microns', datatype: 'number', fssaiRef: 'PWM Rules 2021' },
  { id: 'ATTR-023', name: 'EPR Registration No', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M29', description: 'Extended Producer Responsibility Registration', jsonPath: 'optional_environmental.epr_registration_no', datatype: 'string', fssaiRef: 'PWM Rules 2021' },
  { id: 'ATTR-024', name: 'Has Tidyman Logo', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M29', description: 'Tidyman anti-litter logo', jsonPath: 'optional_environmental.has_tidyman_logo', datatype: 'boolean', fssaiRef: 'PWM Rules 2021' },
  { id: 'ATTR-025', name: 'Resin Code', categoryGroup: 'Packaging Geometry', moduleCode: 'LM-M29', description: 'Plastic resin identification code', jsonPath: 'optional_environmental.resin_identification_code', datatype: 'number', fssaiRef: 'IS 14534' },

  // --- Group 3: Symbols & Logos (ATTR-026 to ATTR-035) ---
  { id: 'ATTR-026', name: 'Dietary Symbol Type', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M03', description: 'Veg / Non-Veg / Non-Food classification', jsonPath: 'symbols.veg_non_veg.type', datatype: 'string', fssaiRef: 'Reg. 5(2)' },
  { id: 'ATTR-027', name: 'Dietary Symbol Shape', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M03', description: 'Circle / Triangle / Cross shape', jsonPath: 'symbols.veg_non_veg.shape', datatype: 'string', fssaiRef: 'Reg. 5(2)' },
  { id: 'ATTR-028', name: 'Dietary Symbol Color', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M03', description: 'Green / Brown / Black color', jsonPath: 'symbols.veg_non_veg.color', datatype: 'string', fssaiRef: 'Reg. 5(2)' },
  { id: 'ATTR-029', name: 'Dietary Symbol Size (mm)', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M03', description: 'Physical dimension of symbol in mm', jsonPath: 'symbols.veg_non_veg.size_mm', datatype: 'number', fssaiRef: 'Reg. 5(2)' },
  { id: 'ATTR-030', name: 'Dietary Symbol PDP Presence', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M03', description: 'Presence on PDP', jsonPath: 'symbols.veg_non_veg.is_on_pdp', datatype: 'boolean', fssaiRef: 'Reg. 5(2)' },
  { id: 'ATTR-031', name: 'FSSAI License Number', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M04', description: '14-digit FSSAI License Number', jsonPath: 'fssai_and_logos.fssai_license_number', datatype: 'string', fssaiRef: 'Licensing Regs 2011' },
  { id: 'ATTR-032', name: 'FSSAI Logo on PDP', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M04', description: 'FSSAI logo on PDP', jsonPath: 'fssai_and_logos.is_logo_on_pdp', datatype: 'boolean', fssaiRef: 'Licensing Regs 2011' },
  { id: 'ATTR-033', name: 'Category Statutory Logos', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M04', description: '+F, Organic, Vegan, Radura logos', jsonPath: 'fssai_and_logos.category_logos', datatype: 'array', fssaiRef: 'Fortification Regs' },
  { id: 'ATTR-034', name: 'Jaivik Bharat Organic Logo', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M04', description: 'FSSAI Organic logo', jsonPath: 'fssai_and_logos.is_organic', datatype: 'boolean', fssaiRef: 'Organic Regs 2017' },
  { id: 'ATTR-035', name: 'Vegan Logo', categoryGroup: 'Symbols & Logos', moduleCode: 'LM-M04', description: 'FSSAI Vegan logo', jsonPath: 'fssai_and_logos.is_vegan', datatype: 'boolean', fssaiRef: 'Vegan Regs 2022' },

  // --- Group 4: Recipe Formulation & Raw Trees (ATTR-036 to ATTR-055) ---
  { id: 'ATTR-036', name: 'Recipe Batch Size (kg)', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M27', description: 'Formulation total batch size weight', jsonPath: 'recipe_formulation.batch_size_kg', datatype: 'number', fssaiRef: 'GMP Standard' },
  { id: 'ATTR-037', name: 'Recipe Weight Basis', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M27', description: 'Basis of calculation (incoming weight)', jsonPath: 'recipe_formulation.basis', datatype: 'string', fssaiRef: 'GMP Standard' },
  { id: 'ATTR-038', name: 'Recipe Raw Component ID', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M05', description: 'Raw raw material code', jsonPath: 'recipe_formulation.raw_components[].component_id', datatype: 'string', fssaiRef: 'GMP Standard' },
  { id: 'ATTR-039', name: 'Recipe Raw Component Name', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M05', description: 'Raw material name', jsonPath: 'recipe_formulation.raw_components[].name', datatype: 'string', fssaiRef: 'GMP Standard' },
  { id: 'ATTR-040', name: 'Recipe Component Category', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M05', description: 'Dairy, Sweetener, Nut, Additive', jsonPath: 'recipe_formulation.raw_components[].category', datatype: 'string', fssaiRef: 'GMP Standard' },
  { id: 'ATTR-041', name: 'Recipe Raw Weight (kg)', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M05', description: 'Raw ingredient weight per batch', jsonPath: 'recipe_formulation.raw_components[].weight_kg', datatype: 'number', fssaiRef: 'GMP Standard' },
  { id: 'ATTR-042', name: 'Recipe Raw Weight (%)', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M05', description: 'Raw ingredient mass fraction %', jsonPath: 'recipe_formulation.raw_components[].weight_pct', datatype: 'number', fssaiRef: 'Reg. 5(4)(b)' },
  { id: 'ATTR-043', name: 'Is Compound Ingredient', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M09', description: 'Multi-component raw material', jsonPath: 'recipe_formulation.raw_components[].is_compound', datatype: 'boolean', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-044', name: 'Sub-Ingredient Name', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M09', description: 'Sub-ingredient breakdown name', jsonPath: 'recipe_formulation.raw_components[].sub_ingredients[].name', datatype: 'string', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-045', name: 'Sub-Ingredient INS Number', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M08', description: 'INS number of sub-ingredient', jsonPath: 'recipe_formulation.raw_components[].sub_ingredients[].ins_number', datatype: 'string', fssaiRef: 'Additive Regs 2011' },
  { id: 'ATTR-046', name: 'Sub-Ingredient Functional Class', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M08', description: 'Emulsifier, Stabilizer, etc.', jsonPath: 'recipe_formulation.raw_components[].sub_ingredients[].functional_class', datatype: 'string', fssaiRef: 'Additive Regs 2011' },
  { id: 'ATTR-047', name: 'Sub-Ingredient Concentration (ppm)', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M09', description: 'PPM in final food batch', jsonPath: 'recipe_formulation.raw_components[].sub_ingredients[].ppm_in_batch', datatype: 'number', fssaiRef: 'Additive Regs 2011' },
  { id: 'ATTR-048', name: 'Recipe Raw Component Allergens', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M07', description: 'Allergens declared at recipe source', jsonPath: 'recipe_formulation.raw_components[].allergens', datatype: 'array', fssaiRef: 'Reg. 5(4)(d)' },
  { id: 'ATTR-049', name: 'Added Water Weight (kg)', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M05', description: 'Process water weight in batch', jsonPath: 'recipe_formulation.added_water_kg', datatype: 'number', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-050', name: 'Water Loss/Retention %', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M27', description: 'Processing evaporation loss %', jsonPath: 'recipe_formulation.water_retention_loss_pct', datatype: 'number', fssaiRef: 'GMP Standard' },
  { id: 'ATTR-051', name: 'Processing Aid Component Name', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M09', description: 'Processing aid ingredient', jsonPath: 'recipe_formulation.processing_aids[].name', datatype: 'string', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-052', name: 'Processing Aid Functional Class', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M09', description: 'Enzyme, Clarifier, Catalyst', jsonPath: 'recipe_formulation.processing_aids[].functional_class', datatype: 'string', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-053', name: 'Processing Aid Residual (ppm)', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M09', description: 'Residual concentration in finished product', jsonPath: 'recipe_formulation.processing_aids[].residual_ppm', datatype: 'number', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-054', name: 'Formulation Reconciled Status', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M27', description: 'Status of recipe vs label reconciliation', jsonPath: 'recipe_formulation.reconciled', datatype: 'boolean', fssaiRef: 'Internal Standard' },
  { id: 'ATTR-055', name: 'Yield Multiplier Factor', categoryGroup: 'Recipe Formulation', moduleCode: 'LM-M27', description: 'Finished product yield ratio', jsonPath: 'recipe_formulation.yield_factor', datatype: 'number', fssaiRef: 'Internal Standard' },

  // --- Group 5: Ingredients Panel & QUID (ATTR-056 to ATTR-070) ---
  { id: 'ATTR-056', name: 'Ingredients Panel Header', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M05', description: 'Exact panel title text ("Ingredients:")', jsonPath: 'ingredients_panel.header_text', datatype: 'string', fssaiRef: 'Reg. 5(4)(a)' },
  { id: 'ATTR-057', name: 'Ingredient Item Name', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M05', description: 'Declared ingredient name', jsonPath: 'ingredients_panel.ingredient_list[].name', datatype: 'string', fssaiRef: 'Reg. 5(4)(b)' },
  { id: 'ATTR-058', name: 'Ingredient Incoming Weight %', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M05', description: 'Weight % at time of manufacture', jsonPath: 'ingredients_panel.ingredient_list[].incoming_weight_pct', datatype: 'number', fssaiRef: 'Reg. 5(4)(b)' },
  { id: 'ATTR-059', name: 'Declared QUID %', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M06', description: 'Quantitative ingredient percentage', jsonPath: 'ingredients_panel.ingredient_list[].quid_declared_pct', datatype: 'number', fssaiRef: 'Reg. 5(4)(c)' },
  { id: 'ATTR-060', name: 'Additive INS Number', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M08', description: 'International Numbering System code', jsonPath: 'ingredients_panel.ingredient_list[].ins_number', datatype: 'string', fssaiRef: 'Additive Regs 2011' },
  { id: 'ATTR-061', name: 'Additive Functional Class', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M08', description: 'FSSAI statutory functional class', jsonPath: 'ingredients_panel.ingredient_list[].functional_class', datatype: 'string', fssaiRef: 'Additive Regs 2011' },
  { id: 'ATTR-062', name: 'Declared Added Water %', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M05', description: 'Added water percentage on panel', jsonPath: 'ingredients_panel.added_water_pct', datatype: 'number', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-063', name: 'Flavouring Declaration Type', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M08', description: 'Natural / Nature-Identical / Artificial', jsonPath: 'ingredients_panel.flavouring_declaration', datatype: 'string', fssaiRef: 'Reg. 5(5)' },
  { id: 'ATTR-064', name: 'Descending Order Order Flag', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M05', description: 'Validation flag for descending weight order', jsonPath: 'ingredients_panel.descending_order_valid', datatype: 'boolean', fssaiRef: 'Reg. 5(4)(b)' },
  { id: 'ATTR-065', name: 'Sub-Ingredients Array String', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M09', description: 'Compound sub-ingredients breakdown text', jsonPath: 'ingredients_panel.ingredient_list[].sub_ingredients', datatype: 'array', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-066', name: 'Reconstituted Ingredient Flag', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M05', description: 'Flag for reconstituted dry ingredients', jsonPath: 'ingredients_panel.ingredient_list[].is_reconstituted', datatype: 'boolean', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-067', name: 'Carryover Additive Exclusion Flag', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M09', description: 'Exemption for non-functional carryover', jsonPath: 'ingredients_panel.ingredient_list[].is_carryover_exempt', datatype: 'boolean', fssaiRef: 'Reg. 5(5)' },
  { id: 'ATTR-068', name: 'Oil Plant Origin Specified', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M05', description: 'Specific botanical source of veg oil/fat', jsonPath: 'ingredients_panel.ingredient_list[].botanical_source', datatype: 'string', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-069', name: 'Starch Type Specified', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M05', description: 'Specific type of modified starch', jsonPath: 'ingredients_panel.ingredient_list[].starch_type', datatype: 'string', fssaiRef: 'Reg. 5(4)' },
  { id: 'ATTR-070', name: 'Gelatin Animal Source Specified', categoryGroup: 'Ingredients Panel', moduleCode: 'LM-M03', description: 'Animal species source for gelatin', jsonPath: 'ingredients_panel.ingredient_list[].animal_source', datatype: 'string', fssaiRef: 'Reg. 5(2)' },

  // --- Group 6: Allergens (ATTR-071 to ATTR-080) ---
  { id: 'ATTR-071', name: 'Contains Allergens Array', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'List of declared major allergens', jsonPath: 'allergens.contains', datatype: 'array', fssaiRef: 'Reg. 5(4)(d)' },
  { id: 'ATTR-072', name: 'Is Allergen Bolding Applied', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'Font bolding for allergen ingredients', jsonPath: 'allergens.is_bolded', datatype: 'boolean', fssaiRef: 'Reg. 5(4)(d)' },
  { id: 'ATTR-073', name: 'May Contain Cross-Contact Text', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'Precautionary allergen cross-contact statement', jsonPath: 'allergens.may_contain_statement', datatype: 'string', fssaiRef: 'Reg. 5(4)(d)' },
  { id: 'ATTR-074', name: 'Gluten Free Claim (ppm)', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'Gluten concentration <20ppm check', jsonPath: 'allergens.gluten_ppm', datatype: 'number', fssaiRef: 'Gluten Free Regs' },
  { id: 'ATTR-075', name: 'Lactose Free Claim', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'Lactose threshold check', jsonPath: 'allergens.is_lactose_free', datatype: 'boolean', fssaiRef: 'Special Dietary Regs' },
  { id: 'ATTR-076', name: 'Sulfite Threshold (>10 mg/kg)', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'Sulfite concentration declaration threshold', jsonPath: 'allergens.sulfite_ppm', datatype: 'number', fssaiRef: 'Reg. 5(4)(d)' },
  { id: 'ATTR-077', name: 'Tree Nut Specific Variety', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'Exact species of tree nut declared', jsonPath: 'allergens.tree_nut_varieties', datatype: 'array', fssaiRef: 'Reg. 5(4)(d)' },
  { id: 'ATTR-078', name: 'Cereal Gluten Origin', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'Wheat, Barley, Rye, Oats source', jsonPath: 'allergens.gluten_cereal_type', datatype: 'string', fssaiRef: 'Reg. 5(4)(d)' },
  { id: 'ATTR-079', name: 'Separate Allergen Box Present', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'Dedicated CONTAINS statement box', jsonPath: 'allergens.separate_box_present', datatype: 'boolean', fssaiRef: 'Reg. 5(4)(d)' },
  { id: 'ATTR-080', name: 'Cross Contact Risk Audit Result', categoryGroup: 'Allergens', moduleCode: 'LM-M07', description: 'Audit status of line allergen exposure', jsonPath: 'allergens.risk_audit_passed', datatype: 'boolean', fssaiRef: 'FSSAI Guidance 2020' },

  // --- Group 7: Nutritional Information Panel (ATTR-081 to ATTR-095) ---
  { id: 'ATTR-081', name: 'NIP Heading Text', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M10', description: 'Exact heading text ("Nutritional Information")', jsonPath: 'nutritional_information.heading', datatype: 'string', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-082', name: 'Nutrition Basis Unit', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M10', description: 'per 100g / per 100mL basis', jsonPath: 'nutritional_information.nutrition_basis', datatype: 'string', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-083', name: 'Serving Size', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M10', description: 'Single serving quantity', jsonPath: 'nutritional_information.serving_size', datatype: 'string', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-084', name: 'Servings Per Pack', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M10', description: 'Number of servings per container', jsonPath: 'nutritional_information.servings_per_pack', datatype: 'number', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-085', name: 'Declared Energy (kcal)', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M12', description: 'Energy content in kcal per 100g/mL', jsonPath: 'nutritional_information.per_100g_or_100ml.energy_kcal', datatype: 'number', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-086', name: 'Declared Protein (g)', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M10', description: 'Protein content in g per 100g/mL', jsonPath: 'nutritional_information.per_100g_or_100ml.protein_g', datatype: 'number', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-087', name: 'Declared Carbohydrates (g)', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M10', description: 'Total Carbohydrate in g per 100g/mL', jsonPath: 'nutritional_information.per_100g_or_100ml.carbohydrates_g', datatype: 'number', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-088', name: 'Declared Total Sugars (g)', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M11', description: 'Total Sugars in g per 100g/mL', jsonPath: 'nutritional_information.per_100g_or_100ml.total_sugars_g', datatype: 'number', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-089', name: 'Declared Added Sugars (g)', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M11', description: 'Added Sugars in g per 100g/mL', jsonPath: 'nutritional_information.per_100g_or_100ml.added_sugars_g', datatype: 'number', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-090', name: 'Declared Total Fat (g)', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M14', description: 'Total Fat in g per 100g/mL', jsonPath: 'nutritional_information.per_100g_or_100ml.total_fat_g', datatype: 'number', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-091', name: 'Declared Saturated Fat (g)', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M14', description: 'Saturated Fat in g per 100g/mL', jsonPath: 'nutritional_information.per_100g_or_100ml.saturated_fat_g', datatype: 'number', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-092', name: 'Declared Trans Fat (g)', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M14', description: 'Trans Fat in g per 100g/mL', jsonPath: 'nutritional_information.per_100g_or_100ml.trans_fat_g', datatype: 'number', fssaiRef: 'Limitation Regs 2021' },
  { id: 'ATTR-093', name: 'Declared Sodium (mg)', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M15', description: 'Sodium in mg per 100g/mL', jsonPath: 'nutritional_information.per_100g_or_100ml.sodium_mg', datatype: 'number', fssaiRef: 'Reg. 5(3)(b)' },
  { id: 'ATTR-094', name: 'Per Serving RDA Energy %', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M13', description: 'Percentage contribution to adult 2000 kcal RDA', jsonPath: 'nutritional_information.per_serving_rda_pct.energy_pct', datatype: 'number', fssaiRef: 'Reg. 5(3)(c)' },
  { id: 'ATTR-095', name: 'Per Serving RDA Added Sugars %', categoryGroup: 'Nutritional Information', moduleCode: 'LM-M13', description: 'Percentage contribution to 50g Added Sugar RDA', jsonPath: 'nutritional_information.per_serving_rda_pct.added_sugars_pct', datatype: 'number', fssaiRef: 'Reg. 5(3)(c)' },

  // --- Group 8: Traceability & Legal Metrology (ATTR-096 to ATTR-105) ---
  { id: 'ATTR-096', name: 'Net Quantity', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M16', description: 'Net weight or volume declaration', jsonPath: 'traceability_and_legal.net_quantity', datatype: 'string', fssaiRef: 'Legal Metrology Rules 2011' },
  { id: 'ATTR-097', name: 'Net Quantity Unit', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M16', description: 'Standard unit (g, kg, mL, L)', jsonPath: 'traceability_and_legal.net_quantity_unit', datatype: 'string', fssaiRef: 'Legal Metrology Rules 2011' },
  { id: 'ATTR-098', name: 'MRP (INR)', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M16', description: 'Maximum Retail Price in Rupees', jsonPath: 'traceability_and_legal.mrp_inr', datatype: 'number', fssaiRef: 'Legal Metrology Rules 2011' },
  { id: 'ATTR-099', name: 'Unit Sale Price', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M16', description: 'Unit sale price declaration (₹ per g/mL)', jsonPath: 'traceability_and_legal.unit_sale_price', datatype: 'string', fssaiRef: 'Legal Metrology Amend 2022' },
  { id: 'ATTR-100', name: 'Batch / Lot Number', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M18', description: 'Batch or lot identification code', jsonPath: 'traceability_and_legal.batch_number', datatype: 'string', fssaiRef: 'Reg. 5(8)' },
  { id: 'ATTR-101', name: 'Date of Manufacture', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M17', description: 'Date of production', jsonPath: 'traceability_and_legal.date_of_manufacture', datatype: 'string', fssaiRef: 'Reg. 5(9)' },
  { id: 'ATTR-102', name: 'Date of Packaging', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M17', description: 'Date of final packaging', jsonPath: 'traceability_and_legal.date_of_packaging', datatype: 'string', fssaiRef: 'Reg. 5(9)' },
  { id: 'ATTR-103', name: 'Best Before Statement', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M17', description: 'Best before shelf life declaration', jsonPath: 'traceability_and_legal.best_before', datatype: 'string', fssaiRef: 'Reg. 5(10)' },
  { id: 'ATTR-104', name: 'Expiry Date', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M17', description: 'Use-by or expiration date', jsonPath: 'traceability_and_legal.expiry_date', datatype: 'string', fssaiRef: 'Reg. 5(10)' },
  { id: 'ATTR-105', name: 'Manufacturer Name & Address', categoryGroup: 'Traceability & Legal', moduleCode: 'LM-M19', description: 'Full business name and address of maker', jsonPath: 'traceability_and_legal.manufacturer_details.address', datatype: 'string', fssaiRef: 'Reg. 5(6)' },

  // --- Group 9: Claims & Restricted Words (ATTR-106 to ATTR-112) ---
  { id: 'ATTR-106', name: 'Consumer Care Phone/Email', categoryGroup: 'Claims & Text', moduleCode: 'LM-M20', description: 'Customer grievance contact details', jsonPath: 'traceability_and_legal.consumer_care.email', datatype: 'string', fssaiRef: 'Reg. 5(7)' },
  { id: 'ATTR-107', name: 'Storage Instructions', categoryGroup: 'Claims & Text', moduleCode: 'LM-M21', description: 'Specific temperature/environmental storage directions', jsonPath: 'instructions.storage_instructions', datatype: 'string', fssaiRef: 'Reg. 5(11)' },
  { id: 'ATTR-108', name: 'Directions for Use', categoryGroup: 'Claims & Text', moduleCode: 'LM-M21', description: 'Preparation or reconstitution instructions', jsonPath: 'instructions.directions_for_use', datatype: 'string', fssaiRef: 'Reg. 5(11)' },
  { id: 'ATTR-109', name: 'Product Claims Array', categoryGroup: 'Claims & Text', moduleCode: 'LM-M22', description: 'Front/Back pack nutrition & health claims', jsonPath: 'claims_and_text.claims', datatype: 'array', fssaiRef: 'Claims Regs 2018' },
  { id: 'ATTR-110', name: 'Restricted Words Detected', categoryGroup: 'Claims & Text', moduleCode: 'LM-M23', description: 'Detected illegal descriptors ("Health Drink", "Pure")', jsonPath: 'claims_and_text.restricted_words_detected', datatype: 'array', fssaiRef: 'Claims Regs 2018' },
  { id: 'ATTR-111', name: 'Trademark Disclaimer Present', categoryGroup: 'Claims & Text', moduleCode: 'LM-M22', description: 'Registered trademark notice', jsonPath: 'claims_and_text.trademark_disclaimer_present', datatype: 'boolean', fssaiRef: 'Claims Regs 2018' },
  { id: 'ATTR-112', name: 'Artificial Sweetener Warning', categoryGroup: 'Claims & Text', moduleCode: 'LM-M24', description: 'Mandatory non-nutritive sweetener declaration', jsonPath: 'conditional_warnings.contains_artificial_sweeteners', datatype: 'boolean', fssaiRef: 'Schedule II' },

  // --- Group 10: Formatting & Physical Dimensions (ATTR-113 to ATTR-114) ---
  { id: 'ATTR-113', name: 'Net Quantity Font Height (mm)', categoryGroup: 'Formatting Specs', moduleCode: 'LM-M28', description: 'Physical font height of net content text', jsonPath: 'formatting.net_quantity_font_height_mm', datatype: 'number', fssaiRef: 'Legal Metrology Rules 2011' },
  { id: 'ATTR-114', name: 'General Font Height (mm)', categoryGroup: 'Formatting Specs', moduleCode: 'LM-M28', description: 'Physical font height of general text', jsonPath: 'formatting.general_font_height_mm', datatype: 'number', fssaiRef: 'Reg. 6 Table 1' },
];
