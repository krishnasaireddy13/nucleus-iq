from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class VegNonVegSymbol(BaseModel):
    type: str = Field(default="Veg", description="'Veg' or 'Non-Veg'")
    shape: str = Field(default="Circle", description="'Circle' or 'Triangle'")
    color: str = Field(default="Green", description="'Green' or 'Brown'")

class IngredientItem(BaseModel):
    name: str
    weight_pct: Optional[float] = None
    is_allergenic: bool = False

class NutritionPanelPer100g(BaseModel):
    energy_kcal: float = 0.0
    protein_g: float = 0.0
    carbohydrates_g: float = 0.0
    total_sugars_g: float = 0.0
    added_sugars_g: float = 0.0
    total_fat_g: float = 0.0
    saturated_fat_g: float = 0.0
    trans_fat_g: float = 0.0
    sodium_mg: float = 0.0

class ProductMetadata(BaseModel):
    product_id: str
    brand_name: str
    product_name: str
    fcs_category_code: str
    country_of_origin: str = "India"
    is_ayush_aahar: bool = False

class GeometryData(BaseModel):
    pdp_area_sq_cm: float = Field(..., gt=0)
    container_type: Optional[str] = "Pouch/Box"

class FormattingData(BaseModel):
    net_quantity_font_height_mm: float = Field(..., gt=0)
    general_font_height_mm: float = Field(default=1.5, gt=0)

class LicensingData(BaseModel):
    fssai_license_number: str

class AllergensData(BaseModel):
    contains: List[str] = []
    is_bolded: bool = False
    may_contain_statement: Optional[str] = None

class ExportCertifications(BaseModel):
    is_export_consignment: bool = False
    eic: Optional[Dict[str, Any]] = None
    apeda: Optional[Dict[str, Any]] = None
    mpeda: Optional[Dict[str, Any]] = None
    spices_board: Optional[Dict[str, Any]] = None

class ImportData(BaseModel):
    is_imported_commodity: bool = False
    aqcs_sip_number: Optional[str] = None
    dppqs_phytosanitary_cert_no: Optional[str] = None

class ProductAuditPayload(BaseModel):
    product_metadata: ProductMetadata
    geometry: GeometryData
    formatting: FormattingData
    licensing: LicensingData
    symbols: Dict[str, Any] = {"veg_non_veg": VegNonVegSymbol()}
    ingredients_panel: Dict[str, Any] = {"header_text": "Ingredients:", "ingredient_list": []}
    allergens: AllergensData = AllergensData()
    nutritional_information: Dict[str, NutritionPanelPer100g]
    traceability_and_legal: Dict[str, Any] = {"unit_sale_price": "Rs. 1.00 / g"}
    recipe_formulation: Optional[Dict[str, Any]] = None
    certifications: Optional[Dict[str, Any]] = None
    export: Optional[ExportCertifications] = None
    import_meta: Optional[ImportData] = None
    laboratory: Optional[Dict[str, Any]] = None
    claims_and_text: Dict[str, List[str]] = {"claims": []}
