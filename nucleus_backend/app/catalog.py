import json
from typing import List, Dict, Any

# =====================================================================
# 1. 30 COMPLIANCE MODULES
# =====================================================================
COMPLIANCE_MODULES: List[Dict[str, Any]] = [
    {"Index": 1, "Module_Code": "LM-M01", "Module_Name": "Product Identity & Standard Name", "Category": "Product Identity"},
    {"Index": 2, "Module_Code": "LM-M02", "Module_Name": "Food Categorization System (FCS) Classification", "Category": "Product Identity"},
    {"Index": 3, "Module_Code": "LM-M03", "Module_Name": "Dietary Mark & Symbol Compliance", "Category": "Dietary Marks"},
    {"Index": 4, "Module_Code": "LM-M04", "Module_Name": "FSSAI License & Logo Formatting", "Category": "Licensing & Logos"},
    {"Index": 5, "Module_Code": "LM-M05", "Module_Name": "Ingredients Panel Heading & Order", "Category": "Ingredients Panel"},
    {"Index": 6, "Module_Code": "LM-M06", "Module_Name": "Quantitative Ingredient Declaration (QUID)", "Category": "Ingredients Panel"},
    {"Index": 7, "Module_Code": "LM-M07", "Module_Name": "Allergen Declaration & Bolding Rules", "Category": "Allergen Declaration"},
    {"Index": 8, "Module_Code": "LM-M08", "Module_Name": "Food Additive & INS Functional Class", "Category": "Food Additives"},
    {"Index": 9, "Module_Code": "LM-M09", "Module_Name": "Nutritional Panel Basis & Formatting", "Category": "Nutritional Information"},
    {"Index": 10, "Module_Code": "LM-M10", "Module_Name": "Serving Size & %RDA Calculations", "Category": "Nutritional Information"},
    {"Index": 11, "Module_Code": "LM-M11", "Module_Name": "Added Sugars vs Total Sugars Verification", "Category": "Nutritional Information"},
    {"Index": 12, "Module_Code": "LM-M12", "Module_Name": "Energy & Caloric Calculation Accuracy", "Category": "Nutritional Information"},
    {"Index": 13, "Module_Code": "LM-M13", "Module_Name": "Trans-Fat & Saturated Fat Limits", "Category": "Nutritional Information"},
    {"Index": 14, "Module_Code": "LM-M14", "Module_Name": "Sodium & Salt Content Limits", "Category": "Nutritional Information"},
    {"Index": 15, "Module_Code": "LM-M15", "Module_Name": "Health & Nutrition Claims Verification", "Category": "Claims & Advertising"},
    {"Index": 16, "Module_Code": "LM-M16", "Module_Name": "Restricted & Prohibited Words Filter", "Category": "Claims & Advertising"},
    {"Index": 17, "Module_Code": "LM-M17", "Module_Name": "Artificial Sweetener Warnings", "Category": "Mandatory Warnings"},
    {"Index": 18, "Module_Code": "LM-M18", "Module_Name": "Caffeine & High Energy Warnings", "Category": "Mandatory Warnings"},
    {"Index": 19, "Module_Code": "LM-M19", "Module_Name": "Infant & Child Special Population Safety", "Category": "Patient & Infant Safety"},
    {"Index": 20, "Module_Code": "LM-M20", "Module_Name": "Manufacturing, Packaging & Expiry Dates", "Category": "Traceability & Shelf-Life"},
    {"Index": 21, "Module_Code": "LM-M21", "Module_Name": "Batch / Lot Identification", "Category": "Traceability & Shelf-Life"},
    {"Index": 22, "Module_Code": "LM-M22", "Module_Name": "Net Quantity & Unit Rules (Legal Metrology)", "Category": "Legal Metrology"},
    {"Index": 23, "Module_Code": "LM-M23", "Module_Name": "Manufacturer Details & Address Traceability", "Category": "Traceability & Legal"},
    {"Index": 24, "Module_Code": "LM-M24", "Module_Name": "Consumer Care Grievance Redressal", "Category": "Traceability & Legal"},
    {"Index": 25, "Module_Code": "LM-M25", "Module_Name": "Storage & Usage Instructions", "Category": "Instructions & Storage"},
    {"Index": 26, "Module_Code": "LM-M26", "Module_Name": "PDP & Overall Font Height Thresholds", "Category": "Typography & Geometry"},
    {"Index": 27, "Module_Code": "LM-M27", "Module_Name": "Environmental & Plastic Waste Management", "Category": "Environmental & PWM"},
    {"Index": 28, "Module_Code": "LM-M28", "Module_Name": "Barcode & GTIN-13 Modulo-10 Integrity", "Category": "Retail Identifiers"},
    {"Index": 29, "Module_Code": "LM-M29", "Module_Name": "Processing Aids & Carryover Additives", "Category": "Recipe & Additives"},
    {"Index": 30, "Module_Code": "LM-M30", "Module_Name": "Proprietary Food Standard Reconciliation", "Category": "Standard Reconciliation"}
]

