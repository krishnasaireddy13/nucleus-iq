"""
All-India Multi-Authority Food Regulatory Audit Engine - Master Schema Definition
Defines Pydantic v2 schemas validating 159 master normalized attributes across 6 canonical sections.
Covering 10 Apex Authorities: FSSAI, Legal Metrology (LMPC), BIS, AGMARK, EIC, APEDA, MPEDA, Commodity Boards, AQCS/DPPQS, AYUSH.
"""

from typing import List, Optional, Literal, Dict, Any
from pydantic import BaseModel, Field, ConfigDict

# ============================================================================
# SECTION 1: PRODUCT & BRAND IDENTITY (ATTR-001 TO ATTR-015)
# ============================================================================
class ProductMetadata(BaseModel):
    product_id: str = Field(..., description="Unique product tracking SKU code (ATTR-001)")
    brand_name: Optional[str] = Field(None, description="Commercial brand identifier (ATTR-002)")
    product_name: str = Field(..., min_length=2, description="Mandatory standard statutory name of food (ATTR-003)")
    product_description: Optional[str] = Field(None, description="Detailed product description (ATTR-004)")
    fcs_category_code: str = Field(default="15.0", description="Food Categorization System code 01.0-16.0, EXP, IMP, AYU (ATTR-005)")
    fcs_category_name: Optional[str] = Field(None, description="FCS Category Name (ATTR-006)")
    product_variant: Optional[str] = Field(None, description="Product sub-variant (ATTR-007)")
    fop_statement: Optional[str] = Field(None, description="Front of pack marketing statement (ATTR-008)")
    characterising_ingredient: Optional[str] = Field(None, description="Characterising ingredient emphasized on label (ATTR-009)")
    standard_id: Optional[str] = Field(None, description="FSSAI / BIS / AGMARK commodity standard ID (ATTR-010)")
    is_proprietary_food: bool = Field(default=False, description="Whether product is Non-Specified/Proprietary (ATTR-011)")
    is_imported: bool = Field(default=False, description="Whether product is imported into India (ATTR-012)")
    country_of_origin: str = Field(default="India", description="Country of origin / manufacturing (ATTR-013)")
    target_consumer_group: str = Field(default="General Adult", description="Target age/consumer group (ATTR-014)")
    trade_name: Optional[str] = Field(None, description="Registered Trade Name (ATTR-015)")


# ============================================================================
# SECTION 2: GEOMETRY, PACKAGING & TYPOGRAPHY (ATTR-016 TO ATTR-025, 113-114, 131)
# ============================================================================
class GeometryAndPackaging(BaseModel):
    pdp_area_sq_cm: float = Field(..., ge=0, description="Principal Display Panel surface area in sq cm (ATTR-016)")
    total_surface_area_sq_cm: float = Field(..., ge=0, description="Total packaging surface area in sq cm (ATTR-017)")
    is_small_pack: bool = Field(default=False, description="Small pack exemption (< 100 sq cm or <= 10g/10ml) (ATTR-018)")
    packaging_material_type: Optional[str] = Field(default="Flexible Plastic", description="Type of packaging material (ATTR-019)")
    shape: str = Field(default="Rectangle", description="Packaging shape (Rectangle, Cylinder, Pouch, Blown) (ATTR-020)")
    small_pack_exemption_claimed: bool = Field(default=False, description="Whether small pack exemption is claimed (ATTR-021)")
    dimensions_l_w_h_cm: Optional[str] = Field(None, description="Dimensions L x W x H in cm (ATTR-022)")
    gtin13_barcode: Optional[str] = Field(None, description="13-digit EAN/GTIN barcode number (ATTR-023)")
    plastic_thickness_microns: Optional[float] = Field(None, description="Thickness in microns for plastic packaging (ATTR-024)")
    epr_registration_no: Optional[str] = Field(None, description="CPCB Extended Producer Responsibility No (ATTR-025)")
    net_quantity_font_height_mm: float = Field(..., ge=0, description="Font height of net quantity numeral in mm (ATTR-113)")
    general_font_height_mm: float = Field(..., ge=0, description="Font height of general statutory declarations in mm (ATTR-114)")
    is_blown_molded_perforated: bool = Field(default=False, description="Whether package is blown/molded/perforated requiring 1.5x font (ATTR-131)")


