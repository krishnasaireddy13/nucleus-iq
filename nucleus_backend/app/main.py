from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any, List

from app.schemas import FSSAILabelAuditPayload, AuditReportResponse, RuleInfo
from app.catalog import (
    get_all_rules, sync_in_memory_rules, auto_load_on_startup,
    get_all_attributes, get_all_modules, get_all_fcs, get_all_mpl
)
from app.evaluator import RuleEvaluator

app = FastAPI(
    title="Nucleus IQ — FSSAI Food Regulatory & Label Audit API",
    description="High-performance compliance engine evaluating labels against statutory FSSAI rules.",
    version="3.0.0"
)

# Enable CORS for web frontends
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

evaluator = RuleEvaluator()

@app.on_event("startup")
def startup_event():
    """Auto-loads active FSSAI rules from Excel database into memory on boot."""
    auto_load_on_startup()

@app.get("/health", tags=["Health"])
@app.get("/api/health", tags=["Health"])
def health_check():
    """Returns engine online status and counts of loaded reference entities."""
    return {
        "status": "online",
        "engine": "Nucleus IQ Automated Rule Evaluator v3.0",
        "total_active_rules": len(get_all_rules()),
        "total_attributes": len(get_all_attributes()),
        "total_fcs_categories": len(get_all_fcs()),
        "total_compliance_modules": len(get_all_modules()),
        "total_additive_mpl_standards": len(get_all_mpl())
    }

@app.post("/api/audit", response_model=AuditReportResponse, tags=["Audit Engine"])
def audit_label(payload: FSSAILabelAuditPayload):
    """Audits product label JSON data against loaded statutory rules."""
    try:
        return evaluator.evaluate(payload)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Rule evaluation error: {str(e)}"
        )

@app.post("/api/rules/sync", tags=["Rules Management"])
def sync_rules(rules: List[Dict[str, Any]]):
    """Directly uploads or updates the in-memory rules catalog."""
    count = sync_in_memory_rules(rules)
    return {
        "status": "success",
        "message": f"Successfully synchronized {count} active rules into Nucleus IQ engine."
    }

@app.get("/api/rules", response_model=List[RuleInfo], tags=["Rules Management"])
def get_rules_catalog():
    """Returns all active rules in the engine."""
    rules = get_all_rules()
    return [
        RuleInfo(
            rule_id=r["rule_id"],
            module_id=r["module_id"],
            checklist_category=r["checklist_category"],
            attribute_id=r["attribute_id"],
            severity=r["severity"],
            target_field=r["target_field"],
            statutory_requirement=r["statutory_requirement"],
            regulation_reference=r["regulation_reference"],
            validation_check=r["validation_check"]
        ) for r in rules
    ]

@app.get("/api/reference/attributes", tags=["Reference Catalog"])
def get_attributes():
    """Returns all 114 label attribute definitions."""
    return get_all_attributes()

@app.get("/api/reference/categories", tags=["Reference Catalog"])
def get_fcs_categories():
    """Returns all 59 FSSAI Food Categorization System (FCS) categories."""
    return get_all_fcs()

@app.get("/api/reference/modules", tags=["Reference Catalog"])
def get_modules():
    """Returns all 30 compliance audit modules."""
    return get_all_modules()

