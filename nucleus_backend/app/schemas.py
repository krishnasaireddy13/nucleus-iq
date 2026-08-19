from typing import List, Optional, Literal, Dict, Any
from pydantic import BaseModel, Field, ConfigDict

# =====================================================================
# 1. PRODUCT METADATA & GEOMETRY (ATTR-001 TO ATTR-025)
# =====================================================================

class ProductMetadata(BaseModel):
    product_id: str                                          # ATTR-001: SKU ID
    brand_name: Optional[str] = None                         # ATTR-002: Brand / Trademark
    product_name: str                                        # ATTR-003: Common statutory name
    product_description: Optional[str] = None                # ATTR-004: True nature descriptor
    fcs_category_code: str = "ALL"                           # ATTR-005: FCS Code (e.g. 01.1.2)
    fcs_category_name: Optional[str] = None                  # ATTR-006: FCS Category Title
    product_variant: Optional[str] = None                    # ATTR-007: Variant (Badam, Chocolate)
    fop_statement: Optional[str] = None                      # ATTR-008: Front of Pack identity
    characterising_ingredient: Optional[str] = None          # ATTR-009: Ingredient triggering QUID
    standard_id: Optional[str] = None                        # ATTR-010: Standard clause ID
    is_proprietary_food: bool = False                        # ATTR-011: Proprietary food flag
    is_imported: bool = False                                # ATTR-012: Imported food flag
    country_of_origin: str = "India"                         # ATTR-013: Manufacturing country
    target_consumer_group: Optional[str] = "General Adult"   # ATTR-014: Demographic group
    trade_name: Optional[str] = None                         # ATTR-015: Commercial trade name

class Geometry(BaseModel):
    pdp_area_sq_cm: float = Field(..., ge=0)                 # ATTR-016: Principal Display Panel Area
    total_surface_area_sq_cm: float = Field(..., ge=0)       # ATTR-017: Total surface area
    is_small_pack: bool = False                              # ATTR-018: Exemption flag (<100 cm²)
    packaging_material_type: Optional[str] = None            # ATTR-019: Substrate (PET, Glass, Foil)
    shape: Optional[str] = "Rectangle"                       # ATTR-020: Container geometry
    small_pack_exemption_claimed: bool = False               # ATTR-021: Exemption invoked
    gtin13_barcode: Optional[str] = None                     # ATTR-116: EAN-13 / GTIN-13 barcode

class OptionalEnvironmental(BaseModel):
    plastic_thickness_microns: Optional[float] = None        # ATTR-022: Plastic gauge (>= 50 µm)
    epr_registration_no: Optional[str] = None                # ATTR-023: CPCB EPR registration
    has_tidyman_logo: bool = False                           # ATTR-024: Tidyman disposal icon
    resin_identification_code: Optional[int] = None          # ATTR-025: SPI resin code (1-7)

# =====================================================================
# 2. DIETARY SYMBOLS & LICENSING (ATTR-026 TO ATTR-035)
# =====================================================================

class VegNonVegSymbol(BaseModel):
    type: Literal["Veg", "Non-Veg", "Non-Food", "Exempt"]     # ATTR-026: Dietary classification
    shape: Literal["Circle", "Triangle", "Cross", "None"]    # ATTR-027: Geometric shape
    color: Literal["Green", "Brown", "Black", "None"]        # ATTR-028: Statutory color
    size_mm: float = Field(..., ge=0)                        # ATTR-029: Symbol diameter / length
    is_on_pdp: bool = True                                   # ATTR-030: Placed on Front of Pack

class Symbols(BaseModel):
    veg_non_veg: VegNonVegSymbol

class FssaiAndLogos(BaseModel):
    fssai_license_number: str                                # ATTR-031: 14-digit FSSAI number
    is_logo_on_pdp: bool = True                              # ATTR-032: Logo placed on PDP
    category_logos: Optional[List[str]] = Field(default_factory=list) # ATTR-033: [+F, Fortified]
    is_organic: bool = False                                 # ATTR-034: Jaivik Bharat organic
    is_vegan: bool = False                                   # ATTR-035: Vegan 'V' certification