# ============================================================================
# SECTION 3: STATUTORY MARKS & MULTI-REGULATORY LICENSING (ATTR-026 TO 035, 117-127, 158)
# ============================================================================
class VegNonVegSymbol(BaseModel):
    type: Literal["Veg", "Non-Veg", "Non-Food", "Exempt"] = Field(..., description="Dietary symbol type (ATTR-026)")
    shape: Literal["Circle", "Triangle", "Cross", "None"] = Field(..., description="Symbol shape (Circle for Veg, Triangle for Non-Veg) (ATTR-027)")
    color: Literal["Green", "Brown", "Black", "None"] = Field(..., description="Symbol color (Green for Veg, Brown for Non-Veg) (ATTR-028)")
    size_mm: float = Field(..., ge=0, description="Dimension/diameter of symbol in mm (ATTR-029)")
    is_on_pdp: bool = Field(default=True, description="Whether symbol is prominently placed on PDP (ATTR-030)")

class AgmarkCert(BaseModel):
    grade: Optional[str] = Field(None, description="Agmark Grade (Special, Good, Standard) (ATTR-117)")
    ca_number: Optional[str] = Field(None, description="Certificate of Authorization Number (ATTR-118)")
    has_replica_logo: bool = Field(default=False, description="Whether Agmark replica insignia is present (ATTR-119)")
    packing_station_code: Optional[str] = Field(None, description="Grading / Packing station code (ATTR-120)")
    lot_number: Optional[str] = Field(None, description="Lot/Batch identification under Agmark (ATTR-121)")

class BisCert(BaseModel):
    has_isi_mark: bool = Field(default=False, description="Whether ISI mark is printed on pack (ATTR-123)")
    cml_number: Optional[str] = Field(None, description="7 or 8-digit CML license number (ATTR-124)")
    is_standard_number: Optional[str] = Field(None, description="BIS Indian Standard code (e.g. IS 14543) (ATTR-125)")
    valid_upto: Optional[str] = Field(None, description="Validity date of BIS license (ATTR-126)")

class ExportQuarantineCerts(BaseModel):
    eic_approval_number: Optional[str] = Field(None, description="EIA Approval number for export processing plants (ATTR-132)")
    eic_health_certificate_no: Optional[str] = Field(None, description="EIC Health Certificate consignment number (ATTR-133)")
    apeda_rcmc_number: Optional[str] = Field(None, description="APEDA Registration-Cum-Membership Certificate (ATTR-134)")
    apeda_tracenet_qr_present: bool = Field(default=False, description="TraceNet QR code for Basmati/Peanut export (ATTR-135)")
    mpeda_registration_no: Optional[str] = Field(None, description="MPEDA processing plant registration code (ATTR-136)")
    spices_board_cres_no: Optional[str] = Field(None, description="Certificate of Registration as Exporter of Spices (ATTR-137)")
    tea_board_license_no: Optional[str] = Field(None, description="Tea Board exporters/packers license number (ATTR-138)")
    aqcs_sip_permit_no: Optional[str] = Field(None, description="Sanitary Import Permit from DAHD/AQCS (ATTR-139)")
    dppqs_phytosanitary_cert_no: Optional[str] = Field(None, description="DPPQS Import Plant Quarantine clearance (ATTR-140)")

class LicensingAndCertifications(BaseModel):
    fssai_license_number: str = Field(..., description="14-digit FSSAI state/central license number (ATTR-031)")
    is_fssai_logo_on_pdp: bool = Field(default=True, description="Whether FSSAI logo is on PDP (ATTR-032)")
    is_organic_jaivik_bharat: bool = Field(default=False, description="Jaivik Bharat logo for certified organic food (ATTR-033)")
    is_fortified_f_plus_logo: bool = Field(default=False, description="+F logo for fortified food (ATTR-034)")
    is_vegan_logo_present: bool = Field(default=False, description="FSSAI Vegan logo present (ATTR-035)")
    ayush_license_number: Optional[str] = Field(None, description="AYUSH Manufacturing License (ATTR-127)")
    has_ayush_aahar_logo: bool = Field(default=False, description="Ayush Aahar statutory logo (ATTR-158)")
    agmark: Optional[AgmarkCert] = None
    bis: Optional[BisCert] = None
    export_quarantine: Optional[ExportQuarantineCerts] = None


# ============================================================================
# SECTION 4: RECIPE, INGREDIENTS & ALLERGENS (ATTR-036 TO 080)
# ============================================================================
class SubIngredient(BaseModel):
    name: str
    ins_number: Optional[str] = None
    functional_class: Optional[str] = None
    ppm_in_batch: float = 0.0

