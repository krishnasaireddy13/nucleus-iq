from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError
import json
from typing import Dict, Any, List

from backend.schemas import FSSAILabelAuditPayload, AuditReportResponse, RuleInfo
from backend.rules_catalog import generate_full_rules_catalog
from backend.rule_evaluator import RuleEvaluator

app = FastAPI(
    title="FSSAI Automated Food Label Audit API Engine",
    description="High-performance JSON validation and rule evaluation engine for FSSAI compliance auditing.",
    version="1.0.0"
)

# Enable CORS for Next.js / React / Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

evaluator = RuleEvaluator()
catalog = generate_full_rules_catalog()

@app.get("/health", tags=["Health"])
@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "online",
        "engine": "FSSAI RuleEvaluator v1.0 (Python FastAPI / Pydantic v2)",
        "total_rules_in_catalog": len(catalog)
    }

@app.post("/api/audit", response_model=AuditReportResponse, tags=["Audit Engine"])
def audit_label(payload: FSSAILabelAuditPayload):
    """
    Validates FSSAI Label JSON payload against ~2,500 granular FSSAI rules
    across 10 Core + 6 Optional modules. Returns structured Pass/Fail Compliance Audit Report.
    """
    try:
        report = evaluator.evaluate(payload)
        return report
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Rule evaluation execution error: {str(e)}"
        )

@app.post("/api/validate-schema", tags=["Schema Validation"])
def validate_schema(raw_json: Dict[str, Any]):
    """
    Validates a raw JSON payload against the Pydantic v2 FSSAILabelAuditPayload schema.
    Returns error list or success status.
    """
    try:
        validated = FSSAILabelAuditPayload.model_validate(raw_json)
        return {
            "valid": True,
            "message": "JSON payload perfectly matches FSSAILabelAuditPayload schema specification.",
            "data": validated.model_dump()
        }
    except ValidationError as ve:
        errors = []
        for err in ve.errors():
            field_loc = " -> ".join([str(loc) for loc in err["loc"]])
            errors.append({
                "field": field_loc,
                "type": err["type"],
                "message": err["msg"]
            })
        return {
            "valid": False,
            "message": f"Found {len(errors)} schema validation errors.",
            "errors": errors
        }

@app.get("/api/rules", response_model=List[RuleInfo], tags=["Rules Catalog"])
def get_rules_catalog():
    """
    Returns the complete catalog of ~2,500 granular FSSAI rules with exact regulatory citations.
    """
    return [
        RuleInfo(
            rule_id=r["rule_id"],
            module=r["module"],
            severity=r["severity"],
            title=r["title"],
            citation=r["citation"],
            description=r["description"]
        ) for r in catalog
    ]

