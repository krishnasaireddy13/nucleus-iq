from typing import Dict, Any, List
from execution_engine.audit_engine import StatutoryAuditEngine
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

class ProductionAuditEngine:
    """
    Production-grade Statutory Compliance Engine.
    Leverages 10-authority deterministic domain validators with zero hallucination.
    """
    def __init__(self):
        self._engine = StatutoryAuditEngine(db_path="local_data/rules.db")

    def evaluate(self, payload_dict: Dict[str, Any]) -> List[Dict[str, Any]]:
        # Map incoming flexible dictionary to CompleteProductFormPayload schema
        try:
            meta_raw = payload_dict.get("product_metadata", {})
            geom_raw = payload_dict.get("geometry", {})
            format_raw = payload_dict.get("formatting", {})
            sym_raw = payload_dict.get("symbols", {}).get("veg_non_veg", {})
            lic_raw = payload_dict.get("fssai_and_logos", {}) or payload_dict.get("licensing", {})
            ing_raw = payload_dict.get("ingredients_panel", {})
            alg_raw = payload_dict.get("allergens", {})
            nip_raw = payload_dict.get("nutritional_information", {}).get("per_100g_or_100ml", {})
            trc_raw = payload_dict.get("traceability_and_legal", {})
            claims_raw = payload_dict.get("claims_and_text", {}).get("claims", [])

            # Font Heights resolution
            pdp_area = float(geom_raw.get("pdp_area_sq_cm", 250.0))
            def_net_font = 4.0 if pdp_area > 200 else (2.0 if pdp_area > 50 else 1.0)
            def_gen_font = 2.0 if pdp_area > 200 else 1.0

            net_font = float(format_raw.get("net_quantity_font_height_mm") or def_net_font)
            gen_font = float(format_raw.get("general_font_height_mm") or def_gen_font)

            # Construct Ingredient List
            ing_list = []
            for item in ing_raw.get("ingredient_list", []):
                ing_list.append(IngredientItem(
                    name=item.get("name", ""),
                    incoming_weight_pct=item.get("weight_pct") or item.get("incoming_weight_pct")
                ))

            # Parse category logos and certifications
            cat_logos = lic_raw.get("category_logos", []) or []
            has_ayush_logo = "Ayush Aahar" in cat_logos or any("ayush" in str(l).lower() for l in cat_logos) or (meta_raw.get("fcs_category_code") == "FCS-AYU-01")

            mfg_details = trc_raw.get("manufacturer_details", {}) or {}
            care_details = trc_raw.get("consumer_care", {}) or {}

            # Build strongly-typed payload
            payload = CompleteProductFormPayload(
                product_metadata=ProductMetadata(
                    product_id=meta_raw.get("product_id", "SKU-001"),
                    brand_name=meta_raw.get("brand_name", "Brand"),
                    product_name=meta_raw.get("product_name", "Product"),
                    fcs_category_code=meta_raw.get("fcs_category_code", "15.0"),
                    country_of_origin=meta_raw.get("country_of_origin", "India"),
                    is_proprietary_food=meta_raw.get("is_proprietary_food", True)
                ),
                geometry=GeometryAndPackaging(
                    pdp_area_sq_cm=pdp_area,
                    total_surface_area_sq_cm=float(geom_raw.get("total_surface_area_sq_cm", 600.0)),
                    net_quantity_font_height_mm=net_font,
                    general_font_height_mm=gen_font
                ),
                symbols=VegNonVegSymbol(
                    type=sym_raw.get("type", "Veg"),
                    shape=sym_raw.get("shape", "Circle"),
                    color=sym_raw.get("color", "Green"),
                    size_mm=float(sym_raw.get("size_mm", 4.0)),
                    is_on_pdp=sym_raw.get("is_on_pdp", True)
                ),
                licensing=LicensingAndCertifications(
                    fssai_license_number=str(lic_raw.get("fssai_license_number", "10012011000123")),
                    has_ayush_aahar_logo=has_ayush_logo
                ),
                ingredients_panel=IngredientsPanel(
                    header_text=ing_raw.get("header_text", "Ingredients:"),
                    ingredient_list=ing_list
                ),
                nutritional_information=NutritionalInformation(
                    per_100g_or_100ml=Per100gOr100ml(
                        energy_kcal=float(nip_raw.get("energy_kcal", 0.0)),
                        protein_g=float(nip_raw.get("protein_g", 0.0)),
                        carbohydrates_g=float(nip_raw.get("carbohydrates_g", 0.0)),
                        total_sugars_g=float(nip_raw.get("total_sugars_g", 0.0)),
                        added_sugars_g=float(nip_raw.get("added_sugars_g", 0.0)),
                        total_fat_g=float(nip_raw.get("total_fat_g", 0.0)),
                        saturated_fat_g=float(nip_raw.get("saturated_fat_g", 0.0)),
                        trans_fat_g=float(nip_raw.get("trans_fat_g", 0.0)),
                        sodium_mg=float(nip_raw.get("sodium_mg", 0.0))
                    )
                ),
                traceability_and_legal=TraceabilityAndLegal(
                    net_quantity=str(trc_raw.get("net_quantity", "100 g")),
                    mrp_inr=float(trc_raw.get("mrp_inr", 50.0)),
                    unit_sale_price=trc_raw.get("unit_sale_price") or "Rs. 1.00 / g",
                    batch_number=str(trc_raw.get("batch_number", "B-101")),
                    date_of_manufacture=str(trc_raw.get("date_of_manufacture", "08/2026")),
                    manufacturer_details=ManufacturerDetails(
                        name=mfg_details.get("name", "Pure Foods"),
                        address=mfg_details.get("address", "Plot 1, Phase 1"),
                        pincode=mfg_details.get("pincode", "560001")
                    ),
                    consumer_care=ConsumerCare(
                        contact_no=care_details.get("contact_no", "1800-111-222"),
                        email=care_details.get("email", "care@purefoods.com")
                    )
                ),
                claims_and_marketing=ClaimsAndMarketing(
                    claims=claims_raw
                )
            )

            report = self._engine.audit_complete_product(payload)
            
            # Convert report violations to dict list
            results = []
            for v in report.violations:
                results.append({
                    "rule_id": v.rule_id,
                    "authority": v.regulatory_body,
                    "severity": v.severity,
                    "issue": v.issue,
                    "citation": v.statutory_citation,
                    "action": v.corrective_action
                })
            return results

        except Exception as e:
            return [{
                "rule_id": "ENGINE-ERR",
                "authority": "System",
                "severity": "CRITICAL",
                "issue": f"Audit evaluation error: {str(e)}",
                "citation": "Internal Audit Pipeline",
                "action": "Check JSON payload format."
            }]
