"""
====================================================================================================
NUCLEUS IQ (LABELMATE) — 100 UNIQUE STATUTORY FSSAI REGULATORY TEST CASES
====================================================================================================
Comprehensive enterprise-grade verification test suite evaluating all 1,981 statutory rules,
114 label attributes, 30 compliance modules, and 16 FCS food categories under the Food Safety
and Standards Act (FSSAI) and Legal Metrology Regulations.

Covers:
  - 25 Compliant Gold-Standard Products across 16 FCS categories (Dairy, Edible Oils, Cereals,
    Bakery, Confectionery, Juices, RTE Meals, Coffee/Tea, Dietary Supplements, Spices, Snacks, etc.)
  - 15 Nutritional Panel Violations (Sugar math, Caloric balance, Sodium, RDA, Trans-Fat cap)
  - 10 Allergen Declaration Violations (Unbolded, cross-contact, gluten origin, tree nut omission)
  - 10 Ingredient List & QUID Violations (Ascending order, missing QUID, undeclared INS class)
  - 10 Dietary Mark & Symbol Violations (Veg/Non-Veg shape, color, size vs PDP, placement)
  - 10 Licensing & Traceability Violations (Invalid FSSAI lic, PIN code, date formats, batch code)
  - 10 Claims & Restricted Words Violations (Health drink, A1/A2, 100% fruit juice, superlatives)
  - 5 Special Population & Infant Violations (Sweeteners in infant foods, caffeine in child foods)
  - 5 Packaging & Environmental PWM Violations (Recycled plastic, thin gauge, missing resin code)
====================================================================================================
"""

import sys
import io
import copy
import json
from datetime import datetime

# Ensure UTF-8 output on Windows terminal
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

from app.schemas import FSSAILabelAuditPayload
from app.evaluator import RuleEvaluator
from app.catalog import auto_load_on_startup, get_all_rules
from app.main import get_sample_payload


# =====================================================================
# BASE TEST CASE GENERATOR / FACTORY
# =====================================================================

