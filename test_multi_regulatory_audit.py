import sys
import io
import json
import requests
from local_data.schemas import (
    CompleteProductFormPayload,
    ProductMetadata,
    GeometryAndPackaging,
    VegNonVegSymbol,
    LicensingAndCertifications,
    BisCert,
    AgmarkCert,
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

# UTF-8 Encoding
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

OLLAMA_BASE_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "fssai-model"

def run_all_india_regulatory_audit():
    print("=" * 80)
    print("🇮🇳 ALL-INDIA MULTI-AUTHORITY REGULATORY AUDIT SUITE")
    print("   Evaluating 10 Indian Apex Regulatory Authorities:")
    print("   1. FSSAI             2. Legal Metrology (LMPC)    3. BIS (ISI)")
    print("   4. AGMARK            5. AYUSH (Ayush Aahar)       6. EIC (Export Inspection)")
    print("   7. APEDA (Organic)   8. Spices Board              9. CPCB (Plastic / EPR)")
    print("   10. Consumer Protection (CCPA - Dark Patterns / Misleading Claims)")
    print("=" * 80)

    # ------------------------------------------------------------------------
    # Test Cases Across Different Regulatory Bodies
    # ------------------------------------------------------------------------
    test_cases = [
        {
            "category": "FSSAI + Legal Metrology (LMPC)",
            "product": "Alphonso Mango Nectar (PDP 650 sq cm)",
            "payload": CompleteProductFormPayload(
                product_metadata=ProductMetadata(
                    product_id="SKU-FSS-01",
                    product_name="Real Alphonso Mango Nectar",
                    fcs_category_code="14.1.4",
                    is_proprietary_food=True
                ),
                geometry=GeometryAndPackaging(
                    pdp_area_sq_cm=650.0,
                    total_surface_area_sq_cm=1200.0,
                    net_quantity_font_height_mm=2.5, # LMPC violation (needs 6.0mm)
                    general_font_height_mm=1.0       # FSSAI violation (needs 3.0mm)
                ),
                symbols=VegNonVegSymbol(type="Veg", shape="Circle", color="Green", size_mm=4.0, is_on_pdp=True),
                licensing=LicensingAndCertifications(fssai_license_number="10012011000123"),
                ingredients_panel=IngredientsPanel(
                    ingredient_list=[
                        IngredientItem(name="Water", incoming_weight_pct=60.0),
                        IngredientItem(name="Mango Pulp", incoming_weight_pct=40.0)
                    ]
                ),
                nutritional_information=NutritionalInformation(
                    per_100g_or_100ml=Per100gOr100ml(
                        energy_kcal=250.0, protein_g=10.0, carbohydrates_g=60.0,
                        total_sugars_g=45.0, added_sugars_g=40.0, total_fat_g=0.0,
                        saturated_fat_g=0.0, trans_fat_g=0.0, sodium_mg=50.0
                    )
                ),
                traceability_and_legal=TraceabilityAndLegal(
                    net_quantity="500 ml", mrp_inr=80.0, unit_sale_price=None, # LMPC USP missing
                    batch_number="B-101", date_of_manufacture="08/2026",
                    manufacturer_details=ManufacturerDetails(name="Pure Bev Ltd", address="Plot 1", pincode="560001"),
                    consumer_care=ConsumerCare(contact_no="1800111222", email="care@bev.com")
                ),
                claims_and_marketing=ClaimsAndMarketing(claims=["Health Drink & Energy Booster"])
            )
        },
        {
            "category": "BIS (Bureau of Indian Standards Mandatory ISI)",
            "product": "Packaged Natural Mineral Water (FCS 14.1.1)",
            "payload": CompleteProductFormPayload(
                product_metadata=ProductMetadata(
                    product_id="SKU-BIS-02",
                    product_name="Himalayan Spring Mineral Water",
                    fcs_category_code="14.1.1" # Mandatory ISI standard (IS 13428 / IS 14543)
                ),
                geometry=GeometryAndPackaging(pdp_area_sq_cm=150.0, total_surface_area_sq_cm=300.0, net_quantity_font_height_mm=3.0, general_font_height_mm=2.0),
                symbols=VegNonVegSymbol(type="Veg", shape="Circle", color="Green", size_mm=3.0, is_on_pdp=True),
                licensing=LicensingAndCertifications(
                    fssai_license_number="10012011000124",
                    bis=BisCert(has_isi_mark=False, cml_number=None) # BIS VIOLATION: Missing mandatory ISI & CML
                ),
                ingredients_panel=IngredientsPanel(ingredient_list=[IngredientItem(name="Mineral Water", incoming_weight_pct=100.0)]),
                nutritional_information=NutritionalInformation(
                    per_100g_or_100ml=Per100gOr100ml(
                        energy_kcal=0.0, protein_g=0.0, carbohydrates_g=0.0,
                        total_sugars_g=0.0, added_sugars_g=0.0, total_fat_g=0.0,
                        saturated_fat_g=0.0, trans_fat_g=0.0, sodium_mg=1.0
                    )
                ),
                traceability_and_legal=TraceabilityAndLegal(
                    net_quantity="1000 ml", mrp_inr=20.0, unit_sale_price="Rs. 0.02 / ml",
                    batch_number="B-102", date_of_manufacture="08/2026",
                    manufacturer_details=ManufacturerDetails(name="Himalaya Waters", address="Plot 2", pincode="171001"),
                    consumer_care=ConsumerCare(contact_no="1800111223", email="care@himalaya.com")
                )
            )
        },
        {
            "category": "AGMARK (Purity & Grading)",
            "product": "Special Grade Cow Ghee (FCS 02.0)",
            "payload": CompleteProductFormPayload(
                product_metadata=ProductMetadata(
                    product_id="SKU-AGM-03",
                    product_name="Pure Desi Cow Ghee",
                    fcs_category_code="02.0" # Fats and oils
                ),
                geometry=GeometryAndPackaging(pdp_area_sq_cm=250.0, total_surface_area_sq_cm=500.0, net_quantity_font_height_mm=4.0, general_font_height_mm=2.5),
                symbols=VegNonVegSymbol(type="Veg", shape="Circle", color="Green", size_mm=4.0, is_on_pdp=True),
                licensing=LicensingAndCertifications(
                    fssai_license_number="10012011000125",
                    agmark=AgmarkCert(grade="Special", ca_number="CA-9921", has_replica_logo=True)
                ),
                recipe_formulation={"rm_value": 25.5}, # AGMARK VIOLATION: RM value 25.5 < statutory min 28.0
                ingredients_panel=IngredientsPanel(ingredient_list=[IngredientItem(name="Milk Fat (Ghee)", incoming_weight_pct=100.0)]),
                nutritional_information=NutritionalInformation(
                    per_100g_or_100ml=Per100gOr100ml(
                        energy_kcal=900.0, protein_g=0.0, carbohydrates_g=0.0,
                        total_sugars_g=0.0, added_sugars_g=0.0, total_fat_g=100.0,
                        saturated_fat_g=65.0, trans_fat_g=1.5, sodium_mg=0.0
                    )
                ),
                traceability_and_legal=TraceabilityAndLegal(
                    net_quantity="500 g", mrp_inr=350.0, unit_sale_price="Rs. 0.70 / g",
                    batch_number="B-103", date_of_manufacture="08/2026",
                    manufacturer_details=ManufacturerDetails(name="Agro Farm Ltd", address="Plot 3", pincode="380001"),
                    consumer_care=ConsumerCare(contact_no="1800111224", email="care@agro.com")
                )
            )
        },
        {
            "category": "AYUSH (Ayush Aahar Statutory Logo)",
            "product": "Chyawanprash Formulation (FCS-AYU-01)",
            "payload": CompleteProductFormPayload(
                product_metadata=ProductMetadata(
                    product_id="SKU-AYU-04",
                    product_name="Classical Chyawanprash Aahar",
                    fcs_category_code="FCS-AYU-01" # Ayush Aahar Category
                ),
                geometry=GeometryAndPackaging(pdp_area_sq_cm=300.0, total_surface_area_sq_cm=600.0, net_quantity_font_height_mm=4.0, general_font_height_mm=2.5),
                symbols=VegNonVegSymbol(type="Veg", shape="Circle", color="Green", size_mm=4.0, is_on_pdp=True),
                licensing=LicensingAndCertifications(
                    fssai_license_number="10012011000126",
                    ayush_license_number="AYU-1082",
                    has_ayush_aahar_logo=False # AYUSH VIOLATION: Missing Ayush Aahar Logo
                ),
                ingredients_panel=IngredientsPanel(ingredient_list=[IngredientItem(name="Amla", incoming_weight_pct=50.0), IngredientItem(name="Honey", incoming_weight_pct=20.0)]),
                nutritional_information=NutritionalInformation(
                    per_100g_or_100ml=Per100gOr100ml(
                        energy_kcal=320.0, protein_g=1.5, carbohydrates_g=78.0,
                        total_sugars_g=60.0, added_sugars_g=40.0, total_fat_g=0.5,
                        saturated_fat_g=0.1, trans_fat_g=0.0, sodium_mg=15.0
                    )
                ),
                traceability_and_legal=TraceabilityAndLegal(
                    net_quantity="500 g", mrp_inr=220.0, unit_sale_price="Rs. 0.44 / g",
                    batch_number="B-104", date_of_manufacture="08/2026",
                    manufacturer_details=ManufacturerDetails(name="Ayur Vedic Herbals", address="Plot 4", pincode="249401"),
                    consumer_care=ConsumerCare(contact_no="1800111225", email="care@ayur.com")
                )
            )
        }
    ]

    engine = StatutoryAuditEngine()

    for idx, tc in enumerate(test_cases, 1):
        print(f"\n[{idx}/4] AUDITING DOMAIN: {tc['category']}")
        print(f"     Product: {tc['product']}")
        print("     " + "-" * 60)
        
        # 1. Deterministic Engine Validation
        report = engine.audit_complete_product(tc['payload'])
        print(f"     ⚖️  Deterministic Verdict: {report.overall_verdict} (Score: {report.compliance_score_percentage:.1f}%)")
        print(f"     🏛️  Authorities Evaluated: {', '.join(report.authorities_evaluated)}")
        print(f"     ⚠️  Violations Flagged: {len(report.violations)}")
        for v in report.violations:
            print(f"        • [{v.regulatory_body} - {v.severity}] {v.issue}")
            print(f"          Citation: {v.statutory_citation}")

        # 2. Local LLM Opinion Query for Cross-Authority Legal Clause
        llm_prompt = f"As Principal Indian Food Regulatory Officer, audit this {tc['category']} violation: {report.violations[0].issue if report.violations else 'Fully Compliant'}. State the mandatory statutory compliance rule and citation in 2 sentences."
        try:
            res = requests.post(OLLAMA_BASE_URL, json={"model": MODEL_NAME, "prompt": llm_prompt, "stream": False, "options": {"temperature": 0.1, "num_predict": 120}}, timeout=45)
            if res.status_code == 200:
                print(f"     🤖 Local LLM Advisory:\n        \"{res.json().get('response', '').strip()}\"")
        except Exception as e:
            print(f"     🤖 LLM Query failed: {e}")

    print("\n" + "=" * 80)
    print("✅ COMPLETED ALL-INDIA MULTI-REGULATORY AUDIT TEST")
    print("=" * 80)

if __name__ == "__main__":
    run_all_india_regulatory_audit()