class RawComponent(BaseModel):
    component_id: str
    name: str
    category: str
    weight_kg: float
    weight_pct: float
    is_compound: bool = False
    sub_ingredients: List[SubIngredient] = Field(default_factory=list)
    allergens: List[str] = Field(default_factory=list)

class RecipeFormulation(BaseModel):
    batch_size_kg: float = Field(default=100.0, description="Total batch size in kg (ATTR-036)")
    raw_components: List[RawComponent] = Field(default_factory=list, description="List of raw ingredients in recipe (ATTR-037)")
    added_water_kg: float = Field(default=0.0, description="Quantity of added water in kg (ATTR-038)")
    rm_value: Optional[float] = Field(None, description="Reichert-Meissl value for ghee/butter (ATTR-122)")

class IngredientItem(BaseModel):
    name: str
    incoming_weight_pct: Optional[float] = None
    quid_declared_pct: Optional[float] = None
    ins_number: Optional[str] = None
    functional_class: Optional[str] = None
    sub_ingredients: List[str] = Field(default_factory=list)
    is_reconstituted: bool = False

class IngredientsPanel(BaseModel):
    header_text: str = Field(default="Ingredients:", description="Header title strictly 'Ingredients:' (ATTR-056)")
    ingredient_list: List[IngredientItem] = Field(default_factory=list, description="Ordered list of ingredients (ATTR-057)")
    descending_order_valid: bool = Field(default=True, description="Strictly descending order w1 >= w2 (ATTR-058)")
    flavouring_declaration: Optional[str] = Field(None, description="e.g. 'CONTAINS ADDED FLAVOUR (NATURAL FLAVOURING SUBSTANCES)' (ATTR-062)")

class Allergens(BaseModel):
    contains: List[str] = Field(default_factory=list, description="Statutory allergens present (ATTR-071)")
    is_bolded: bool = Field(default=False, description="Whether allergenic ingredients are formatted in BOLD (ATTR-072)")
    may_contain_statement: Optional[str] = Field(None, description="Cross-contact 'May contain: ...' declaration (ATTR-073)")
    gluten_ppm: Optional[float] = Field(None, description="Gluten content in ppm (ATTR-074)")
    is_lactose_free: bool = Field(default=False, description="Lactose free claim validation (ATTR-075)")


# ============================================================================
# SECTION 5: NUTRITIONAL INFORMATION PANEL (ATTR-081 TO 095, 115)
# ============================================================================
class Per100gOr100ml(BaseModel):
    energy_kcal: float = Field(..., ge=0, description="Energy in kcal per 100g/100ml (ATTR-081)")
    protein_g: float = Field(..., ge=0, description="Protein in grams (ATTR-082)")
    carbohydrates_g: float = Field(..., ge=0, description="Carbohydrates in grams (ATTR-083)")
    total_sugars_g: float = Field(..., ge=0, description="Total sugars in grams (ATTR-084)")
    added_sugars_g: float = Field(..., ge=0, description="Added sugars in grams (ATTR-085)")
    total_fat_g: float = Field(..., ge=0, description="Total fat in grams (ATTR-086)")
    saturated_fat_g: float = Field(..., ge=0, description="Saturated fat in grams (ATTR-087)")
    trans_fat_g: float = Field(..., ge=0, description="Trans fat in grams (ATTR-088)")
    sodium_mg: float = Field(..., ge=0, description="Sodium in mg (ATTR-089)")
    cholesterol_mg: Optional[float] = Field(default=0.0, description="Cholesterol in mg (ATTR-090)")

class NutritionalInformation(BaseModel):
    heading: str = Field(default="Nutritional Information", description="Mandatory NIP header (ATTR-091)")
    nutrition_basis: str = Field(default="per 100g", description="Per 100g or Per 100ml (ATTR-092)")
    serving_size: str = Field(default="30g", description="Standard serving size (ATTR-093)")
    servings_per_pack: float = Field(default=1.0, description="Number of servings per pack (ATTR-094)")
    per_100g_or_100ml: Per100gOr100ml = Field(..., description="Nutritional values per 100g/100ml (ATTR-095)")
    per_serving_rda_pct: Dict[str, float] = Field(default_factory=dict, description="% Contribution to RDA (ATTR-115)")


# ============================================================================
# SECTION 6: TRACEABILITY, LEGAL METROLOGY & CLAIMS (ATTR-096 TO 112, 128-130, 159)
# ============================================================================
class ManufacturerDetails(BaseModel):
    name: str = Field(..., description="Name of Manufacturer / Packer (ATTR-096)")
    address: str = Field(..., description="Full physical postal address (ATTR-097)")
    pincode: str = Field(..., description="6-digit Indian PIN code (ATTR-098)")