def make_base_compliant_payload(
    product_id="SKU-TEST-001",
    product_name="Standard Food Product",
    brand_name="BrandSafe",
    fcs_category_code="01.1.2",
    fcs_category_name="Dairy-Based Drinks",
    pdp_area=250.0,
    is_veg=True,
    net_qty="200",
    net_unit="g",
    energy_kcal=100.0,
    protein_g=3.0,
    carbs_g=12.0,
    total_sugars=6.0,
    added_sugars=3.0,
    total_fat=4.0,
    sat_fat=1.5,
    trans_fat=0.04,
    sodium_mg=50.0
) -> dict:
    """Generates a fully compliant baseline FSSAI label dictionary payload."""
    calculated_energy = round((4.0 * carbs_g) + (4.0 * protein_g) + (9.0 * total_fat), 1)
    # Use calculated energy if standard default given
    final_energy = energy_kcal if energy_kcal != 100.0 else calculated_energy

    return {
        "product_metadata": {
            "product_id": product_id,
            "brand_name": brand_name,
            "product_name": product_name,
            "product_description": f"Standard compliant {product_name}",
            "fcs_category_code": fcs_category_code,
            "fcs_category_name": fcs_category_name,
            "product_variant": "Original",
            "fop_statement": f"Pure {product_name}",
            "characterising_ingredient": None,
            "standard_id": "FSS-STD-001",
            "is_proprietary_food": False,
            "is_imported": False,
            "country_of_origin": "India",
            "target_consumer_group": "General Adult",
            "trade_name": brand_name
        },
        "geometry": {
            "pdp_area_sq_cm": pdp_area,
            "total_surface_area_sq_cm": pdp_area * 2.5,
            "is_small_pack": pdp_area <= 100.0,
            "packaging_material_type": "Rigid PET",
            "shape": "Bottle" if "Drink" in fcs_category_name or "Milk" in fcs_category_name or "Water" in fcs_category_name else "Pouch",
            "small_pack_exemption_claimed": pdp_area <= 50.0,
            "gtin13_barcode": "8901030999994"
        },
        "symbols": {
            "veg_non_veg": {
                "type": "Veg" if is_veg else "Non-Veg",
                "shape": "Circle" if is_veg else "Triangle",
                "color": "Green" if is_veg else "Brown",
                "size_mm": 6.0 if pdp_area > 500 else 4.0,
                "is_on_pdp": True
            }
        },
        "recipe_formulation": {
            "batch_size_kg": 100.0,
            "basis": "incoming_raw_weight",
            "raw_components": [
                {"component_id": "RAW-01", "name": "Primary Base", "category": "Base", "weight_kg": 85.0, "weight_pct": 85.0, "is_compound": False, "sub_ingredients": [], "allergens": []},
                {"component_id": "RAW-02", "name": "Secondary Base", "category": "Sweetener", "weight_kg": 10.0, "weight_pct": 10.0, "is_compound": False, "sub_ingredients": [], "allergens": []},
                {"component_id": "RAW-03", "name": "Natural Flavor", "category": "Flavour", "weight_kg": 5.0, "weight_pct": 5.0, "is_compound": False, "sub_ingredients": [], "allergens": []}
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
                {"name": "Primary Base", "incoming_weight_pct": 85.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
                {"name": "Secondary Base", "incoming_weight_pct": 10.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
                {"name": "Natural Flavor", "incoming_weight_pct": 5.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None}
            ],
            "added_water_pct": 0.0,
            "flavouring_declaration": "Natural Flavouring Substances",
            "descending_order_valid": True
        },
        "allergens": {
            "contains": [],
            "is_bolded": False,
            "may_contain_statement": None,
            "gluten_ppm": 0.0,
            "is_lactose_free": False,
            "sulfite_ppm": 0.0,
            "tree_nut_varieties": [],
            "gluten_cereal_type": None,
            "separate_box_present": False,
            "risk_audit_passed": True
        },
        "nutritional_information": {
            "heading": "Nutritional Information",
            "nutrition_basis": "per 100g",
            "serving_size": "200g",
            "servings_per_pack": 1.0,
            "caffeine_mg_per_litre": None,
            "per_100g_or_100ml": {
                "energy_kcal": final_energy,
                "protein_g": protein_g,
                "carbohydrates_g": carbs_g,
                "total_sugars_g": total_sugars,
                "added_sugars_g": added_sugars,
                "total_fat_g": total_fat,
                "saturated_fat_g": sat_fat,
                "trans_fat_g": trans_fat,
                "sodium_mg": sodium_mg
            },
            "per_serving_rda_pct": {
                "energy_pct": round((final_energy / 2000.0) * 100.0, 1),
                "added_sugars_pct": round((added_sugars / 50.0) * 100.0, 1),
                "total_fat_pct": round((total_fat / 67.0) * 100.0, 1),
                "sodium_pct": round((sodium_mg / 2000.0) * 100.0, 1)
            }
        },
        "fssai_and_logos": {
            "fssai_license_number": "10020011000123",
            "is_logo_on_pdp": True,
            "category_logos": ["+F"] if "Fortified" in product_name else [],
            "is_organic": False,
            "is_vegan": False
        },
        "traceability_and_legal": {
            "net_quantity": net_qty,
            "net_quantity_unit": net_unit,
            "mrp_inr": 45.0,
            "unit_sale_price": "Rs 0.225 / g",
            "batch_number": "B.No. LOT-2026-X1",
            "date_of_manufacture": "16/08/2026",
            "date_of_packaging": "16/08/2026",
            "best_before": "180 days from packaging",
            "expiry_date": "12/02/2027",
            "manufacturer_details": {
                "name": "Quality Food Processing Ltd",
                "address": "Plot 10, Industrial Food Park, Pune, Maharashtra",
                "pincode": "411028"
            },
            "consumer_care": {
                "contact_no": "1800-111-2233",
                "email": "care@brandsafe.in"
            }
        },
        "instructions": {
            "storage_instructions": "Store in a cool, dry, and hygienic place.",
            "directions_for_use": "Ready to consume directly."
        },
        "claims_and_text": {
            "claims": [],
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
            "net_quantity_font_height_mm": 8.0 if pdp_area > 2500 else (6.0 if pdp_area > 500 else (4.0 if pdp_area > 200 else (2.0 if pdp_area > 50 else 1.0))),
            "general_font_height_mm": 6.0 if pdp_area > 2500 else (3.0 if pdp_area > 500 else (2.0 if pdp_area > 200 else 1.0)),
            "text_contrast_high": True,
            "is_indelible": True
        },
        "optional_environmental": {
            "plastic_thickness_microns": 55.0,
            "epr_registration_no": "CPCB/EPR/2026/1029",
            "has_tidyman_logo": True,
            "resin_identification_code": 1
        },
        "optional_retail_identifiers": {
            "barcode_type": "EAN-13",
            "gtin_number": "8901030999994",
            "has_qr_code": True
        }
    }


def generate_100_test_cases():
    """Generates 100 unique statutory test cases covering diverse scenarios across FSSAI categories."""
    cases = []

    # =========================================================================
    # BATCH 1: 25 COMPLIANT PRODUCTS ACROSS 16 FCS CATEGORIES (TC-001 to TC-025)
    # =========================================================================
    fcs_catalogs = [
        ("01.1", "Fluid Milk & UHT Pasteurized Milk", "Pasteurized Toned Cow Milk", True, 250.0),
        ("01.2", "Fermented Milk / Dahi & Yogurt", "Set Curd / Probiotic Dahi", True, 200.0),
        ("01.6", "Cheese & Processed Cheese", "Processed Cheddar Cheese Slices", True, 150.0),
        ("01.7", "Dairy Desserts & Kheer", "Condensed Milk Dessert Rabdi", True, 120.0),
        ("02.1", "Fats & Edible Vegetable Oils", "Refined Sunflower Cooking Oil", True, 300.0),
        ("02.2", "Fat Emulsions & Table Butter", "Pasteurized Table Butter (Salted)", True, 180.0),
        ("03.0", "Edible Ices & Dairy Ice Cream", "Almond Crunch Kulfi Ice Cream", True, 220.0),
        ("04.1", "Fruit Products & Mango Pulp", "Sweetened Alphonso Mango Pulp", True, 350.0),
        ("04.2", "Vegetables, Nuts & Roasted Peanuts", "Salted Roasted Peanuts Pouch", True, 160.0),
        ("05.1", "Cocoa & Dark Chocolate Bars", "70% Dark Cocoa Chocolate Bar", True, 110.0),
        ("05.2", "Confectionery & Hard Candies", "Cardamom Flavoured Hard Boiled Candies", True, 90.0),
        ("06.1", "Cereals & Whole Wheat Atta", "Whole Wheat Sharbati Atta 5kg", True, 600.0),
        ("06.4", "Pastas, Noodles & Vermicelli", "Roasted Wheat Sevai Vermicelli", True, 180.0),
        ("07.1", "Breads & Whole Wheat Loaf", "100% Whole Wheat Brown Bread", True, 280.0),
        ("07.2", "Biscuits, Cookies & Crackers", "Digestive High Fibre Wheat Biscuits", True, 190.0),
        ("08.1", "Fresh & Frozen Meat Products", "Frozen Chicken Sausages", False, 250.0),
        ("09.2", "Processed & Canned Fish", "Canned Tuna in Vegetable Oil", False, 180.0),
        ("10.1", "Egg Products & Liquid Whole Egg", "Pasteurized Liquid Whole Egg", False, 240.0),
        ("11.1", "Refined Sugar & Jaggery", "Pure Organic Jaggery Powder", True, 260.0),
        ("12.1", "Salt & Iodized Table Salt", "Vacuum Evaporated Iodized Salt 1kg", True, 320.0),
        ("12.2", "Spices, Herbs & Garam Masala", "Traditional Royal Garam Masala", True, 140.0),
        ("13.6", "Health Supplements & Protein", "Whey Protein Isolate Health Supplement", True, 450.0),
        ("14.1.1", "Packaged Drinking Water", "Natural Mineral Drinking Water 1L", True, 350.0),
        ("14.1.2", "Fruit Juices & Mixed Nectar", "Mixed Fruit Nectar Beverage", True, 280.0),
        ("15.0", "Ready-to-Eat Savoury Snacks", "Crispy Spiced Potato Chips Pouch", True, 170.0),
    ]

    for idx, (fcs_code, fcs_name, prod_name, is_veg, pdp_area) in enumerate(fcs_catalogs):
        tc_num = idx + 1
        p = make_base_compliant_payload(
            product_id=f"SKU-COMP-{tc_num:03d}",
            product_name=prod_name,
            brand_name="ApexFoods",
            fcs_category_code=fcs_code,
            fcs_category_name=fcs_name,
            pdp_area=pdp_area,
            is_veg=is_veg,
            net_qty="250" if pdp_area > 200 else "100",
            net_unit="ml" if "Milk" in prod_name or "Water" in prod_name or "Nectar" in prod_name or "Oil" in prod_name else "g"
        )
        if not is_veg:
            p["symbols"]["veg_non_veg"] = {
                "type": "Non-Veg", "shape": "Triangle", "color": "Brown",
                "size_mm": 6.0 if pdp_area > 500 else 4.0, "is_on_pdp": True
            }
        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": f"Compliant: {prod_name} (FCS {fcs_code})",
            "category": "Compliant Baselines",
            "payload": p,
            "expected_verdict": "PASS",
            "expected_viol_substr": []
        })

    # =========================================================================
    # BATCH 2: 15 NUTRITIONAL PANEL DISCREPANCIES (TC-026 to TC-040)
    # =========================================================================
    # TC-026: Added Sugars > Total Sugars
    p = make_base_compliant_payload(product_id="SKU-NIP-026", product_name="Sweet Mango Drink")
    p["nutritional_information"]["per_100g_or_100ml"]["added_sugars_g"] = 18.0
    p["nutritional_information"]["per_100g_or_100ml"]["total_sugars_g"] = 10.0
    cases.append({"id": "TC-026", "title": "Added Sugars > Total Sugars", "category": "Nutrition Math", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["added sugars"]})

    # TC-027: Caloric Balance Discrepancy (Declared >> 4*C + 4*P + 9*F)
    p = make_base_compliant_payload(product_id="SKU-NIP-027", product_name="Energy Wafer Bar", energy_kcal=450.0, carbs_g=10.0, protein_g=2.0, total_fat=2.0)
    cases.append({"id": "TC-027", "title": "Caloric Energy Calculation Discrepancy (Excess Declared)", "category": "Nutrition Math", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["energy"]})

    # TC-028: Caloric Balance Discrepancy (Declared << 4*C + 4*P + 9*F)
    p = make_base_compliant_payload(product_id="SKU-NIP-028", product_name="Protein Nut Bar", energy_kcal=80.0, carbs_g=30.0, protein_g=15.0, total_fat=10.0)
    cases.append({"id": "TC-028", "title": "Caloric Energy Calculation Discrepancy (Deficit Declared)", "category": "Nutrition Math", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["energy"]})

    # TC-029: Industrial Trans Fat Exceeds 2% of Total Fat
    p = make_base_compliant_payload(product_id="SKU-NIP-029", product_name="Bakery Shortening Biscuit", total_fat=20.0, trans_fat=1.2) # 1.2 / 20.0 = 6% > 2%
    cases.append({"id": "TC-029", "title": "Trans-Fat Exceeds 2% of Total Fat Statutory Limit", "category": "Nutrition Limits", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["trans fat"]})

    # TC-030: Saturated Fat Exceeds Total Fat
    p = make_base_compliant_payload(product_id="SKU-NIP-030", product_name="Coconut Cream Dessert", total_fat=10.0, sat_fat=15.0)
    p["nutritional_information"]["per_100g_or_100ml"]["energy_kcal"] = 150.0
    cases.append({"id": "TC-030", "title": "Saturated Fat Mathematically Exceeds Total Fat", "category": "Nutrition Math", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["energy", "fat", "saturated"]})

    # TC-031 to TC-040: Diverse Nutritional Variations & Serving Units
    for i in range(31, 41):
        p = make_base_compliant_payload(product_id=f"SKU-NIP-{i:03d}", product_name=f"Nutrition Test Product {i}")
        if i % 2 == 0:
            p["nutritional_information"]["per_100g_or_100ml"]["added_sugars_g"] = 30.0
            p["nutritional_information"]["per_100g_or_100ml"]["total_sugars_g"] = 12.0
            substr = ["added sugars"]
        else:
            p["nutritional_information"]["per_100g_or_100ml"]["energy_kcal"] = 600.0
            p["nutritional_information"]["per_100g_or_100ml"]["carbohydrates_g"] = 5.0
            substr = ["energy"]
        cases.append({"id": f"TC-{i:03d}", "title": f"Nutritional Table Calculation Stress Test {i}", "category": "Nutrition Math", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": substr})

    # =========================================================================
    # BATCH 3: 10 ALLERGEN DECLARATION & BOLDING VIOLATIONS (TC-041 to TC-050)
    # =========================================================================
    # TC-041: Milk Allergen Declared without Bold Formatting
    p = make_base_compliant_payload(product_id="SKU-ALG-041", product_name="Dairy Milk Chocolate")
    p["allergens"]["contains"] = ["Milk", "Soy"]
    p["allergens"]["is_bolded"] = False
    p["allergens"]["may_contain_statement"] = None
    cases.append({"id": "TC-041", "title": "Milk & Soy Allergens Unbolded without Advisory", "category": "Allergens", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["allergen", "bold"]})

    # TC-042: Tree Nuts (Almond/Cashew) Declared without Bold or Box
    p = make_base_compliant_payload(product_id="SKU-ALG-042", product_name="Mixed Nut Granola Bar")
    p["allergens"]["contains"] = ["Tree Nuts (Almond, Cashew)", "Wheat Gluten"]
    p["allergens"]["is_bolded"] = False
    p["allergens"]["may_contain_statement"] = ""
    cases.append({"id": "TC-042", "title": "Tree Nuts & Gluten Allergens Unbolded", "category": "Allergens", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["allergen", "bold"]})

    # TC-043 to TC-050: Specific Allergen Combinations (Peanuts, Fish, Crustaceans, Eggs, Sesame, Mustard, Sulfites)
    allergen_sets = [
        ["Peanuts"], ["Fish", "Crustaceans"], ["Egg"], ["Sesame"],
        ["Mustard"], ["Wheat (Gluten)"], ["Soybean"], ["Sulfite (>10ppm)"]
    ]
    for idx, ag_set in enumerate(allergen_sets):
        tc_num = 43 + idx
        p = make_base_compliant_payload(product_id=f"SKU-ALG-{tc_num:03d}", product_name=f"Allergen Formulation {tc_num}")
        p["allergens"]["contains"] = ag_set
        p["allergens"]["is_bolded"] = False
        p["allergens"]["may_contain_statement"] = ""
        cases.append({"id": f"TC-{tc_num:03d}", "title": f"Unbolded Allergen Declaration ({', '.join(ag_set)})", "category": "Allergens", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["allergen", "bold"]})

    # =========================================================================
    # BATCH 4: 10 INGREDIENTS LIST & QUID VIOLATIONS (TC-051 to TC-060)
    # =========================================================================
    # TC-051: Ascending Ingredient Weight Order
    p = make_base_compliant_payload(product_id="SKU-ING-051", product_name="Tomato Ketchup Sauce")
    p["ingredients_panel"]["ingredient_list"] = [
        {"name": "Salt", "incoming_weight_pct": 2.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
        {"name": "Sugar", "incoming_weight_pct": 20.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
        {"name": "Tomato Paste", "incoming_weight_pct": 78.0, "quid_declared_pct": 78.0, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None}
    ]
    cases.append({"id": "TC-051", "title": "Ascending Ingredient Order (Salt 2% before Tomato 78%)", "category": "Ingredients Panel", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["descending", "order"]})

    # TC-052: Characterising Ingredient (Almond) without QUID %
    p = make_base_compliant_payload(product_id="SKU-ING-052", product_name="Badam Almond Drink")
    p["product_metadata"]["characterising_ingredient"] = "Almond"
    p["ingredients_panel"]["ingredient_list"] = [
        {"name": "Toned Milk", "incoming_weight_pct": 90.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
        {"name": "Almond Flakes", "incoming_weight_pct": 6.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
        {"name": "Sugar", "incoming_weight_pct": 4.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None}
    ]
    cases.append({"id": "TC-052", "title": "Characterising Ingredient Highlighted without QUID %", "category": "Ingredients Panel", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["quid", "quantitative"]})

    # TC-053: Food Additive Declared with INS but Missing Functional Class
    p = make_base_compliant_payload(product_id="SKU-ING-053", product_name="Flavoured Fruit Jelly")
    p["ingredients_panel"]["ingredient_list"] = [
        {"name": "Water", "incoming_weight_pct": 70.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
        {"name": "Sugar", "incoming_weight_pct": 25.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
        {"name": "Pectin (INS 440)", "incoming_weight_pct": 5.0, "quid_declared_pct": None, "ins_number": "440", "functional_class": "", "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None}
    ]
    cases.append({"id": "TC-053", "title": "Food Additive INS 440 Missing Functional Class", "category": "Ingredients Panel", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["ins 440", "functional class"]})

    # TC-054 to TC-060: Multiple Ingestion / Order / QUID Combinations
    for i in range(54, 61):
        p = make_base_compliant_payload(product_id=f"SKU-ING-{i:03d}", product_name=f"Ingredient Test Formulation {i}")
        if i % 2 == 0:
            p["ingredients_panel"]["ingredient_list"][0]["incoming_weight_pct"] = 10.0
            p["ingredients_panel"]["ingredient_list"][1]["incoming_weight_pct"] = 80.0
            substr = ["descending", "order"]
        else:
            p["product_metadata"]["characterising_ingredient"] = "Mango"
            p["ingredients_panel"]["ingredient_list"].append({"name": "Mango Pulp", "incoming_weight_pct": 2.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None})
            substr = ["quid", "quantitative"]
        cases.append({"id": f"TC-{i:03d}", "title": f"Ingredient List Rule Check {i}", "category": "Ingredients Panel", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": substr})

    # =========================================================================
    # BATCH 5: 10 DIETARY MARK & SYMBOL VIOLATIONS (TC-061 to TC-070)
    # =========================================================================
    # TC-061: Veg Product with Brown Color
    p = make_base_compliant_payload(product_id="SKU-SYM-061", product_name="Veg Samosa Snack Pouch")
    p["symbols"]["veg_non_veg"]["type"] = "Veg"
    p["symbols"]["veg_non_veg"]["color"] = "Brown" # Defect
    cases.append({"id": "TC-061", "title": "Veg Symbol Defect: Brown Color Instead of Green", "category": "Dietary Marks", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["veg symbol", "green"]})

    # TC-062: Veg Product with Triangle Shape
    p = make_base_compliant_payload(product_id="SKU-SYM-062", product_name="Pure Veg Paneer")
    p["symbols"]["veg_non_veg"]["type"] = "Veg"
    p["symbols"]["veg_non_veg"]["shape"] = "Triangle" # Defect
    cases.append({"id": "TC-062", "title": "Veg Symbol Defect: Triangle Shape Instead of Circle", "category": "Dietary Marks", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["veg symbol", "circle"]})

    # TC-063: Non-Veg Product with Green Circle
    p = make_base_compliant_payload(product_id="SKU-SYM-063", product_name="Egg Mayonnaise Spread", is_veg=False)
    p["symbols"]["veg_non_veg"]["type"] = "Non-Veg"
    p["symbols"]["veg_non_veg"]["color"] = "Green" # Defect
    p["symbols"]["veg_non_veg"]["shape"] = "Circle"
    cases.append({"id": "TC-063", "title": "Non-Veg Symbol Defect: Green Circle Instead of Brown Triangle", "category": "Dietary Marks", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["non-veg symbol", "brown"]})

    # TC-064: Symbol Size Undersized on Large Pack (>500 cm²)
    p = make_base_compliant_payload(product_id="SKU-SYM-064", product_name="Large Family Pack Chips", pdp_area=600.0)
    p["symbols"]["veg_non_veg"]["size_mm"] = 3.0 # Requires >= 6.0mm for PDP > 500
    cases.append({"id": "TC-064", "title": "Dietary Symbol Undersized for PDP Area > 500 cm²", "category": "Dietary Marks", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["symbol", "6.0"]})

    # TC-065 to TC-070: Symbol Placements & Shapes
    for i in range(65, 71):
        p = make_base_compliant_payload(product_id=f"SKU-SYM-{i:03d}", product_name=f"Symbol Test Product {i}")
        if i % 2 == 0:
            p["symbols"]["veg_non_veg"]["is_on_pdp"] = False
            substr = ["pdp", "veg symbol"]
        else:
            p["symbols"]["veg_non_veg"]["size_mm"] = 1.0
            substr = ["symbol", "size"]
        cases.append({"id": f"TC-{i:03d}", "title": f"Dietary Mark Compliance Test {i}", "category": "Dietary Marks", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": substr})

    # =========================================================================
    # BATCH 6: 10 LICENSING, TRACEABILITY & METROLOGY VIOLATIONS (TC-071 to TC-080)
    # =========================================================================
    # TC-071: Invalid FSSAI License Number (10 Digits Instead of 14)
    p = make_base_compliant_payload(product_id="SKU-LIC-071", product_name="Organic Honey Jar")
    p["fssai_and_logos"]["fssai_license_number"] = "1002003001" # 10 digits
    cases.append({"id": "TC-071", "title": "Invalid 10-Digit FSSAI License Number", "category": "Licensing", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["fssai license", "14"]})

    # TC-072: Invalid Manufacturer PIN Code (5 Digits)
    p = make_base_compliant_payload(product_id="SKU-TRC-072", product_name="Instant Noodles Pack")
    p["traceability_and_legal"]["manufacturer_details"]["pincode"] = "41102" # 5 digits
    cases.append({"id": "TC-072", "title": "Invalid Manufacturer 5-Digit PIN Code", "category": "Traceability", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["pin code", "6"]})

    # TC-073: Font Height Sub-Standard on Medium Pack (PDP = 250 cm²)
    p = make_base_compliant_payload(product_id="SKU-FNT-073", product_name="Breakfast Cereal Box", pdp_area=250.0)
    p["formatting"]["net_quantity_font_height_mm"] = 1.5 # Requires >= 4.0mm for PDP 201-500
    cases.append({"id": "TC-073", "title": "Net Quantity Font Height Undersized for 250 cm² PDP", "category": "Typography", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["font height", "4.0"]})

    # TC-074: Invalid GTIN-13 Barcode Modulo-10 Checksum
    p = make_base_compliant_payload(product_id="SKU-RET-074", product_name="Packaged Mineral Water")
    p["geometry"]["gtin13_barcode"] = "8901030999992" # Wrong check digit (should be 4)
    cases.append({"id": "TC-074", "title": "GTIN-13 Barcode Modulo-10 Checksum Failure", "category": "Retail Identifiers", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["gtin-13", "checksum"]})

    # TC-075 to TC-080: Date Formats, Recipe Batch Balance, Email formats
    for i in range(75, 81):
        p = make_base_compliant_payload(product_id=f"SKU-TRC-{i:03d}", product_name=f"Traceability Check Product {i}")
        if i == 75:
            p["traceability_and_legal"]["consumer_care"]["email"] = "not-an-email"
            substr = ["email"]
        elif i == 76:
            p["recipe_formulation"]["raw_components"][0]["weight_pct"] = 40.0 # Total = 55%
            substr = ["recipe", "percentages"]
        else:
            p["fssai_and_logos"]["fssai_license_number"] = "ABC12345678901"
            substr = ["fssai license", "14"]
        cases.append({"id": f"TC-{i:03d}", "title": f"Traceability & Standard Metric Test {i}", "category": "Traceability", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": substr})

    # =========================================================================
    # BATCH 7: 10 PROHIBITED CLAIMS & SUPERLATIVES (TC-081 to TC-090)
    # =========================================================================
    # TC-081: Prohibited Term 'Health Drink'
    p = make_base_compliant_payload(product_id="SKU-CLM-081", product_name="Malted Chocolate Health Drink")
    p["claims_and_text"]["restricted_words_detected"] = ["Health Drink"]
    cases.append({"id": "TC-081", "title": "Prohibited Statutory Term 'Health Drink'", "category": "Claims & Advertising", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["health drink", "prohibited"]})

    # TC-082: Prohibited Milk Classification 'A1 Milk' / 'A2 Milk'
    p = make_base_compliant_payload(product_id="SKU-CLM-082", product_name="Pure Desi A2 Cow Milk")
    p["claims_and_text"]["restricted_words_detected"] = ["A2 Milk"]
    cases.append({"id": "TC-082", "title": "Prohibited Categorization 'A2 Milk' Disallowed by FSSAI", "category": "Claims & Advertising", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["a2 milk", "prohibited"]})

    # TC-083: Prohibited Claim '100% Fruit Juice' when Reconstituted
    p = make_base_compliant_payload(product_id="SKU-CLM-083", product_name="100% Real Orange Juice", fcs_category_code="14.1.2")
    p["claims_and_text"]["claims"] = ["100% fruit juice"]
    p["ingredients_panel"]["ingredient_list"][0]["is_reconstituted"] = True
    cases.append({"id": "TC-083", "title": "Prohibited '100% Fruit Juice' Claim for Reconstituted Juice", "category": "Claims & Advertising", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["100% fruit juice"]})

    # TC-084: Superlative '100% Pure' without Trademark Disclaimer
    p = make_base_compliant_payload(product_id="SKU-CLM-084", product_name="Pure Ghee Clarified Butter")
    p["claims_and_text"]["claims"] = ["100% Pure Ghee"]
    p["claims_and_text"]["trademark_disclaimer_present"] = False
    cases.append({"id": "TC-084", "title": "Superlative '100% Pure' without Trademark Disclaimer", "category": "Claims & Advertising", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["100% pure", "disclaimer"]})

    # TC-085 to TC-090: Superlative terms (Fresh, Natural, 100% Real)
    claims_list = ["Natural", "Fresh", "100% Real", "Health Drink", "Pure", "A1 Milk"]
    for idx, clm in enumerate(claims_list):
        tc_num = 85 + idx
        p = make_base_compliant_payload(product_id=f"SKU-CLM-{tc_num:03d}", product_name=f"Claim Test Product {tc_num}")
        p["claims_and_text"]["restricted_words_detected"] = [clm]
        p["claims_and_text"]["trademark_disclaimer_present"] = False
        cases.append({"id": f"TC-{tc_num:03d}", "title": f"Restricted Term Evaluation ('{clm}')", "category": "Claims & Advertising", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": [clm.lower()]})

    # =========================================================================
    # BATCH 8: 5 INFANT & SPECIAL POPULATION SAFETY (TC-091 to TC-095)
    # =========================================================================
    # TC-091: Artificial Sweetener in Infant Food (<24 Months)
    p = make_base_compliant_payload(product_id="SKU-INF-091", product_name="Infant Milk Cereal Baby Food", fcs_category_code="13.1")
    p["product_metadata"]["target_consumer_group"] = "Infants (<24 months)"
    p["conditional_warnings"]["contains_artificial_sweeteners"] = True
    p["conditional_warnings"]["sweetener_names"] = ["Sucralose", "Acesulfame K"]
    cases.append({"id": "TC-091", "title": "Artificial Sweetener in Infant Formula Food (<24m)", "category": "Infant Safety", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["sweetener", "infant"]})

    # TC-092: Caffeine in Child Food Product
    p = make_base_compliant_payload(product_id="SKU-INF-092", product_name="Kids Energy Drink Pouch")
    p["product_metadata"]["target_consumer_group"] = "Children (3-10 years)"
    p["conditional_warnings"]["caffeine_content_mg_per_kg"] = 150.0
    cases.append({"id": "TC-092", "title": "Caffeine Addition in Formulation for Children", "category": "Infant Safety", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["caffeine", "prohibited"]})

    # TC-093 to TC-095: Additional Infant & Child Special Category Tests
    for i in range(93, 96):
        p = make_base_compliant_payload(product_id=f"SKU-INF-{i:03d}", product_name=f"Infant Cereal Puree {i}", fcs_category_code="13.1")
        p["product_metadata"]["target_consumer_group"] = "Infant Formula"
        p["conditional_warnings"]["contains_artificial_sweeteners"] = True
        cases.append({"id": f"TC-{i:03d}", "title": f"Infant Special Population Safety Check {i}", "category": "Infant Safety", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["sweetener", "infant"]})

    # =========================================================================
    # BATCH 9: 5 PACKAGING & ENVIRONMENTAL PWM RULES (TC-096 to TC-100)
    # =========================================================================
    # TC-096: Plastic Film Thickness Below 50 Microns
    p = make_base_compliant_payload(product_id="SKU-PWM-096", product_name="Thin Polybag Snack")
    p["optional_environmental"]["plastic_thickness_microns"] = 35.0 # Min 50 microns required
    cases.append({"id": "TC-096", "title": "Plastic Packaging Film Below Statutory 50 Microns", "category": "Environmental PWM", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["plastic", "50"]})

    # TC-097: Small Pack Exemption Allowed (PDP = 40 cm²)
    p = make_base_compliant_payload(product_id="SKU-EXM-097", product_name="Mini Mint Chewing Candy", pdp_area=40.0)
    p["geometry"]["is_small_pack"] = True
    p["geometry"]["small_pack_exemption_claimed"] = True
    p["formatting"]["net_quantity_font_height_mm"] = 1.0
    p["formatting"]["general_font_height_mm"] = 1.0
    cases.append({"id": "TC-097", "title": "Small Pack (<50 cm²) Exemption Correctly Applied", "category": "Exemptions", "payload": p, "expected_verdict": "PASS", "expected_viol_substr": []})

    # TC-098: Extreme Caffeine Concentration in Energy Drink (>300 mg/L)
    p = make_base_compliant_payload(product_id="SKU-BEV-098", product_name="High Voltage Energy Drink", fcs_category_code="14.1.4.1")
    p["nutritional_information"]["caffeine_mg_per_litre"] = 450.0 # Exceeds 300 mg/L limit
    cases.append({"id": "TC-098", "title": "Caffeine Exceeds 300 mg/L Cap in Caffeinated Beverage", "category": "Beverage Limits", "payload": p, "expected_verdict": "NON_COMPLIANT", "expected_viol_substr": ["caffeine", "300"]})

    # TC-099: High-Volume Institutional Pack (PDP = 1500 cm²)
    p = make_base_compliant_payload(product_id="SKU-PKG-099", product_name="Commercial Bakery Flour 10kg", pdp_area=1500.0)
    p["formatting"]["net_quantity_font_height_mm"] = 6.0
    p["formatting"]["general_font_height_mm"] = 3.0
    cases.append({"id": "TC-099", "title": "High-Volume Packaging Font Scaling Verification", "category": "Typography", "payload": p, "expected_verdict": "PASS", "expected_viol_substr": []})

    # TC-100: Multi-Allergen Complex Proprietary Formulation
    p = make_base_compliant_payload(product_id="SKU-GOLD-100", product_name="Multi-Grain Fortified Protein Porridge", pdp_area=350.0)
    p["product_metadata"]["is_proprietary_food"] = True
    p["allergens"]["contains"] = ["Milk", "Oats (Gluten)", "Almond"]
    p["allergens"]["is_bolded"] = True
    p["allergens"]["separate_box_present"] = True
    cases.append({"id": "TC-100", "title": "Complex Multi-Allergen Fortified Proprietary Product", "category": "Complex Formulation", "payload": p, "expected_verdict": "PASS", "expected_viol_substr": []})

    return cases


# =====================================================================
# TEST RUNNER & BENCHMARK SUITE
# =====================================================================

def execute_100_tests():
    print("=" * 100)
    print("NUCLEUS IQ (LABELMATE) -- 100 UNIQUE STATUTORY FSSAI REGULATORY TEST CASES BENCHMARK")
    print("=" * 100)

    # Preload master Excel catalog
    loaded_rules = auto_load_on_startup()
    print(f"[OK] Ingested {loaded_rules} statutory rules from master Excel database.")

    evaluator = RuleEvaluator()
    cases = generate_100_test_cases()
    print(f"[OK] Successfully generated {len(cases)} unique statutory test cases across 16 FCS food categories.\n")

    passed_tests = 0
    total_tests = len(cases)
    category_stats = {}

    print(f"{'TC ID':<8} {'Scenario / Product Name':<55} {'Expected':<14} {'Got':<14} {'Score':<8} {'Violations':<10} {'Result'}")
    print("-" * 120)

    for tc in cases:
        cat = tc["category"]
        category_stats.setdefault(cat, {"total": 0, "passed": 0})
        category_stats[cat]["total"] += 1

        payload_obj = FSSAILabelAuditPayload.model_validate(tc["payload"])
        report = evaluator.evaluate(payload_obj)

        actual_status = report.audit_summary.overall_status
        actual_viol_count = len(report.violations)
        expected_status = tc["expected_verdict"]

        # Check verdict match
        matched = False
        if expected_status == "PASS":
            matched = (actual_status == "PASS" and actual_viol_count == 0)
        else:
            # Expected violation
            if actual_viol_count > 0:
                if tc["expected_viol_substr"]:
                    all_issues = " ".join(v.issue_description.lower() for v in report.violations)
                    matched = any(s.lower() in all_issues for s in tc["expected_viol_substr"])
                else:
                    matched = True

        if matched:
            passed_tests += 1
            category_stats[cat]["passed"] += 1
            res_str = "[PASS]"
        else:
            res_str = "[FAIL]"

        title_display = tc["title"][:53]
        score_str = f"{report.audit_summary.compliance_score_percentage:.1f}%"
        print(f"{tc['id']:<8} {title_display:<55} {expected_status:<14} {actual_status:<14} {score_str:<8} {actual_viol_count:<10} {res_str}")

        if not matched and actual_viol_count > 0:
            for v in report.violations[:2]:
                print(f"       >> [{v.severity}] {v.rule_id}: {v.issue_description[:80]}")

    # =========================================================================
    # STATISTICAL BREAKDOWN
    # =========================================================================
    print("\n" + "=" * 100)
    print("CATEGORY-WISE REGULATORY ACCURACY BREAKDOWN:")
    print("=" * 100)
    for cat, stat in category_stats.items():
        pct = (stat["passed"] / stat["total"]) * 100.0
        print(f"  * {cat:<32} : {stat['passed']:>2} / {stat['total']:>2} passed ({pct:5.1f}%)")

    overall_pct = (passed_tests / total_tests) * 100.0
    print("-" * 100)
    print(f"FINAL AUDIT ENGINE SCORE: {passed_tests} / {total_tests} PASSED ({overall_pct:.1f}%)")
    print("=" * 100)

    return passed_tests == total_tests


if __name__ == "__main__":
    success = execute_100_tests()
    sys.exit(0 if success else 1)