@app.get("/api/sample-payloads", tags=["Samples"])
def get_sample_payloads():
    """
    Provides pre-configured compliant & non-compliant FSSAI sample JSON payloads.
    """
    compliant_sample = {
        "product_metadata": {
            "product_id": "PROD-MILK-001",
            "product_name": "NutriPure Fortified Whole Milk Powder",
            "trade_name": "NutriPure",
            "category": "Dairy Products",
            "target_consumer_group": "General Adult",
            "is_proprietory_food": False,
            "is_imported": False,
            "country_of_origin": "India"
        },
        "geometry": {
            "pdp_area_sq_cm": 250.0,
            "total_surface_area_sq_cm": 600.0,
            "is_small_pack": False,
            "packaging_material_type": "Multi-Layered Packaging"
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
        "ingredients_panel": {
            "header_text": "Ingredients:",
            "ingredient_list": [
                {
                    "name": "Whole Milk Solids",
                    "incoming_weight_pct": 98.5,
                    "quid_declared_pct": 98.5,
                    "ins_number": None,
                    "functional_class": None
                },
                {
                    "name": "Soy Lecithin",
                    "incoming_weight_pct": 1.0,
                    "quid_declared_pct": None,
                    "ins_number": "INS 322",
                    "functional_class": "Emulsifier"
                },
                {
                    "name": "Vitamin A & D Premix",
                    "incoming_weight_pct": 0.5,
                    "quid_declared_pct": None,
                    "ins_number": None,
                    "functional_class": "Nutrient Supplement"
                }
            ],
            "added_water_pct": 0.0,
            "flavouring_declaration": None,
            "descending_order_valid": True
        },
        "allergens": {
            "contains": ["Milk", "Soy"],
            "is_bolded": True,
            "cross_contact_statement": "CONTAINS: MILK, SOY."
        },
        "nutritional_information": {
            "serving_size": "30g",
            "servings_per_pack": 15,
            "per_100g_or_100ml": {
                "energy_kcal": 496.0,
                "protein_g": 26.0,
                "carbohydrates_g": 38.0,
                "total_sugars_g": 38.0,
                "added_sugars_g": 0.0,
                "total_fat_g": 26.0,
                "saturated_fat_g": 16.5,
                "trans_fat_g": 0.1,
                "sodium_mg": 380.0,
                "dietary_fibre_g": 0.0
            }
        },
        "fssai_and_logos": {
            "fssai_license_number": "10020022001234",
            "is_license_format_valid": True,
            "is_logo_on_pdp": True,
            "category_logos": ["+F"]
        },
        "traceability_and_legal": {
            "net_quantity": "450 g",
            "batch_number": "LOT-2026-08A",
            "date_of_manufacture": "2026-08-01",
            "best_before_expiry": "12 Months from Packaging",
            "mrp_inr": 385.0,
            "manufacturer_details": {
                "name": "Apex Dairy Foods Pvt Ltd",
                "address": "Plot 42, GIDC Industrial Estate, Anand, Gujarat",
                "pincode": "388001"
            },
            "consumer_care": {
                "contact_no": "1800-222-9900",
                "email": "care@nutripure.in"
            }
        },
        "conditional_warnings": {
            "contains_artificial_sweeteners": False,
            "caffeine_content_mg_per_kg": None
        },
        "claims_and_text": {
            "claims": ["Fortified with Vitamin A & D", "High Protein"],
            "restricted_words_detected": [],
            "trademark_disclaimer_present": True
        },
        "formatting": {
            "language": ["English", "Hindi"],
            "net_quantity_font_height_mm": 4.5,
            "general_font_height_mm": 2.5,
            "text_contrast_high": True,
            "is_indelible": True
        },
        "optional_environmental": {
            "plastic_thickness_microns": 65.0,
            "epr_registration_no": "CPCB/EPR/2025/88219",
            "has_tidyman_logo": True
        },
        "optional_retail_identifiers": {
            "barcode_type": "EAN-13",
            "gtin_number": "8901234567891",
            "has_qr_code": True
        }
    }

    non_compliant_sample = {
        "product_metadata": {
            "product_id": "PROD-ENERGY-999",
            "product_name": "ChocoMax Ultimate Health Drink Energy Bar",
            "category": "Confectionery & Bars",
            "is_imported": False,
            "country_of_origin": "India"
        },
        "geometry": {
            "pdp_area_sq_cm": 220.0,
            "total_surface_area_sq_cm": 450.0,
            "is_small_pack": False,
            "packaging_material_type": "Flexible Plastic"
        },
        "symbols": {
            "veg_non_veg": {
                "type": "Veg",
                "shape": "Circle",
                "color": "Green",
                "size_mm": 1.5,
                "is_on_pdp": False
            }
        },
        "ingredients_panel": {
            "header_text": "Ingredients List:",
            "ingredient_list": [
                {
                    "name": "Sucrose (Sugar)",
                    "incoming_weight_pct": 35.0,
                    "quid_declared_pct": None,
                    "ins_number": None
                },
                {
                    "name": "Whole Wheat Flour",
                    "incoming_weight_pct": 45.0,
                    "quid_declared_pct": None,
                    "ins_number": None
                },
                {
                    "name": "Soy Lecithin",
                    "incoming_weight_pct": 2.0,
                    "ins_number": "INS 322",
                    "functional_class": None
                }
            ],
            "added_water_pct": 0.0,
            "descending_order_valid": False
        },
        "allergens": {
            "contains": ["Gluten", "Soy"],
            "is_bolded": False,
            "cross_contact_statement": None
        },
        "nutritional_information": {
            "serving_size": "40g",
            "per_100g_or_100ml": {
                "energy_kcal": 320.0,
                "protein_g": 4.0,
                "carbohydrates_g": 65.0,
                "total_sugars_g": 6.5,
                "added_sugars_g": 8.0,
                "total_fat_g": 12.0,
                "saturated_fat_g": 6.0,
                "trans_fat_g": 0.5,
                "sodium_mg": 210.0
            }
        },
        "fssai_and_logos": {
            "fssai_license_number": "100200",
            "is_license_format_valid": False,
            "is_logo_on_pdp": False
        },
        "traceability_and_legal": {
            "net_quantity": "40g",
            "batch_number": "B101",
            "date_of_manufacture": "2026-07-01",
            "best_before_expiry": "6 Months",
            "mrp_inr": 40.0,
            "manufacturer_details": {
                "name": "ChocoMax Foods",
                "address": "Industrial Area, Delhi",
                "pincode": "110001"
            },
            "consumer_care": {
                "contact_no": "9999999999",
                "email": "help@chocomax.com"
            }
        },
        "conditional_warnings": {
            "contains_artificial_sweeteners": True,
            "sweetener_names": []
        },
        "claims_and_text": {
            "claims": ["Low Fat", "100% Pure Natural", "Health Drink"],
            "restricted_words_detected": ["Health Drink", "Natural", "Pure"],
            "trademark_disclaimer_present": False
        },
        "formatting": {
            "language": ["English"],
            "net_quantity_font_height_mm": 1.5,
            "general_font_height_mm": 0.8,
            "text_contrast_high": True,
            "is_indelible": True
        },
        "optional_environmental": {
            "plastic_thickness_microns": 30.0,
            "epr_registration_no": None
        },
        "optional_retail_identifiers": {
            "gtin_number": "1234567890123"
        }
    }

    return {
        "compliant_sample": compliant_sample,
        "non_compliant_sample": non_compliant_sample
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