# =====================================================================
# 2. 114 STANDARDIZED ATTRIBUTES
# =====================================================================
ATTRIBUTES_MASTER: List[Dict[str, Any]] = [
    {"Index": 1, "Attribute_ID": "ATTR-001", "Attribute_Name": "Product ID SKU", "Category_Group": "Product Metadata", "Module_Code": "LM-M01", "Datatype": "string", "JSON_Path": "product_metadata.product_id"},
    {"Index": 2, "Attribute_ID": "ATTR-002", "Attribute_Name": "Brand Name", "Category_Group": "Product Metadata", "Module_Code": "LM-M01", "Datatype": "string", "JSON_Path": "product_metadata.brand_name"},
    {"Index": 3, "Attribute_ID": "ATTR-003", "Attribute_Name": "Product Name", "Category_Group": "Product Metadata", "Module_Code": "LM-M01", "Datatype": "string", "JSON_Path": "product_metadata.product_name"},
    {"Index": 4, "Attribute_ID": "ATTR-004", "Attribute_Name": "Product Description", "Category_Group": "Product Metadata", "Module_Code": "LM-M01", "Datatype": "string", "JSON_Path": "product_metadata.product_description"},
    {"Index": 5, "Attribute_ID": "ATTR-005", "Attribute_Name": "FCS Category Code", "Category_Group": "Product Metadata", "Module_Code": "LM-M02", "Datatype": "string", "JSON_Path": "product_metadata.fcs_category_code"},
    {"Index": 6, "Attribute_ID": "ATTR-006", "Attribute_Name": "FCS Category Name", "Category_Group": "Product Metadata", "Module_Code": "LM-M02", "Datatype": "string", "JSON_Path": "product_metadata.fcs_category_name"},
    {"Index": 7, "Attribute_ID": "ATTR-007", "Attribute_Name": "Product Variant", "Category_Group": "Product Metadata", "Module_Code": "LM-M01", "Datatype": "string", "JSON_Path": "product_metadata.product_variant"},
    {"Index": 8, "Attribute_ID": "ATTR-008", "Attribute_Name": "FOP Statement", "Category_Group": "Product Metadata", "Module_Code": "LM-M01", "Datatype": "string", "JSON_Path": "product_metadata.fop_statement"},
    {"Index": 9, "Attribute_ID": "ATTR-009", "Attribute_Name": "Characterising Ingredient", "Category_Group": "Product Metadata", "Module_Code": "LM-M06", "Datatype": "string", "JSON_Path": "product_metadata.characterising_ingredient"},
    {"Index": 10, "Attribute_ID": "ATTR-010", "Attribute_Name": "Standard ID Citation", "Category_Group": "Product Metadata", "Module_Code": "LM-M30", "Datatype": "string", "JSON_Path": "product_metadata.standard_id"},
    {"Index": 11, "Attribute_ID": "ATTR-011", "Attribute_Name": "Is Proprietary Food", "Category_Group": "Product Metadata", "Module_Code": "LM-M30", "Datatype": "boolean", "JSON_Path": "product_metadata.is_proprietary_food"},
    {"Index": 12, "Attribute_ID": "ATTR-012", "Attribute_Name": "Is Imported", "Category_Group": "Product Metadata", "Module_Code": "LM-M23", "Datatype": "boolean", "JSON_Path": "product_metadata.is_imported"},
    {"Index": 13, "Attribute_ID": "ATTR-013", "Attribute_Name": "Country of Origin", "Category_Group": "Product Metadata", "Module_Code": "LM-M23", "Datatype": "string", "JSON_Path": "product_metadata.country_of_origin"},
    {"Index": 14, "Attribute_ID": "ATTR-014", "Attribute_Name": "Target Consumer Group", "Category_Group": "Product Metadata", "Module_Code": "LM-M19", "Datatype": "string", "JSON_Path": "product_metadata.target_consumer_group"},
    {"Index": 15, "Attribute_ID": "ATTR-015", "Attribute_Name": "Trade Name", "Category_Group": "Product Metadata", "Module_Code": "LM-M01", "Datatype": "string", "JSON_Path": "product_metadata.trade_name"},
    {"Index": 16, "Attribute_ID": "ATTR-016", "Attribute_Name": "PDP Area (cm²)", "Category_Group": "Geometry & Layout", "Module_Code": "LM-M26", "Datatype": "number", "JSON_Path": "geometry.pdp_area_sq_cm"},
    {"Index": 17, "Attribute_ID": "ATTR-017", "Attribute_Name": "Total Surface Area (cm²)", "Category_Group": "Geometry & Layout", "Module_Code": "LM-M26", "Datatype": "number", "JSON_Path": "geometry.total_surface_area_sq_cm"},
    {"Index": 18, "Attribute_ID": "ATTR-018", "Attribute_Name": "Is Small Pack (<100 cm²)", "Category_Group": "Geometry & Layout", "Module_Code": "LM-M26", "Datatype": "boolean", "JSON_Path": "geometry.is_small_pack"},
    {"Index": 19, "Attribute_ID": "ATTR-019", "Attribute_Name": "Packaging Material Type", "Category_Group": "Geometry & Layout", "Module_Code": "LM-M27", "Datatype": "string", "JSON_Path": "geometry.packaging_material_type"},
    {"Index": 20, "Attribute_ID": "ATTR-020", "Attribute_Name": "Package Shape", "Category_Group": "Geometry & Layout", "Module_Code": "LM-M26", "Datatype": "string", "JSON_Path": "geometry.shape"},
    {"Index": 21, "Attribute_ID": "ATTR-021", "Attribute_Name": "Small Pack Exemption Claimed", "Category_Group": "Geometry & Layout", "Module_Code": "LM-M26", "Datatype": "boolean", "JSON_Path": "geometry.small_pack_exemption_claimed"},
    {"Index": 22, "Attribute_ID": "ATTR-022", "Attribute_Name": "Plastic Thickness (microns)", "Category_Group": "Environmental & PWM", "Module_Code": "LM-M27", "Datatype": "number", "JSON_Path": "optional_environmental.plastic_thickness_microns"},
    {"Index": 23, "Attribute_ID": "ATTR-023", "Attribute_Name": "EPR Registration No", "Category_Group": "Environmental & PWM", "Module_Code": "LM-M27", "Datatype": "string", "JSON_Path": "optional_environmental.epr_registration_no"},
    {"Index": 24, "Attribute_ID": "ATTR-024", "Attribute_Name": "Has Tidyman Logo", "Category_Group": "Environmental & PWM", "Module_Code": "LM-M27", "Datatype": "boolean", "JSON_Path": "optional_environmental.has_tidyman_logo"},
    {"Index": 25, "Attribute_ID": "ATTR-025", "Attribute_Name": "Resin Code", "Category_Group": "Environmental & PWM", "Module_Code": "LM-M27", "Datatype": "number", "JSON_Path": "optional_environmental.resin_identification_code"},
    {"Index": 26, "Attribute_ID": "ATTR-026", "Attribute_Name": "Dietary Symbol Type", "Category_Group": "Dietary Marks", "Module_Code": "LM-M03", "Datatype": "string", "JSON_Path": "symbols.veg_non_veg.type"},
    {"Index": 27, "Attribute_ID": "ATTR-027", "Attribute_Name": "Dietary Symbol Shape", "Category_Group": "Dietary Marks", "Module_Code": "LM-M03", "Datatype": "string", "JSON_Path": "symbols.veg_non_veg.shape"},
    {"Index": 28, "Attribute_ID": "ATTR-028", "Attribute_Name": "Dietary Symbol Color", "Category_Group": "Dietary Marks", "Module_Code": "LM-M03", "Datatype": "string", "JSON_Path": "symbols.veg_non_veg.color"},
    {"Index": 29, "Attribute_ID": "ATTR-029", "Attribute_Name": "Dietary Symbol Size (mm)", "Category_Group": "Dietary Marks", "Module_Code": "LM-M03", "Datatype": "number", "JSON_Path": "symbols.veg_non_veg.size_mm"},
    {"Index": 30, "Attribute_ID": "ATTR-030", "Attribute_Name": "Dietary Symbol PDP Presence", "Category_Group": "Dietary Marks", "Module_Code": "LM-M03", "Datatype": "boolean", "JSON_Path": "symbols.veg_non_veg.is_on_pdp"},
    {"Index": 31, "Attribute_ID": "ATTR-031", "Attribute_Name": "FSSAI License Number", "Category_Group": "Licensing & Logos", "Module_Code": "LM-M04", "Datatype": "string", "JSON_Path": "fssai_and_logos.fssai_license_number"},
    {"Index": 32, "Attribute_ID": "ATTR-032", "Attribute_Name": "FSSAI Logo on PDP", "Category_Group": "Licensing & Logos", "Module_Code": "LM-M04", "Datatype": "boolean", "JSON_Path": "fssai_and_logos.is_logo_on_pdp"},
    {"Index": 33, "Attribute_ID": "ATTR-033", "Attribute_Name": "Category Statutory Logos", "Category_Group": "Licensing & Logos", "Module_Code": "LM-M04", "Datatype": "array", "JSON_Path": "fssai_and_logos.category_logos"},
    {"Index": 34, "Attribute_ID": "ATTR-034", "Attribute_Name": "Jaivik Bharat Organic Logo", "Category_Group": "Licensing & Logos", "Module_Code": "LM-M04", "Datatype": "boolean", "JSON_Path": "fssai_and_logos.is_organic"},
    {"Index": 35, "Attribute_ID": "ATTR-035", "Attribute_Name": "Vegan Logo", "Category_Group": "Licensing & Logos", "Module_Code": "LM-M04", "Datatype": "boolean", "JSON_Path": "fssai_and_logos.is_vegan"},
    {"Index": 36, "Attribute_ID": "ATTR-036", "Attribute_Name": "Recipe Batch Size (kg)", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "number", "JSON_Path": "recipe_formulation.batch_size_kg"},
    {"Index": 37, "Attribute_ID": "ATTR-037", "Attribute_Name": "Recipe Weight Basis", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "string", "JSON_Path": "recipe_formulation.basis"},
    {"Index": 38, "Attribute_ID": "ATTR-038", "Attribute_Name": "Recipe Raw Component ID", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "string", "JSON_Path": "recipe_formulation.raw_components[].component_id"},
    {"Index": 39, "Attribute_ID": "ATTR-039", "Attribute_Name": "Recipe Raw Component Name", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "string", "JSON_Path": "recipe_formulation.raw_components[].name"},
    {"Index": 40, "Attribute_ID": "ATTR-040", "Attribute_Name": "Recipe Component Category", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "string", "JSON_Path": "recipe_formulation.raw_components[].category"},
    {"Index": 41, "Attribute_ID": "ATTR-041", "Attribute_Name": "Recipe Raw Weight (kg)", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "number", "JSON_Path": "recipe_formulation.raw_components[].weight_kg"},
    {"Index": 42, "Attribute_ID": "ATTR-042", "Attribute_Name": "Recipe Raw Weight (%)", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "number", "JSON_Path": "recipe_formulation.raw_components[].weight_pct"},
    {"Index": 43, "Attribute_ID": "ATTR-043", "Attribute_Name": "Is Compound Ingredient", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "boolean", "JSON_Path": "recipe_formulation.raw_components[].is_compound"},
    {"Index": 44, "Attribute_ID": "ATTR-044", "Attribute_Name": "Sub-Ingredient Name", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "string", "JSON_Path": "recipe_formulation.raw_components[].sub_ingredients[].name"},
    {"Index": 45, "Attribute_ID": "ATTR-045", "Attribute_Name": "Sub-Ingredient INS Number", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "string", "JSON_Path": "recipe_formulation.raw_components[].sub_ingredients[].ins_number"},
    {"Index": 46, "Attribute_ID": "ATTR-046", "Attribute_Name": "Sub-Ingredient Functional Class", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "string", "JSON_Path": "recipe_formulation.raw_components[].sub_ingredients[].functional_class"},
    {"Index": 47, "Attribute_ID": "ATTR-047", "Attribute_Name": "Sub-Ingredient Concentration (ppm)", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "number", "JSON_Path": "recipe_formulation.raw_components[].sub_ingredients[].ppm_in_batch"},
    {"Index": 48, "Attribute_ID": "ATTR-048", "Attribute_Name": "Recipe Raw Component Allergens", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "array", "JSON_Path": "recipe_formulation.raw_components[].allergens"},
    {"Index": 49, "Attribute_ID": "ATTR-049", "Attribute_Name": "Added Water Weight (kg)", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "number", "JSON_Path": "recipe_formulation.added_water_kg"},
    {"Index": 50, "Attribute_ID": "ATTR-050", "Attribute_Name": "Water Loss/Retention %", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "number", "JSON_Path": "recipe_formulation.water_retention_loss_pct"},
    {"Index": 51, "Attribute_ID": "ATTR-051", "Attribute_Name": "Processing Aid Component Name", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M29", "Datatype": "string", "JSON_Path": "recipe_formulation.processing_aids[].name"},
    {"Index": 52, "Attribute_ID": "ATTR-052", "Attribute_Name": "Processing Aid Functional Class", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M29", "Datatype": "string", "JSON_Path": "recipe_formulation.processing_aids[].functional_class"},
    {"Index": 53, "Attribute_ID": "ATTR-053", "Attribute_Name": "Processing Aid Residual (ppm)", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M29", "Datatype": "number", "JSON_Path": "recipe_formulation.processing_aids[].residual_ppm"},
    {"Index": 54, "Attribute_ID": "ATTR-054", "Attribute_Name": "Formulation Reconciled Status", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "boolean", "JSON_Path": "recipe_formulation.reconciled"},
    {"Index": 55, "Attribute_ID": "ATTR-055", "Attribute_Name": "Yield Multiplier Factor", "Category_Group": "Recipe Formulation", "Module_Code": "LM-M27", "Datatype": "number", "JSON_Path": "recipe_formulation.yield_factor"},
    {"Index": 56, "Attribute_ID": "ATTR-056", "Attribute_Name": "Ingredients Panel Header", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "string", "JSON_Path": "ingredients_panel.header_text"},
    {"Index": 57, "Attribute_ID": "ATTR-057", "Attribute_Name": "Ingredient Item Name", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "string", "JSON_Path": "ingredients_panel.ingredient_list[].name"},
    {"Index": 58, "Attribute_ID": "ATTR-058", "Attribute_Name": "Ingredient Incoming Weight %", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "number", "JSON_Path": "ingredients_panel.ingredient_list[].incoming_weight_pct"},
    {"Index": 59, "Attribute_ID": "ATTR-059", "Attribute_Name": "Declared QUID %", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M06", "Datatype": "number", "JSON_Path": "ingredients_panel.ingredient_list[].quid_declared_pct"},
    {"Index": 60, "Attribute_ID": "ATTR-060", "Attribute_Name": "Additive INS Number", "Category_Group": "Food Additives", "Module_Code": "LM-M08", "Datatype": "string", "JSON_Path": "ingredients_panel.ingredient_list[].ins_number"},
    {"Index": 61, "Attribute_ID": "ATTR-061", "Attribute_Name": "Additive Functional Class", "Category_Group": "Food Additives", "Module_Code": "LM-M08", "Datatype": "string", "JSON_Path": "ingredients_panel.ingredient_list[].functional_class"},
    {"Index": 62, "Attribute_ID": "ATTR-062", "Attribute_Name": "Declared Added Water %", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "number", "JSON_Path": "ingredients_panel.added_water_pct"},
    {"Index": 63, "Attribute_ID": "ATTR-063", "Attribute_Name": "Flavouring Declaration Type", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "string", "JSON_Path": "ingredients_panel.flavouring_declaration"},
    {"Index": 64, "Attribute_ID": "ATTR-064", "Attribute_Name": "Descending Order Order Flag", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "boolean", "JSON_Path": "ingredients_panel.descending_order_valid"},
    {"Index": 65, "Attribute_ID": "ATTR-065", "Attribute_Name": "Sub-Ingredients Array String", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "array", "JSON_Path": "ingredients_panel.ingredient_list[].sub_ingredients"},
    {"Index": 66, "Attribute_ID": "ATTR-066", "Attribute_Name": "Reconstituted Ingredient Flag", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "boolean", "JSON_Path": "ingredients_panel.ingredient_list[].is_reconstituted"},
    {"Index": 67, "Attribute_ID": "ATTR-067", "Attribute_Name": "Carryover Additive Exclusion Flag", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M29", "Datatype": "boolean", "JSON_Path": "ingredients_panel.ingredient_list[].is_carryover_exempt"},
    {"Index": 68, "Attribute_ID": "ATTR-068", "Attribute_Name": "Oil Plant Origin Specified", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "string", "JSON_Path": "ingredients_panel.ingredient_list[].botanical_source"},
    {"Index": 69, "Attribute_ID": "ATTR-069", "Attribute_Name": "Starch Type Specified", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "string", "JSON_Path": "ingredients_panel.ingredient_list[].starch_type"},
    {"Index": 70, "Attribute_ID": "ATTR-070", "Attribute_Name": "Gelatin Animal Source Specified", "Category_Group": "Ingredients Panel", "Module_Code": "LM-M05", "Datatype": "string", "JSON_Path": "ingredients_panel.ingredient_list[].animal_source"},
    {"Index": 71, "Attribute_ID": "ATTR-071", "Attribute_Name": "Contains Allergens Array", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "array", "JSON_Path": "allergens.contains"},
    {"Index": 72, "Attribute_ID": "ATTR-072", "Attribute_Name": "Is Allergen Bolding Applied", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "boolean", "JSON_Path": "allergens.is_bolded"},
    {"Index": 73, "Attribute_ID": "ATTR-073", "Attribute_Name": "May Contain Cross-Contact Text", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "string", "JSON_Path": "allergens.may_contain_statement"},
    {"Index": 74, "Attribute_ID": "ATTR-074", "Attribute_Name": "Gluten Free Claim (ppm)", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "number", "JSON_Path": "allergens.gluten_ppm"},
    {"Index": 75, "Attribute_ID": "ATTR-075", "Attribute_Name": "Lactose Free Claim", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "boolean", "JSON_Path": "allergens.is_lactose_free"},
    {"Index": 76, "Attribute_ID": "ATTR-076", "Attribute_Name": "Sulfite Threshold (>10 mg/kg)", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "number", "JSON_Path": "allergens.sulfite_ppm"},
    {"Index": 77, "Attribute_ID": "ATTR-077", "Attribute_Name": "Tree Nut Specific Variety", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "array", "JSON_Path": "allergens.tree_nut_varieties"},
    {"Index": 78, "Attribute_ID": "ATTR-078", "Attribute_Name": "Cereal Gluten Origin", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "string", "JSON_Path": "allergens.gluten_cereal_type"},
    {"Index": 79, "Attribute_ID": "ATTR-079", "Attribute_Name": "Separate Allergen Box Present", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "boolean", "JSON_Path": "allergens.separate_box_present"},
    {"Index": 80, "Attribute_ID": "ATTR-080", "Attribute_Name": "Cross Contact Risk Audit Result", "Category_Group": "Allergen Declaration", "Module_Code": "LM-M07", "Datatype": "boolean", "JSON_Path": "allergens.risk_audit_passed"},
    {"Index": 81, "Attribute_ID": "ATTR-081", "Attribute_Name": "NIP Heading Text", "Category_Group": "Nutritional Information", "Module_Code": "LM-M09", "Datatype": "string", "JSON_Path": "nutritional_information.heading"},
    {"Index": 82, "Attribute_ID": "ATTR-082", "Attribute_Name": "Nutrition Basis Unit", "Category_Group": "Nutritional Information", "Module_Code": "LM-M09", "Datatype": "string", "JSON_Path": "nutritional_information.nutrition_basis"},
    {"Index": 83, "Attribute_ID": "ATTR-083", "Attribute_Name": "Serving Size", "Category_Group": "Nutritional Information", "Module_Code": "LM-M10", "Datatype": "string", "JSON_Path": "nutritional_information.serving_size"},
    {"Index": 84, "Attribute_ID": "ATTR-084", "Attribute_Name": "Servings Per Pack", "Category_Group": "Nutritional Information", "Module_Code": "LM-M10", "Datatype": "number", "JSON_Path": "nutritional_information.servings_per_pack"},
    {"Index": 85, "Attribute_ID": "ATTR-085", "Attribute_Name": "Declared Energy (kcal)", "Category_Group": "Nutritional Information", "Module_Code": "LM-M12", "Datatype": "number", "JSON_Path": "nutritional_information.per_100g_or_100ml.energy_kcal"},
    {"Index": 86, "Attribute_ID": "ATTR-086", "Attribute_Name": "Declared Protein (g)", "Category_Group": "Nutritional Information", "Module_Code": "LM-M09", "Datatype": "number", "JSON_Path": "nutritional_information.per_100g_or_100ml.protein_g"},
    {"Index": 87, "Attribute_ID": "ATTR-087", "Attribute_Name": "Declared Carbohydrates (g)", "Category_Group": "Nutritional Information", "Module_Code": "LM-M09", "Datatype": "number", "JSON_Path": "nutritional_information.per_100g_or_100ml.carbohydrates_g"},
    {"Index": 88, "Attribute_ID": "ATTR-088", "Attribute_Name": "Declared Total Sugars (g)", "Category_Group": "Nutritional Information", "Module_Code": "LM-M11", "Datatype": "number", "JSON_Path": "nutritional_information.per_100g_or_100ml.total_sugars_g"},
    {"Index": 89, "Attribute_ID": "ATTR-089", "Attribute_Name": "Declared Added Sugars (g)", "Category_Group": "Nutritional Information", "Module_Code": "LM-M11", "Datatype": "number", "JSON_Path": "nutritional_information.per_100g_or_100ml.added_sugars_g"},
    {"Index": 90, "Attribute_ID": "ATTR-090", "Attribute_Name": "Declared Total Fat (g)", "Category_Group": "Nutritional Information", "Module_Code": "LM-M09", "Datatype": "number", "JSON_Path": "nutritional_information.per_100g_or_100ml.total_fat_g"},
    {"Index": 91, "Attribute_ID": "ATTR-091", "Attribute_Name": "Declared Saturated Fat (g)", "Category_Group": "Nutritional Information", "Module_Code": "LM-M13", "Datatype": "number", "JSON_Path": "nutritional_information.per_100g_or_100ml.saturated_fat_g"},
    {"Index": 92, "Attribute_ID": "ATTR-092", "Attribute_Name": "Declared Trans Fat (g)", "Category_Group": "Nutritional Information", "Module_Code": "LM-M13", "Datatype": "number", "JSON_Path": "nutritional_information.per_100g_or_100ml.trans_fat_g"},
    {"Index": 93, "Attribute_ID": "ATTR-093", "Attribute_Name": "Declared Sodium (mg)", "Category_Group": "Nutritional Information", "Module_Code": "LM-M14", "Datatype": "number", "JSON_Path": "nutritional_information.per_100g_or_100ml.sodium_mg"},
    {"Index": 94, "Attribute_ID": "ATTR-094", "Attribute_Name": "Per Serving RDA Energy %", "Category_Group": "Nutritional Information", "Module_Code": "LM-M10", "Datatype": "number", "JSON_Path": "nutritional_information.per_serving_rda_pct.energy_pct"},
    {"Index": 95, "Attribute_ID": "ATTR-095", "Attribute_Name": "Per Serving RDA Added Sugars %", "Category_Group": "Nutritional Information", "Module_Code": "LM-M10", "Datatype": "number", "JSON_Path": "nutritional_information.per_serving_rda_pct.added_sugars_pct"},
    {"Index": 96, "Attribute_ID": "ATTR-096", "Attribute_Name": "Net Quantity", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M22", "Datatype": "string", "JSON_Path": "traceability_and_legal.net_quantity"},
    {"Index": 97, "Attribute_ID": "ATTR-097", "Attribute_Name": "Net Quantity Unit", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M22", "Datatype": "string", "JSON_Path": "traceability_and_legal.net_quantity_unit"},
    {"Index": 98, "Attribute_ID": "ATTR-098", "Attribute_Name": "MRP (INR)", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M22", "Datatype": "number", "JSON_Path": "traceability_and_legal.mrp_inr"},
    {"Index": 99, "Attribute_ID": "ATTR-099", "Attribute_Name": "Unit Sale Price", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M22", "Datatype": "string", "JSON_Path": "traceability_and_legal.unit_sale_price"},
    {"Index": 100, "Attribute_ID": "ATTR-100", "Attribute_Name": "Batch / Lot Number", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M21", "Datatype": "string", "JSON_Path": "traceability_and_legal.batch_number"},
    {"Index": 101, "Attribute_ID": "ATTR-101", "Attribute_Name": "Date of Manufacture", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M20", "Datatype": "string", "JSON_Path": "traceability_and_legal.date_of_manufacture"},
    {"Index": 102, "Attribute_ID": "ATTR-102", "Attribute_Name": "Date of Packaging", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M20", "Datatype": "string", "JSON_Path": "traceability_and_legal.date_of_packaging"},
    {"Index": 103, "Attribute_ID": "ATTR-103", "Attribute_Name": "Best Before Statement", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M20", "Datatype": "string", "JSON_Path": "traceability_and_legal.best_before"},
    {"Index": 104, "Attribute_ID": "ATTR-104", "Attribute_Name": "Expiry Date", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M20", "Datatype": "string", "JSON_Path": "traceability_and_legal.expiry_date"},
    {"Index": 105, "Attribute_ID": "ATTR-105", "Attribute_Name": "Manufacturer Name & Address", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M23", "Datatype": "string", "JSON_Path": "traceability_and_legal.manufacturer_details.address"},
    {"Index": 106, "Attribute_ID": "ATTR-106", "Attribute_Name": "Consumer Care Phone/Email", "Category_Group": "Traceability & Legal", "Module_Code": "LM-M24", "Datatype": "string", "JSON_Path": "traceability_and_legal.consumer_care.email"},
    {"Index": 107, "Attribute_ID": "ATTR-107", "Attribute_Name": "Storage Instructions", "Category_Group": "Instructions & Usage", "Module_Code": "LM-M25", "Datatype": "string", "JSON_Path": "instructions.storage_instructions"},
    {"Index": 108, "Attribute_ID": "ATTR-108", "Attribute_Name": "Directions for Use", "Category_Group": "Instructions & Usage", "Module_Code": "LM-M25", "Datatype": "string", "JSON_Path": "instructions.directions_for_use"},
    {"Index": 109, "Attribute_ID": "ATTR-109", "Attribute_Name": "Product Claims Array", "Category_Group": "Claims & Advertising", "Module_Code": "LM-M15", "Datatype": "array", "JSON_Path": "claims_and_text.claims"},
    {"Index": 110, "Attribute_ID": "ATTR-110", "Attribute_Name": "Restricted Words Detected", "Category_Group": "Claims & Advertising", "Module_Code": "LM-M16", "Datatype": "array", "JSON_Path": "claims_and_text.restricted_words_detected"},
    {"Index": 111, "Attribute_ID": "ATTR-111", "Attribute_Name": "Trademark Disclaimer Present", "Category_Group": "Claims & Advertising", "Module_Code": "LM-M16", "Datatype": "boolean", "JSON_Path": "claims_and_text.trademark_disclaimer_present"},
    {"Index": 112, "Attribute_ID": "ATTR-112", "Attribute_Name": "Artificial Sweetener Warning", "Category_Group": "Mandatory Warnings", "Module_Code": "LM-M17", "Datatype": "boolean", "JSON_Path": "conditional_warnings.contains_artificial_sweeteners"},
    {"Index": 113, "Attribute_ID": "ATTR-113", "Attribute_Name": "Net Quantity Font Height (mm)", "Category_Group": "Typography & Layout", "Module_Code": "LM-M26", "Datatype": "number", "JSON_Path": "formatting.net_quantity_font_height_mm"},
    {"Index": 114, "Attribute_ID": "ATTR-114", "Attribute_Name": "General Font Height (mm)", "Category_Group": "Typography & Layout", "Module_Code": "LM-M26", "Datatype": "number", "JSON_Path": "formatting.general_font_height_mm"}
]

# =========================================================================
# 3. 59 FCS CATEGORIES
# =========================================================================
FCS_CATEGORIES: List[Dict[str, Any]] = [
    {"Index": 1, "FCS_Code": "01.0", "Category_Name": "Dairy Products and Analogues", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 2, "FCS_Code": "01.1", "Category_Name": "Fluid Milk and Liquid Milk Products", "Hierarchy_Level": 2, "Parent_Category_Code": "01.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 3, "FCS_Code": "01.1.2", "Category_Name": "Dairy-Based Drinks & Flavoured Milk", "Hierarchy_Level": 3, "Parent_Category_Code": "01.1", "Infant_Excluded_Flag": "NO"},
    {"Index": 4, "FCS_Code": "01.2", "Category_Name": "Fermented and Renneted Milk Products", "Hierarchy_Level": 2, "Parent_Category_Code": "01.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 5, "FCS_Code": "01.3", "Category_Name": "Condensed Milk and Analogues", "Hierarchy_Level": 2, "Parent_Category_Code": "01.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 6, "FCS_Code": "01.4", "Category_Name": "Cream and Analogues", "Hierarchy_Level": 2, "Parent_Category_Code": "01.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 7, "FCS_Code": "01.5", "Category_Name": "Milk Powder and Cream Powder", "Hierarchy_Level": 2, "Parent_Category_Code": "01.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 8, "FCS_Code": "01.6", "Category_Name": "Cheese and Cheese Analogues", "Hierarchy_Level": 2, "Parent_Category_Code": "01.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 9, "FCS_Code": "01.7", "Category_Name": "Dairy-Based Desserts", "Hierarchy_Level": 2, "Parent_Category_Code": "01.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 10, "FCS_Code": "01.8", "Category_Name": "Whey and Whey Products", "Hierarchy_Level": 2, "Parent_Category_Code": "01.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 11, "FCS_Code": "02.0", "Category_Name": "Fats and Oils, and Fat Emulsions", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 12, "FCS_Code": "02.1", "Category_Name": "Fats and Oils (Anhydrous / Pure)", "Hierarchy_Level": 2, "Parent_Category_Code": "02.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 13, "FCS_Code": "02.2", "Category_Name": "Fat Emulsions (Water-in-Oil)", "Hierarchy_Level": 2, "Parent_Category_Code": "02.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 14, "FCS_Code": "02.3", "Category_Name": "Fat Emulsions (Oil-in-Water)", "Hierarchy_Level": 2, "Parent_Category_Code": "02.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 15, "FCS_Code": "03.0", "Category_Name": "Edible Ices, Sherbets and Sorbets", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 16, "FCS_Code": "04.0", "Category_Name": "Fruits, Vegetables, Seaweeds, Nuts & Seeds", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 17, "FCS_Code": "04.1", "Category_Name": "Fruit Products", "Hierarchy_Level": 2, "Parent_Category_Code": "04.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 18, "FCS_Code": "04.2", "Category_Name": "Vegetable, Nut & Seed Products", "Hierarchy_Level": 2, "Parent_Category_Code": "04.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 19, "FCS_Code": "05.0", "Category_Name": "Confectionery and Cocoa Products", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 20, "FCS_Code": "05.1", "Category_Name": "Cocoa and Chocolate Products", "Hierarchy_Level": 2, "Parent_Category_Code": "05.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 21, "FCS_Code": "05.2", "Category_Name": "Confectionery (Non-Cocoa)", "Hierarchy_Level": 2, "Parent_Category_Code": "05.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 22, "FCS_Code": "05.3", "Category_Name": "Chewing Gum and Bubble Gum", "Hierarchy_Level": 2, "Parent_Category_Code": "05.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 23, "FCS_Code": "06.0", "Category_Name": "Cereals and Cereal Products", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 24, "FCS_Code": "06.1", "Category_Name": "Whole and Broken Grains", "Hierarchy_Level": 2, "Parent_Category_Code": "06.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 25, "FCS_Code": "06.2", "Category_Name": "Flours and Meal Products", "Hierarchy_Level": 2, "Parent_Category_Code": "06.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 26, "FCS_Code": "06.3", "Category_Name": "Breakfast Cereals", "Hierarchy_Level": 2, "Parent_Category_Code": "06.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 27, "FCS_Code": "06.4", "Category_Name": "Pastas, Noodles and Batters", "Hierarchy_Level": 2, "Parent_Category_Code": "06.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 28, "FCS_Code": "07.0", "Category_Name": "Bakery Products", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 29, "FCS_Code": "07.1", "Category_Name": "Breads and Leavened Products", "Hierarchy_Level": 2, "Parent_Category_Code": "07.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 30, "FCS_Code": "07.2", "Category_Name": "Biscuits, Cookies and Crackers", "Hierarchy_Level": 2, "Parent_Category_Code": "07.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 31, "FCS_Code": "07.3", "Category_Name": "Cakes, Pastries and Pies", "Hierarchy_Level": 2, "Parent_Category_Code": "07.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 32, "FCS_Code": "08.0", "Category_Name": "Meat and Meat Products", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 33, "FCS_Code": "09.0", "Category_Name": "Fish and Fish Products", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 34, "FCS_Code": "10.0", "Category_Name": "Eggs and Egg Products", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 35, "FCS_Code": "11.0", "Category_Name": "Sweeteners, Including Honey", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 36, "FCS_Code": "11.1", "Category_Name": "Refined and Raw Sugars", "Hierarchy_Level": 2, "Parent_Category_Code": "11.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 37, "FCS_Code": "11.2", "Category_Name": "Jaggery and Traditional Sweeteners", "Hierarchy_Level": 2, "Parent_Category_Code": "11.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 38, "FCS_Code": "11.3", "Category_Name": "Natural Honey", "Hierarchy_Level": 2, "Parent_Category_Code": "11.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 39, "FCS_Code": "12.0", "Category_Name": "Salts, Spices, Soups, Sauces & Protein Products", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 40, "FCS_Code": "12.1", "Category_Name": "Salt and Salt Substitutes", "Hierarchy_Level": 2, "Parent_Category_Code": "12.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 41, "FCS_Code": "12.2", "Category_Name": "Spices, Herbs and Condiments", "Hierarchy_Level": 2, "Parent_Category_Code": "12.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 42, "FCS_Code": "12.3", "Category_Name": "Soups, Broths and Bouillons", "Hierarchy_Level": 2, "Parent_Category_Code": "12.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 43, "FCS_Code": "12.4", "Category_Name": "Sauces, Dips and Gravies", "Hierarchy_Level": 2, "Parent_Category_Code": "12.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 44, "FCS_Code": "13.0", "Category_Name": "Foodstuffs for Particular Nutritional Uses", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 45, "FCS_Code": "13.1", "Category_Name": "Infant Formulas (<24 Months)", "Hierarchy_Level": 2, "Parent_Category_Code": "13.0", "Infant_Excluded_Flag": "YES"},
    {"Index": 46, "FCS_Code": "13.2", "Category_Name": "Dietetic Foods for Special Medical Purpose (FSDU)", "Hierarchy_Level": 2, "Parent_Category_Code": "13.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 47, "FCS_Code": "13.6", "Category_Name": "Health Supplements and Nutraceuticals", "Hierarchy_Level": 2, "Parent_Category_Code": "13.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 48, "FCS_Code": "13.7", "Category_Name": "Ayush Aahar Products", "Hierarchy_Level": 2, "Parent_Category_Code": "13.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 49, "FCS_Code": "14.0", "Category_Name": "Beverages (Non-Dairy)", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 50, "FCS_Code": "14.1.1", "Category_Name": "Packaged Drinking Water & Mineral Water", "Hierarchy_Level": 3, "Parent_Category_Code": "14.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 51, "FCS_Code": "14.1.2", "Category_Name": "Fruit Juices and Nectars", "Hierarchy_Level": 3, "Parent_Category_Code": "14.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 52, "FCS_Code": "14.1.4", "Category_Name": "Carbonated Water & Flavoured Drinks", "Hierarchy_Level": 3, "Parent_Category_Code": "14.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 53, "FCS_Code": "14.1.4.1", "Category_Name": "Caffeinated Beverages / Energy Drinks", "Hierarchy_Level": 4, "Parent_Category_Code": "14.1.4", "Infant_Excluded_Flag": "NO"},
    {"Index": 54, "FCS_Code": "14.1.5", "Category_Name": "Coffee, Tea and Herbal Infusions", "Hierarchy_Level": 3, "Parent_Category_Code": "14.0", "Infant_Excluded_Flag": "NO"},
    {"Index": 55, "FCS_Code": "14.2.1", "Category_Name": "Beer and Low Alcoholic Beverages", "Hierarchy_Level": 3, "Parent_Category_Code": "14.2", "Infant_Excluded_Flag": "YES"},
    {"Index": 56, "FCS_Code": "14.2.2", "Category_Name": "Distilled Spirits and Liqueurs", "Hierarchy_Level": 3, "Parent_Category_Code": "14.2", "Infant_Excluded_Flag": "YES"},
    {"Index": 57, "FCS_Code": "15.0", "Category_Name": "Ready-to-Eat Savoury Snacks", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 58, "FCS_Code": "16.0", "Category_Name": "Prepared Foods / Ready-to-Eat Meals", "Hierarchy_Level": 1, "Parent_Category_Code": "ROOT", "Infant_Excluded_Flag": "NO"},
    {"Index": 59, "FCS_Code": "16.1", "Category_Name": "Proprietary Foods & Innovative Formulations", "Hierarchy_Level": 2, "Parent_Category_Code": "16.0", "Infant_Excluded_Flag": "NO"}
]

# =====================================================================
# 4. 32 ADDITIVE MAXIMUM PERMITTED LEVELS (MPL)
# =====================================================================
ADDITIVE_MPL_MASTER: List[Dict[str, Any]] = [
    {"Index": 1, "INS_Number": "INS 100(i)", "Additive_Name": "Curcumin", "Functional_Class": "Colour", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 06.4, 07.2, 14.1.4", "Max_Permitted_Limit_PPM": 100.0, "Basis": "Finished Product"},
    {"Index": 2, "INS_Number": "INS 101(i)", "Additive_Name": "Riboflavin (Synthetic)", "Functional_Class": "Colour", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 07.2, 14.1.4", "Max_Permitted_Limit_PPM": 50.0, "Basis": "Finished Product"},
    {"Index": 3, "INS_Number": "INS 102", "Additive_Name": "Tartrazine", "Functional_Class": "Colour", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 07.2, 14.1.4, 15.0", "Max_Permitted_Limit_PPM": 100.0, "Basis": "Finished Product"},
    {"Index": 4, "INS_Number": "INS 110", "Additive_Name": "Sunset Yellow FCF", "Functional_Class": "Colour", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 07.2, 14.1.4, 15.0", "Max_Permitted_Limit_PPM": 100.0, "Basis": "Finished Product"},
    {"Index": 5, "INS_Number": "INS 122", "Additive_Name": "Carmoisine / Azorubine", "Functional_Class": "Colour", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 07.2, 14.1.4", "Max_Permitted_Limit_PPM": 100.0, "Basis": "Finished Product"},
    {"Index": 6, "INS_Number": "INS 127", "Additive_Name": "Erythrosine", "Functional_Class": "Colour", "Permitted_FCS_Codes": "05.1, 05.2, 14.1.4", "Max_Permitted_Limit_PPM": 100.0, "Basis": "Finished Product"},
    {"Index": 7, "INS_Number": "INS 133", "Additive_Name": "Brilliant Blue FCF", "Functional_Class": "Colour", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 07.2, 14.1.4", "Max_Permitted_Limit_PPM": 100.0, "Basis": "Finished Product"},
    {"Index": 8, "INS_Number": "INS 150a", "Additive_Name": "Plain Caramel", "Functional_Class": "Colour", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 9, "INS_Number": "INS 150d", "Additive_Name": "Caramel IV (Sulfite Ammonia Caramel)", "Functional_Class": "Colour", "Permitted_FCS_Codes": "05.0, 07.0, 14.1.4.1, 14.2", "Max_Permitted_Limit_PPM": 20000.0, "Basis": "Finished Product"},
    {"Index": 10, "INS_Number": "INS 200", "Additive_Name": "Sorbic Acid", "Functional_Class": "Preservative", "Permitted_FCS_Codes": "01.6, 04.2, 05.2, 07.2, 14.1.4", "Max_Permitted_Limit_PPM": 1000.0, "Basis": "Finished Product"},
    {"Index": 11, "INS_Number": "INS 202", "Additive_Name": "Potassium Sorbate", "Functional_Class": "Preservative", "Permitted_FCS_Codes": "01.6, 04.2, 05.2, 07.2, 14.1.4", "Max_Permitted_Limit_PPM": 1000.0, "Basis": "Finished Product"},
    {"Index": 12, "INS_Number": "INS 211", "Additive_Name": "Sodium Benzoate", "Functional_Class": "Preservative", "Permitted_FCS_Codes": "04.1.2, 04.2.2, 14.1.4, 14.1.4.1", "Max_Permitted_Limit_PPM": 120.0, "Basis": "Finished Product"},
    {"Index": 13, "INS_Number": "INS 220", "Additive_Name": "Sulfur Dioxide", "Functional_Class": "Preservative / Antioxidant", "Permitted_FCS_Codes": "04.1.2, 11.1, 14.2", "Max_Permitted_Limit_PPM": 70.0, "Basis": "Residual SO2"},
    {"Index": 14, "INS_Number": "INS 300", "Additive_Name": "Ascorbic Acid (L-)", "Functional_Class": "Antioxidant", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 15, "INS_Number": "INS 307", "Additive_Name": "Tocopherols (Mixed)", "Functional_Class": "Antioxidant", "Permitted_FCS_Codes": "01.0, 02.0, 05.0, 07.0, 15.0", "Max_Permitted_Limit_PPM": 500.0, "Basis": "Fat/Oil Basis"},
    {"Index": 16, "INS_Number": "INS 319", "Additive_Name": "TBHQ (Tertiary Butylhydroquinone)", "Functional_Class": "Antioxidant", "Permitted_FCS_Codes": "02.1, 02.2, 15.0", "Max_Permitted_Limit_PPM": 200.0, "Basis": "Fat Basis"},
    {"Index": 17, "INS_Number": "INS 322", "Additive_Name": "Lecithins (Soy/Egg/Sunflower)", "Functional_Class": "Emulsifier", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 18, "INS_Number": "INS 330", "Additive_Name": "Citric Acid", "Functional_Class": "Acidity Regulator", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 19, "INS_Number": "INS 331(iii)", "Additive_Name": "Trisodium Citrate", "Functional_Class": "Acidity Regulator / Emulsifying Salt", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 20, "INS_Number": "INS 339(ii)", "Additive_Name": "Disodium Hydrogen Phosphate", "Functional_Class": "Acidity Regulator / Stabilizer", "Permitted_FCS_Codes": "01.1.2, 01.3, 01.5", "Max_Permitted_Limit_PPM": 2000.0, "Basis": "Total Phosphorus"},
    {"Index": 21, "INS_Number": "INS 407", "Additive_Name": "Carrageenan", "Functional_Class": "Stabilizer / Thickener", "Permitted_FCS_Codes": "01.1.2, 01.7, 03.0, 08.0", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 22, "INS_Number": "INS 412", "Additive_Name": "Guar Gum", "Functional_Class": "Thickener / Stabilizer", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 23, "INS_Number": "INS 414", "Additive_Name": "Gum Arabic (Acacia Gum)", "Functional_Class": "Stabilizer / Emulsifier", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 24, "INS_Number": "INS 415", "Additive_Name": "Xanthan Gum", "Functional_Class": "Thickener / Stabilizer", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 25, "INS_Number": "INS 440", "Additive_Name": "Pectins", "Functional_Class": "Gelling Agent / Thickener", "Permitted_FCS_Codes": "01.7, 04.1.2, 05.2, 14.1.4", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 26, "INS_Number": "INS 471", "Additive_Name": "Mono- and Di-glycerides of Fatty Acids", "Functional_Class": "Emulsifier", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 27, "INS_Number": "INS 500(ii)", "Additive_Name": "Sodium Hydrogen Carbonate (Baking Soda)", "Functional_Class": "Raising Agent / Acidity Regulator", "Permitted_FCS_Codes": "ALL", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP"},
    {"Index": 28, "INS_Number": "INS 621", "Additive_Name": "Monosodium L-Glutamate (MSG)", "Functional_Class": "Flavour Enhancer", "Permitted_FCS_Codes": "06.4, 08.0, 09.0, 12.0, 15.0, 16.0", "Max_Permitted_Limit_PPM": -1.0, "Basis": "GMP (Excluded from Infant Foods)"},
    {"Index": 29, "INS_Number": "INS 950", "Additive_Name": "Acesulfame Potassium", "Functional_Class": "Sweetener", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 07.2, 14.1.4", "Max_Permitted_Limit_PPM": 350.0, "Basis": "Finished Product"},
    {"Index": 30, "INS_Number": "INS 951", "Additive_Name": "Aspartame", "Functional_Class": "Sweetener", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 07.2, 14.1.4", "Max_Permitted_Limit_PPM": 700.0, "Basis": "Finished Product"},
    {"Index": 31, "INS_Number": "INS 955", "Additive_Name": "Sucralose", "Functional_Class": "Sweetener", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 07.2, 14.1.4, 15.0", "Max_Permitted_Limit_PPM": 300.0, "Basis": "Finished Product"},
    {"Index": 32, "INS_Number": "INS 960", "Additive_Name": "Steviol Glycosides", "Functional_Class": "Sweetener", "Permitted_FCS_Codes": "01.7, 03.0, 05.0, 07.2, 14.1.4", "Max_Permitted_Limit_PPM": 200.0, "Basis": "Steviol Equivalents"}
]

# In-memory dynamic rules store
ACTIVE_RULES_STORE: List[Dict[str, Any]] = []

# =====================================================================
# 5. EXCEL DATABASE INGESTION (LabelMate_Database_v2_CORRECTED.xlsx)
# =====================================================================
import os
import math

# Resolve the Excel database path relative to this file
_THIS_DIR = os.path.dirname(os.path.abspath(__file__))
EXCEL_DB_PATH = os.path.normpath(os.path.join(_THIS_DIR, "..", "..", "src", "temp", "LabelMate_Database_v2_CORRECTED.xlsx"))

# Column name mapping from Excel headers → internal snake_case keys
_EXCEL_COL_MAP = {
    "Index": "index",
    "Rule_ID": "rule_id",
    "Module_ID": "module_id",
    "Checklist_Category": "checklist_category",
    "Attribute_ID": "attribute_id",
    "Target_Field": "target_field",
    "Regulation_Reference": "regulation_reference",
    "Statutory_Requirement": "statutory_requirement",
    "Rationale_Why": "rationale_why",
    "Validation_Check": "validation_check",
    "Severity": "severity",
    "Evaluation_Type": "evaluation_type",
    "Applicable_FCS_Codes": "applicable_fcs_codes",
    "Excluded_FCS_Codes": "excluded_fcs_codes",
    "Status": "status",
    "Module_Corrected": "module_corrected",
    "Content_Status": "content_status",
    "Source_Note": "source_note",
    "Regulatory_Body": "regulatory_body",
    "Corrective_Action": "corrective_action",
}

def load_rules_from_excel() -> List[Dict[str, Any]]:
    """
    Reads the Master_Rules sheet from LabelMate_Database_v2_CORRECTED.xlsx,
    filters to ACTIVE rules only, and returns them as normalized dicts
    matching the evaluator's expected key structure.
    """
    import pandas as pd

    if not os.path.exists(EXCEL_DB_PATH):
        print(f"[WARN] Excel database not found at: {EXCEL_DB_PATH}")
        print(f"[WARN] Engine will start with 0 rules. Use /api/rules/sync to load rules.")
        return []

    try:
        wb = pd.ExcelFile(EXCEL_DB_PATH, engine="openpyxl")
        sheet_to_use = "Master_Rules" if "Master_Rules" in wb.sheet_names else "FSSAI_Rules"
        df = pd.read_excel(EXCEL_DB_PATH, sheet_name=sheet_to_use, engine="openpyxl")
    except Exception as e:
        print(f"[ERROR] Failed to read rules sheet from Excel: {e}")
        return []

    # Filter active rules only
    if "Status" in df.columns:
        df = df[df["Status"].astype(str).str.strip().str.upper() == "ACTIVE"]

    rules: List[Dict[str, Any]] = []
    for _, row in df.iterrows():
        rule: Dict[str, Any] = {}
        for excel_col, internal_key in _EXCEL_COL_MAP.items():
            val = row.get(excel_col)
            # Convert NaN to empty string / None
            if val is None or (isinstance(val, float) and math.isnan(val)):
                val = "" if internal_key in ("applicable_fcs_codes", "excluded_fcs_codes", "severity", "evaluation_type") else None
            rule[internal_key] = val

        # Normalize critical fields
        rule["rule_id"] = str(rule.get("rule_id") or "").strip()
        rule["module_id"] = str(rule.get("module_id") or "LM-M01").strip()
        rule["severity"] = str(rule.get("severity") or "MAJOR").strip().upper()
        rule["evaluation_type"] = str(rule.get("evaluation_type") or "PRESENCE").strip().upper()
        rule["target_field"] = str(rule.get("target_field") or "").strip()
        rule["attribute_id"] = str(rule.get("attribute_id") or "ATTR-001").strip()
        rule["checklist_category"] = str(rule.get("checklist_category") or "General").strip()
        rule["regulation_reference"] = str(rule.get("regulation_reference") or "FSSAI Regulations").strip()
        rule["statutory_requirement"] = str(rule.get("statutory_requirement") or "").strip()
        rule["validation_check"] = str(rule.get("validation_check") or "").strip()

        # Parse applicable/excluded FCS codes (string "ALL" or comma-separated)
        app_fcs = str(rule.get("applicable_fcs_codes") or "ALL").strip()
        rule["applicable_fcs_codes"] = app_fcs
        exc_fcs = str(rule.get("excluded_fcs_codes") or "").strip()
        rule["excluded_fcs_codes"] = exc_fcs

        rule["is_active"] = True
        rule["rule_parameters"] = {}

        rules.append(rule)

    return rules


def auto_load_on_startup() -> int:
    """
    Called at FastAPI startup to pre-load all active FSSAI rules from the
    Excel workbook into the in-memory store.
    """
    global ACTIVE_RULES_STORE
    rules = load_rules_from_excel()
    if rules:
        ACTIVE_RULES_STORE = rules
        print(f"[OK] Loaded {len(rules)} active FSSAI rules from Excel database.")
    else:
        print(f"[WARN] No rules loaded from Excel. Engine started with {len(ACTIVE_RULES_STORE)} rules in memory.")
    return len(ACTIVE_RULES_STORE)


# =====================================================================
# 6. GETTER & SYNC FUNCTIONS
# =====================================================================
def get_all_modules() -> List[Dict[str, Any]]:
    return COMPLIANCE_MODULES

def get_all_attributes() -> List[Dict[str, Any]]:
    return ATTRIBUTES_MASTER

def get_all_fcs() -> List[Dict[str, Any]]:
    return FCS_CATEGORIES

def get_all_mpl() -> List[Dict[str, Any]]:
    return ADDITIVE_MPL_MASTER

def get_all_rules() -> List[Dict[str, Any]]:
    return ACTIVE_RULES_STORE

def sync_in_memory_rules(rules: List[Dict[str, Any]]) -> int:
    global ACTIVE_RULES_STORE
    ACTIVE_RULES_STORE = rules
    return len(ACTIVE_RULES_STORE)