class ConsumerCare(BaseModel):
    contact_no: str = Field(..., description="Consumer care phone/toll-free number (ATTR-107)")
    email: str = Field(..., description="Consumer care email address (ATTR-108)")
    contact_person: Optional[str] = Field(default="Consumer Care Executive", description="Designation (ATTR-109)")

class TraceabilityAndLegal(BaseModel):
    net_quantity: str = Field(..., description="Net quantity declaration e.g. '100 g', '500 ml' (ATTR-100)")
    mrp_inr: float = Field(..., gt=0, description="Maximum Retail Price inclusive of all taxes (ATTR-101)")
    unit_sale_price: Optional[str] = Field(None, description="Unit Sale Price e.g. 'Rs. 0.50 / g' (ATTR-102)")
    batch_number: str = Field(..., description="Batch or Lot identification number (ATTR-103)")
    date_of_manufacture: str = Field(..., description="Manufacturing date in DD/MM/YYYY or MM/YY (ATTR-104)")
    date_of_packaging: Optional[str] = Field(None, description="Packaging date (ATTR-105)")
    best_before: Optional[str] = Field(None, description="Best before period/date (ATTR-106)")
    expiry_date: Optional[str] = Field(None, description="Expiry date / Use by date (ATTR-128)")
    storage_instructions: Optional[str] = Field(None, description="Mandatory storage instructions (ATTR-129)")
    manufacturer_details: ManufacturerDetails = Field(..., description="Manufacturer postal identity (ATTR-130)")
    consumer_care: ConsumerCare = Field(..., description="Customer grievance cell (ATTR-141)")

class ClaimsAndMarketing(BaseModel):
    claims: List[str] = Field(default_factory=list, description="Marketing, health and nutritional claims (ATTR-110)")
    restricted_words_detected: List[str] = Field(default_factory=list, description="Detected restricted superlatives (ATTR-111)")
    contains_artificial_sweeteners: bool = Field(default=False, description="Sweetener warning trigger (ATTR-112)")
    sweetener_names: List[str] = Field(default_factory=list, description="Names of artificial sweeteners used (ATTR-142)")
    caffeine_content_mg_per_kg: Optional[float] = None
    ayush_text_reference: Optional[str] = Field(None, description="Authoritative Ayurvedic text citation (ATTR-159)")


# ============================================================================
# MASTER UNIFIED PRODUCT PAYLOAD (159 ATTRIBUTES)
# ============================================================================
class CompleteProductFormPayload(BaseModel):
    model_config = ConfigDict(extra="ignore")
    product_metadata: ProductMetadata
    geometry: GeometryAndPackaging
    symbols: VegNonVegSymbol
    licensing: LicensingAndCertifications
    recipe_formulation: RecipeFormulation = Field(default_factory=RecipeFormulation)
    ingredients_panel: IngredientsPanel
    allergens: Allergens = Field(default_factory=Allergens)
    nutritional_information: NutritionalInformation
    traceability_and_legal: TraceabilityAndLegal
    claims_and_marketing: ClaimsAndMarketing = Field(default_factory=ClaimsAndMarketing)


# ============================================================================
# STATUTORY AUDIT REPORT SCHEMAS
# ============================================================================
class StatutoryViolation(BaseModel):
    rule_id: str
    regulatory_body: str
    module_id: str
    severity: Literal["CRITICAL", "MAJOR", "MINOR"]
    target_field: str
    issue: str
    statutory_citation: str
    corrective_action: str
    remediation_draft: Optional[str] = None

class AttributeScorecardItem(BaseModel):
    attribute_id: str
    attribute_name: str
    status: Literal["COMPLIANT", "NON_COMPLIANT"]
    violations: List[StatutoryViolation] = Field(default_factory=list)

class StatutoryAuditReport(BaseModel):
    audit_id: str
    timestamp: str
    product_name: str
    product_id: str
    fcs_category_code: str
    overall_verdict: Literal["PASS", "NON_COMPLIANT", "REJECTED"]
    compliance_score_percentage: float
    total_attributes_audited: int
    compliant_attributes_count: int
    non_compliant_attributes_count: int
    critical_violations_count: int
    major_violations_count: int
    minor_violations_count: int
    authorities_evaluated: List[str]
    attribute_scorecard: Dict[str, AttributeScorecardItem]
    violations: List[StatutoryViolation]
    sha256_audit_trail: str