@app.get("/api/sample-payload", tags=["Samples"])
def get_sample_payload():
    """Provides a pre-configured, valid FSSAI label JSON sample."""
    return {
        "product_metadata": {
            "product_id": "SKU-MILK-001",
            "brand_name": "NutriPure",
            "product_name": "Almond Flavoured Fortified Whole Milk",
            "product_description": "Sterilized flavoured milk with real badam bits",
            "fcs_category_code": "01.1.2",
            "fcs_category_name": "Dairy-Based Drinks & Flavoured Milk",
            "product_variant": "Badam",
            "fop_statement": "Real Badam Flavoured Milk",
            "characterising_ingredient": "Almond",
            "standard_id": "FSS-DAIRY-004",
            "is_proprietary_food": False,
            "is_imported": False,
            "country_of_origin": "India",
            "target_consumer_group": "General Adult",
            "trade_name": "NutriPure"
        },
        "geometry": {
            "pdp_area_sq_cm": 250.0,
            "total_surface_area_sq_cm": 600.0,
            "is_small_pack": False,
            "packaging_material_type": "Rigid PET",
            "shape": "Bottle",
            "small_pack_exemption_claimed": False,
            "gtin13_barcode": "8901030999994"
        },
        "symbols": {
            "veg_non_veg": {
                "type": "Veg",
                "shape": "Circle",
                "color": "Green",
                "size_mm": 4.0,
                "is_on_pdp": True
            }
        },
        "recipe_formulation": {
            "batch_size_kg": 100.0,
            "basis": "incoming_raw_weight",
            "raw_components": [
                {"component_id": "RAW-01", "name": "Toned Milk", "category": "Dairy", "weight_kg": 85.0, "weight_pct": 85.0, "is_compound": False, "sub_ingredients": [], "allergens": ["Milk"]},
                {"component_id": "RAW-02", "name": "Sugar", "category": "Sweetener", "weight_kg": 8.0, "weight_pct": 8.0, "is_compound": False, "sub_ingredients": [], "allergens": []},
                {"component_id": "RAW-03", "name": "Almond Bits", "category": "Nut", "weight_kg": 5.0, "weight_pct": 5.0, "is_compound": False, "sub_ingredients": [], "allergens": ["Tree Nuts (Almond)"]},
                {"component_id": "RAW-04", "name": "Soy Lecithin", "category": "Additive", "weight_kg": 2.0, "weight_pct": 2.0, "is_compound": True, "sub_ingredients": [
                    {"name": "Lecithin", "ins_number": "322", "functional_class": "Emulsifier", "ppm_in_batch": 10000}
                ], "allergens": ["Soy"]}
            ],
            "added_water_kg": 0.0,
            "water_retention_loss_pct": 0.0,
            "processing_aids": [],
            "reconciled": True,
            "yield_factor": 1.0
        },
        "ingredients_panel": {
            "header_text": "Ingredients:",
            "ingredient_list": [
                {"name": "Toned Milk", "incoming_weight_pct": 85.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
                {"name": "Sugar", "incoming_weight_pct": 8.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
                {"name": "Almond Bits", "incoming_weight_pct": 5.0, "quid_declared_pct": 5.0, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
                {"name": "Soy Lecithin (INS 322)", "incoming_weight_pct": 2.0, "quid_declared_pct": None, "ins_number": "322", "functional_class": "Emulsifier", "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None}
            ],
            "added_water_pct": 0.0,
            "flavouring_declaration": "Nature-Identical Flavouring Substances",
            "descending_order_valid": True
        },
        "allergens": {
            "contains": ["Milk", "Tree Nuts (Almond)", "Soy"],
            "is_bolded": True,
            "may_contain_statement": "May contain peanuts",
            "gluten_ppm": 0.0,
            "is_lactose_free": False,
            "sulfite_ppm": 0.0,
            "tree_nut_varieties": ["Almond"],
            "gluten_cereal_type": None,
            "separate_box_present": True,
            "risk_audit_passed": True
        },
        "nutritional_information": {
            "heading": "Nutritional Information",
            "nutrition_basis": "per 100 ml",
            "serving_size": "200 ml",
            "servings_per_pack": 1.0,
            "per_100g_or_100ml": {
                "energy_kcal": 82.0,
                "protein_g": 3.1,
                "carbohydrates_g": 10.5,
                "total_sugars_g": 10.0,
                "added_sugars_g": 5.0,
                "total_fat_g": 3.0,
                "saturated_fat_g": 1.8,
                "trans_fat_g": 0.05,
                "sodium_mg": 45.0
            },
            "per_serving_rda_pct": {
                "energy_pct": 8.2,
                "added_sugars_pct": 20.0,
                "total_fat_pct": 9.0,
                "sodium_pct": 4.5
            }
        },
        "fssai_and_logos": {
            "fssai_license_number": "10020011000123",
            "is_logo_on_pdp": True,
            "category_logos": ["+F"],
            "is_organic": False,
            "is_vegan": False
        },
        "traceability_and_legal": {
            "net_quantity": "200",
            "net_quantity_unit": "ml",
            "mrp_inr": 35.0,
            "unit_sale_price": "Rs 0.175 / ml",
            "batch_number": "B.No. NUC-2026-88",
            "date_of_manufacture": "15/08/2026",
            "date_of_packaging": "15/08/2026",
            "best_before": "180 days from packaging",
            "expiry_date": "11/02/2027",
            "manufacturer_details": {
                "name": "Apex Dairy Foods Pvt Ltd",
                "address": "Plot 42, GIDC Food Zone, Anand, Gujarat",
                "pincode": "388001"
            },
            "consumer_care": {
                "contact_no": "1800-222-9900",
                "email": "care@nutripure.in"
            }
        },
        "instructions": {
            "storage_instructions": "Store in a cool, dry place. Refrigerate after opening.",
            "directions_for_use": "Shake well before drinking. Serve chilled."
        },
        "claims_and_text": {
            "claims": ["High Protein", "Fortified with Vitamin A & D"],
            "restricted_words_detected": [],
            "trademark_disclaimer_present": True
        },
        "conditional_warnings": {
            "contains_artificial_sweeteners": False,
            "sweetener_names": [],
            "caffeine_content_mg_per_kg": None
        },
        "formatting": {
            "language": ["English", "Hindi"],
            "net_quantity_font_height_mm": 4.5,
            "general_font_height_mm": 2.5,
            "text_contrast_high": True,
            "is_indelible": True
        },
        "optional_environmental": {
            "plastic_thickness_microns": 55.0,
            "epr_registration_no": "CPCB/EPR/2026/8912",
            "has_tidyman_logo": True,
            "resin_identification_code": 1
        },
        "optional_retail_identifiers": {
            "barcode_type": "EAN-13",
            "gtin_number": "8901030999994",
            "has_qr_code": True
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
