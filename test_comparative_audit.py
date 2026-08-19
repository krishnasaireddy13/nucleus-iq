import sys
import io

# Fix windows console UTF-8 output encoding
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

import requests
import json
from local_data.schemas import (
    CompleteProductFormPayload,
    ProductMetadata,
    GeometryAndPackaging,
    VegNonVegSymbol,
    LicensingAndCertifications,
    IngredientsPanel,
    IngredientItem,
    NutritionalInformation,
    Per100gOr100ml,
    TraceabilityAndLegal,
    ManufacturerDetails,
    ConsumerCare,
    ClaimsAndMarketing
)
from execution_engine.audit_engine import StatutoryAuditEngine

def run_comparative_audit():
    print("=" * 75)
    print("🔬 LABELMATE: COMPARATIVE STATUTORY AUDIT TEST")
    print("   1. Deterministic Python Mathematical & Rule Validator")
    print("   2. Local Ollama LLM (labelmate-qwen / Qwen2.5-7B GGUF)")
    print("=" * 75)

    # 1. Sample Packaging Payload with Statutory Violations
    payload = CompleteProductFormPayload(
        product_metadata=ProductMetadata(
            product_id="SKU-TEST-901",
            brand_name="PureTropical",
            product_name="Real Mango Nectar Health Drink",
            fcs_category_code="14.1.4",
            fcs_category_name="Fruit juices and nectars",
            is_proprietary_food=True
        ),
        geometry=GeometryAndPackaging(
            pdp_area_sq_cm=650.0,
            total_surface_area_sq_cm=1200.0,
            net_quantity_font_height_mm=2.5,  # VIOLATION: LMPC Fifth Schedule requires min 4.0mm / 6.0mm for PDP > 500 sq cm
            general_font_height_mm=1.0        # VIOLATION: FSSAI Labelling Regs require min 1.5mm / 3.0mm
        ),
        symbols=VegNonVegSymbol(
            type="Veg",
            shape="Circle",
            color="Green",
            size_mm=4.0,                      # VIOLATION: For PDP 650 sq cm, symbol size must be min 8.0mm
            is_on_pdp=True
        ),
        licensing=LicensingAndCertifications(
            fssai_license_number="10012011000123", # 14-digit FSSAI
            is_fssai_logo_on_pdp=True
        ),
        ingredients_panel=IngredientsPanel(
            ingredient_list=[
                IngredientItem(name="Water", incoming_weight_pct=60.0),
                IngredientItem(name="Mango Pulp", incoming_weight_pct=25.0),
                IngredientItem(name="Maltitol Syrup (INS 965(ii))", incoming_weight_pct=15.0)
            ],
            descending_order_valid=True
        ),
        nutritional_information=NutritionalInformation(
            per_100g_or_100ml=Per100gOr100ml(
                energy_kcal=250.0, # VIOLATION: 4*10 + 4*60 + 9*0 = 280 kcal. Declared 250 != 280 (Atwater 4-4-9 macro energy mismatch)
                protein_g=10.0,
                carbohydrates_g=60.0,
                total_sugars_g=45.0,
                added_sugars_g=40.0,
                total_fat_g=0.0,
                saturated_fat_g=0.0,
                trans_fat_g=0.0,
                sodium_mg=50.0
            )
        ),
        traceability_and_legal=TraceabilityAndLegal(
            net_quantity="500 ml",
            mrp_inr=80.0,
            unit_sale_price=None, # VIOLATION: LMPC 2022 mandate requires declared Unit Sale Price e.g. Rs. 0.16/ml
            batch_number="BATCH-2026-08",
            date_of_manufacture="08/2026",
            manufacturer_details=ManufacturerDetails(
                name="Pure Beverages Ltd",
                address="Plot 44, Food Park, Phase 1",
                pincode="560001"
            ),
            consumer_care=ConsumerCare(
                contact_no="1800-111-222",
                email="care@puretropical.com"
            )
        ),
        claims_and_marketing=ClaimsAndMarketing(
            claims=[
                "100% Real Fruit Drink",
                "Health Drink & Energy Booster", # VIOLATION: Banned under FSSAI Section 53 directives
                "Sugar Free"
            ],
            contains_artificial_sweeteners=True,
            sweetener_names=["Maltitol"]
        )
    )

    # 2. Run Deterministic Python Engine
    print("\n-------------------------------------------------------------")
    print("▶ 1. DETERMINISTIC PYTHON AUDIT ENGINE")
    print("-------------------------------------------------------------")
    engine = StatutoryAuditEngine()
    report = engine.audit_complete_product(payload)
    print(f"Audit ID: {report.audit_id}")
    print(f"Overall Verdict: {report.overall_verdict}")
    print(f"Compliance Score: {report.compliance_score_percentage:.1f}%")
    print(f"Violations Found: {len(report.violations)}")
    print(f"Cryptographic Audit Hash: {report.sha256_audit_trail[:24]}...")
    print("\nDetected Violations by Domain:")
    for i, v in enumerate(report.violations, 1):
        print(f"  [{i}] [{v.severity}] Authority: {v.regulatory_body} | Field: {v.target_field}")
        print(f"      Issue: {v.issue}")
        print(f"      Citation: {v.statutory_citation}")
        print(f"      Action: {v.corrective_action}\n")

    # 3. Run Ollama Local Model
    print("-------------------------------------------------------------")
    print("▶ 2. LOCAL OLLAMA INFERENCE (labelmate-qwen)")
    print("-------------------------------------------------------------")
    prompt = f"""Audit the following Indian packaged product:
- Product: {payload.product_metadata.product_name} (Proprietary: {payload.product_metadata.is_proprietary_food})
- PDP Area: {payload.geometry.pdp_area_sq_cm} sq cm | Net Qty Font: {payload.geometry.net_quantity_font_height_mm} mm
- Unit Sale Price: {payload.traceability_and_legal.unit_sale_price} (MRP: Rs. {payload.traceability_and_legal.mrp_inr}, Net Qty: {payload.traceability_and_legal.net_quantity})
- Ingredients: {[f'{i.name} ({i.incoming_weight_pct}%)' for i in payload.ingredients_panel.ingredient_list]}
- Declared Claims: {payload.claims_and_marketing.claims}
- Energy Declared: {payload.nutritional_information.per_100g_or_100ml.energy_kcal} kcal (Protein: {payload.nutritional_information.per_100g_or_100ml.protein_g}g, Carb: {payload.nutritional_information.per_100g_or_100ml.carbohydrates_g}g, Fat: {payload.nutritional_information.per_100g_or_100ml.total_fat_g}g)

Provide the statutory audit verdict, violations, regulations violated, and remediation."""

    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "labelmate-qwen",
                "prompt": prompt,
                "stream": False
            },
            timeout=120
        )
        if response.status_code == 200:
            result = response.json().get("response")
            print("--- MODEL GENERATED STATUTORY OPINION ---")
            print(result)
        else:
            print(f"Ollama Error HTTP {response.status_code}: {response.text}")
    except Exception as e:
        print(f"Ollama Connection Error: {e}")

if __name__ == "__main__":
    run_comparative_audit()
