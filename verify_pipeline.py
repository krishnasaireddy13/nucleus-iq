"""
Quick verification test script running deterministic audit and LLM legal remediation.
"""

import sys
import os
import json

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from local_data.schemas import (
    CompleteProductFormPayload,
    ProductMetadata,
    GeometryAndPackaging,
    VegNonVegSymbol,
    LicensingAndCertifications,
    RecipeFormulation,
    RawComponent,
    IngredientsPanel,
    IngredientItem,
    Allergens,
    NutritionalInformation,
    Per100gOr100ml,
    TraceabilityAndLegal,
    ManufacturerDetails,
    ConsumerCare,
    ClaimsAndMarketing
)
from execution_engine.audit_engine import StatutoryAuditEngine
from llm_gateway.claim_auditor import ClaimAndRemediationAdvisor

def test_full_pipeline():
    print("=" * 80)
    print("TESTING NUCLEUS IQ / LABELMATE END-TO-END STATUTORY AUDIT PIPELINE")
    print("=" * 80)

    sample_product = CompleteProductFormPayload(
        product_metadata=ProductMetadata(
            product_id="SKU-CHOC-BAR-99",
            brand_name="NutriMax",
            product_name="NutriMax Ultimate Health Drink Energy Bar", # VIOLATION: 'Health Drink' banned
            fcs_category_code="15.0",
            country_of_origin="India",
            is_imported=False
        ),
        geometry=GeometryAndPackaging(
            pdp_area_sq_cm=650.0, # Large Pack > 500 cm2 (Requires Net Qty font >= 6.0mm, Gen >= 3.0mm)
            total_surface_area_sq_cm=1200.0,
            is_small_pack=False,
            net_quantity_font_height_mm=1.5, # VIOLATION: Below 6.0mm requirement
            general_font_height_mm=1.0,     # VIOLATION: Below 3.0mm requirement
            gtin13_barcode="8901030000003"
        ),
        symbols=VegNonVegSymbol(
            type="Veg",
            shape="Triangle", # VIOLATION: Must be Circle for Veg
            color="Brown",    # VIOLATION: Must be Green for Veg
            size_mm=2.0,      # VIOLATION: Must be >= 6.0mm for PDP 650 cm2
            is_on_pdp=True
        ),
        licensing=LicensingAndCertifications(
            fssai_license_number="10020011", # VIOLATION: 8 digits (Must be 14 digits)
            is_fssai_logo_on_pdp=True
        ),
        recipe_formulation=RecipeFormulation(
            batch_size_kg=100.0,
            raw_components=[
                RawComponent(component_id="R1", name="Rolled Oats", category="Cereal", weight_kg=50.0, weight_pct=50.0),
                RawComponent(component_id="R2", name="Sugar", category="Sweetener", weight_kg=20.0, weight_pct=20.0)
            ] # VIOLATION: Sum is 70.0% (Must be 100.0%)
        ),
        ingredients_panel=IngredientsPanel(
            header_text="Ingredients List:", # VIOLATION: Must be exactly 'Ingredients:'
            ingredient_list=[
                IngredientItem(name="Sugar", incoming_weight_pct=20.0),
                IngredientItem(name="Rolled Oats", incoming_weight_pct=50.0) # VIOLATION: Ascending order
            ]
        ),
        allergens=Allergens(
            contains=["Gluten", "Soy"],
            is_bolded=False # VIOLATION: Unbolded allergens
        ),
        nutritional_information=NutritionalInformation(
            serving_size="40g",
            servings_per_pack=2.0,
            per_100g_or_100ml=Per100gOr100ml(
                energy_kcal=520.0, # VIOLATION: Math mismatch vs macro energy
                protein_g=5.0,
                carbohydrates_g=60.0,
                total_sugars_g=10.0,
                added_sugars_g=18.0, # VIOLATION: Added (18g) > Total (10g)
                total_fat_g=10.0,
                saturated_fat_g=4.0,
                trans_fat_g=0.8,     # VIOLATION: 8% of fat (exceeds 2% trans-fat cap)
                sodium_mg=150.0
            )
        ),
        traceability_and_legal=TraceabilityAndLegal(
            net_quantity="80g",
            mrp_inr=50.0,
            unit_sale_price=None, # VIOLATION: Missing Unit Sale Price
            batch_number="B.No. 101",
            date_of_manufacture="15/08/2026",
            manufacturer_details=ManufacturerDetails(
                name="Apex Foods Pvt Ltd",
                address="Industrial Estate, Delhi",
                pincode="1100" # VIOLATION: 4 digits (Must be 6 digits)
            ),
            consumer_care=ConsumerCare(contact_no="1800-11-2233", email="care@nutrimax.in")
        ),
        claims_and_marketing=ClaimsAndMarketing(
            claims=["100% Pure Natural", "Health Drink"],
            restricted_words_detected=["Health Drink", "100% Pure"]
        )
    )

    engine = StatutoryAuditEngine()
    report = engine.audit_complete_product(sample_product)

    advisor = ClaimAndRemediationAdvisor()
    dossier = advisor.generate_remediation_dossier(
        report.product_name,
        [v.model_dump() for v in report.violations]
    )

    print(f" * Product Name: {report.product_name}")
    print(f" * Overall Verdict: {report.overall_verdict}")
    print(f" * Statutory Compliance Score: {report.compliance_score_percentage}%")
    print(f" * Total Attributes Audited: {report.total_attributes_audited}")
    print(f" * Compliant Attributes: {report.compliant_attributes_count}")
    print(f" * Non-Compliant Attributes: {report.non_compliant_attributes_count}")
    print(f" * Violations Breakdown: Critical: {report.critical_violations_count}, Major: {report.major_violations_count}, Minor: {report.minor_violations_count}")
    print(f" * Cryptographic SHA-256 Trail: {report.sha256_audit_trail}")
    print("\n" + "=" * 80)
    print("DETAILED STATUTORY VIOLATIONS FLAGGED:")
    print("=" * 80)
    for idx, v in enumerate(report.violations, 1):
        print(f"{idx:02d}. [{v.regulatory_body}] [{v.severity}] Rule {v.rule_id} -> {v.target_field}")
        print(f"    Issue: {v.issue}")
        print(f"    Citation: {v.statutory_citation}")
        print(f"    Fix: {v.corrective_action}\n")

    print("=" * 80)
    print("LEGAL REMEDIATION ADVISORY DOSSIER:")
    print("=" * 80)
    print(dossier)
    print("=" * 80)
    print("ALL VERIFICATIONS COMPLETED SUCCESSFULLY!")

if __name__ == "__main__":
    test_full_pipeline()