# =====================================================================
# 3. RECIPE FORMULATION (ATTR-036 TO ATTR-055)
# =====================================================================

class SubIngredient(BaseModel):
    name: str                                                # ATTR-044: Itemized sub-ingredient
    ins_number: Optional[str] = None                         # ATTR-045: Additive INS number
    functional_class: Optional[str] = None                   # ATTR-046: Technological class
    ppm_in_batch: Optional[float] = 0.0                      # ATTR-047: Additive dose in ppm

class RawComponent(BaseModel):
    component_id: str                                        # ATTR-038: Raw material SKU
    name: str                                                # ATTR-039: Raw material name
    category: str                                            # ATTR-040: Component category
    weight_kg: float                                         # ATTR-041: Raw weight in kg
    weight_pct: float                                        # ATTR-042: Percentage in recipe
    is_compound: bool = False                                # ATTR-043: Compound ingredient flag
    sub_ingredients: Optional[List[SubIngredient]] = Field(default_factory=list)
    allergens: Optional[List[str]] = Field(default_factory=list) # ATTR-048: Component allergens

class ProcessingAid(BaseModel):
    name: str                                                # ATTR-051: Processing aid name
    functional_class: str                                    # ATTR-052: Role (Enzyme, Clarifier)
    residual_ppm: Optional[float] = 0.0                      # ATTR-053: Trace residual in ppm

class RecipeFormulation(BaseModel):
    batch_size_kg: float = 100.0                             # ATTR-036: Total batch size
    basis: str = "incoming_raw_weight"                       # ATTR-037: Calculation basis
    raw_components: List[RawComponent] = Field(default_factory=list)
    added_water_kg: float = 0.0                              # ATTR-049: Added potable water
    water_retention_loss_pct: float = 0.0                    # ATTR-050: Moisture loss %
    processing_aids: Optional[List[ProcessingAid]] = Field(default_factory=list)
    reconciled: bool = True                                  # ATTR-054: Recipe balanced (100%)
    yield_factor: float = 1.0                                # ATTR-055: Output yield multiplier

# =====================================================================
# 4. INGREDIENTS PANEL & ALLERGENS (ATTR-056 TO ATTR-080)
# =====================================================================

class IngredientItem(BaseModel):
    name: str                                                # ATTR-057: Label ingredient name
    incoming_weight_pct: Optional[float] = None              # ATTR-058: Weight % for sorting
    quid_declared_pct: Optional[float] = None                # ATTR-059: Declared QUID %
    ins_number: Optional[str] = None                         # ATTR-060: Additive INS code
    functional_class: Optional[str] = None                   # ATTR-061: Additive functional class
    sub_ingredients: Optional[List[str]] = Field(default_factory=list) # ATTR-065: Sub-ingredients (>5%)
    is_reconstituted: bool = False                           # ATTR-066: Reconstituted indicator
    is_carryover_exempt: bool = False                        # ATTR-067: Carryover exemption
    botanical_source: Optional[str] = None                   # ATTR-068: Plant source for oils
    starch_type: Optional[str] = None                        # ATTR-069: Source for starches
    animal_source: Optional[str] = None                      # ATTR-070: Animal source for gelatin

class IngredientsPanel(BaseModel):
    header_text: str = "Ingredients:"                        # ATTR-056: Exact header title
    ingredient_list: List[IngredientItem] = Field(default_factory=list)
    added_water_pct: float = 0.0                             # ATTR-062: Added water %
    flavouring_declaration: Optional[str] = None             # ATTR-063: Flavour statement
    descending_order_valid: bool = True                      # ATTR-064: Weight order check

class Allergens(BaseModel):
    contains: List[str] = Field(default_factory=list)        # ATTR-071: Major allergens array
    is_bolded: bool = False                                  # ATTR-072: Bold typography check
    may_contain_statement: Optional[str] = None              # ATTR-073: Cross-contact advisory
    gluten_ppm: Optional[float] = None                       # ATTR-074: Gluten ppm (<20 for GF)
    is_lactose_free: bool = False                            # ATTR-075: Lactose-free indicator
    sulfite_ppm: Optional[float] = None                      # ATTR-076: Sulfite level (>10 ppm)
    tree_nut_varieties: Optional[List[str]] = Field(default_factory=list) # ATTR-077: Specific nut types
    gluten_cereal_type: Optional[str] = None                 # ATTR-078: Specific cereal types
    separate_box_present: bool = False                       # ATTR-079: Dedicated box layout
    risk_audit_passed: bool = True                           # ATTR-080: Allergen risk assessment

# =====================================================================
# 5. NUTRITIONAL INFORMATION PANEL (ATTR-081 TO ATTR-095)
# =====================================================================

class Per100gOr100ml(BaseModel):
    energy_kcal: float                                       # ATTR-085: Energy (kcal)
    protein_g: float                                         # ATTR-086: Protein (g)
    carbohydrates_g: float                                   # ATTR-087: Carbohydrates (g)
    total_sugars_g: float                                    # ATTR-088: Total Sugars (g)
    added_sugars_g: float                                    # ATTR-089: Added Sugars (g)
    total_fat_g: float                                       # ATTR-090: Total Fat (g)
    saturated_fat_g: float                                   # ATTR-091: Saturated Fat (g)
    trans_fat_g: float                                       # ATTR-092: Trans Fat (g)
    sodium_mg: float                                         # ATTR-093: Sodium (mg)

class NutritionalInformation(BaseModel):
    heading: str = "Nutritional Information"                 # ATTR-081: Mandatory header
    nutrition_basis: str = "per 100g"                        # ATTR-082: Standard basis
    serving_size: str                                        # ATTR-083: Household measure
    servings_per_pack: Optional[float] = 1.0                 # ATTR-084: Total pack servings
    caffeine_mg_per_litre: Optional[float] = None            # Caffeine mg/L for caffeinated beverages
    per_100g_or_100ml: Per100gOr100ml
    per_serving_rda_pct: Optional[Dict[str, float]] = Field(default_factory=dict) # ATTR-94, 95

# =====================================================================
# 6. TRACEABILITY, LEGAL & INSTRUCTIONS (ATTR-096 TO ATTR-114)
# =====================================================================

class ManufacturerDetails(BaseModel):
    name: str
    address: str                                             # ATTR-105: Full address
    pincode: str                                             # 6-digit postal code

class ConsumerCare(BaseModel):
    contact_no: str
    email: str                                               # ATTR-106: Grievance email

class TraceabilityAndLegal(BaseModel):
    net_quantity: str                                        # ATTR-096: Quantity value
    net_quantity_unit: str = "g"                             # ATTR-097: Standard unit (g, ml)
    mrp_inr: float                                           # ATTR-098: MRP in Rupees
    unit_sale_price: Optional[str] = None                    # ATTR-099: Price per unit
    batch_number: str                                        # ATTR-100: Batch / Lot code
    date_of_manufacture: str                                 # ATTR-101: Mfg Date
    date_of_packaging: Optional[str] = None                  # ATTR-102: Pkg Date
    best_before: Optional[str] = None                        # ATTR-103: Best Before text
    expiry_date: Optional[str] = None                        # ATTR-104: Expiry Date
    manufacturer_details: ManufacturerDetails
    consumer_care: ConsumerCare

class Instructions(BaseModel):
    storage_instructions: Optional[str] = None               # ATTR-107: Storage advice
    directions_for_use: Optional[str] = None                 # ATTR-108: Directions for use

class ClaimsAndText(BaseModel):
    claims: List[str] = Field(default_factory=list)          # ATTR-109: Nutrition claims
    restricted_words_detected: List[str] = Field(default_factory=list) # ATTR-110: Superlatives
    trademark_disclaimer_present: bool = False               # ATTR-111: Brand disclaimer

class ConditionalWarnings(BaseModel):
    contains_artificial_sweeteners: bool = False             # ATTR-112: Sweetener warning
    sweetener_names: Optional[List[str]] = Field(default_factory=list)
    caffeine_content_mg_per_kg: Optional[float] = None

class Formatting(BaseModel):
    language: List[str] = Field(default_factory=lambda: ["English"])
    net_quantity_font_height_mm: float                       # ATTR-113: Net quantity font
    general_font_height_mm: float                            # ATTR-114: General text font
    text_contrast_high: bool = True
    is_indelible: bool = True

class OptionalRetailIdentifiers(BaseModel):
    barcode_type: Optional[str] = "EAN-13"
    gtin_number: Optional[str] = None
    has_qr_code: bool = False

# =====================================================================
# 7. UNIFIED INPUT AUDIT PAYLOAD
# =====================================================================

class FSSAILabelAuditPayload(BaseModel):
    model_config = ConfigDict(extra="ignore")

    product_metadata: ProductMetadata
    geometry: Geometry
    symbols: Symbols
    recipe_formulation: Optional[RecipeFormulation] = Field(default_factory=RecipeFormulation)
    ingredients_panel: IngredientsPanel
    allergens: Allergens
    nutritional_information: NutritionalInformation
    fssai_and_logos: FssaiAndLogos
    traceability_and_legal: TraceabilityAndLegal
    instructions: Optional[Instructions] = Field(default_factory=Instructions)
    claims_and_text: ClaimsAndText
    conditional_warnings: Optional[ConditionalWarnings] = Field(default_factory=ConditionalWarnings)
    formatting: Formatting
    optional_environmental: Optional[OptionalEnvironmental] = Field(default_factory=OptionalEnvironmental)
    optional_retail_identifiers: Optional[OptionalRetailIdentifiers] = Field(default_factory=OptionalRetailIdentifiers)

# =====================================================================
# 8. OUTPUT AUDIT REPORT MODELS
# =====================================================================

class Violation(BaseModel):
    rule_id: str
    module_id: str
    checklist_category: str
    attribute_id: str
    severity: Literal["CRITICAL", "MAJOR", "MINOR"]
    field_path: str
    issue_description: str
    regulation_reference: str
    statutory_requirement: str
    corrective_action: str

class ModuleSummary(BaseModel):
    module_id: str
    module_name: str
    total_rules: int
    passed_rules: int
    failed_rules: int
    status: Literal["PASS", "FAIL"]

class AttributeSummary(BaseModel):
    attribute_id: str
    attribute_name: str
    target_field: str
    status: Literal["COMPLIANT", "NON_COMPLIANT"]
    failure_reason: Optional[str] = None

class AuditSummary(BaseModel):
    total_rules_evaluated: int
    passed_rules: int
    failed_rules: int
    compliance_score_percentage: float
    overall_status: Literal["PASS", "NON_COMPLIANT", "REJECTED"]
    critical_violations_count: int
    major_violations_count: int
    minor_violations_count: int

class AuditReportResponse(BaseModel):
    audit_metadata: Dict[str, Any]
    audit_summary: AuditSummary
    module_summaries: List[ModuleSummary]
    attribute_summaries: List[AttributeSummary]
    violations: List[Violation]
    authorities_evaluated: Optional[List[str]] = Field(default_factory=lambda: ["FSSAI", "Legal Metrology", "BIS", "AGMARK", "AYUSH", "CPCB", "CCPA"])
    ai_statutory_opinion: Optional[str] = None
    ai_remediation_memo: Optional[str] = None

class RuleInfo(BaseModel):
    rule_id: str
    module_id: str
    checklist_category: str
    attribute_id: str
    severity: str
    target_field: str
    statutory_requirement: str
    regulation_reference: str
    validation_check: str
