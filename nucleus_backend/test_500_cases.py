"""
====================================================================================================
NUCLEUS IQ (LABELMATE) — 500 UNIQUE REAL-WORLD & CRITICAL FSSAI REGULATORY TEST CASES
====================================================================================================
Comprehensive ultra-large enterprise verification suite executing 500 unique product audits
across all 16 FSSAI Food Categorization System (FCS) categories.

Category Distribution (500 Scenarios):
  - 100 Compliant Gold-Standard Products across 16 FCS categories
  -  75 Nutritional Information Panel (NIP) Violations (Sugars, Caloric Balance, Saturated Fat)
  -  50 Allergen Declaration & Bolding Violations (8 major allergens, cross-contact, box present)
  -  50 Ingredients Panel & QUID Violations (Descending order, characterising %, INS additives)
  -  50 Dietary Mark & Symbol Violations (Veg/Non-Veg geometry, color, size scaling vs PDP)
  -  40 Licensing & Traceability Violations (14-digit FSSAI number, 6-digit PIN code, dates, batch)
  -  40 Typography & Font Size Violations (5-tier PDP scaling, Legal Metrology)
  -  35 Claims, Advertising & Banned Words Violations (Health drink, A1/A2, 100% juice, superlatives)
  -  25 Infant & Child Special Population Safety (Prohibited sweeteners, caffeine in child foods)
  -  20 Packaging, Plastic Waste Management & Environmental (Film thickness, resin code, PWM)
  -  15 Retail Identifiers & Supply Chain (GTIN-13 Modulo-10 checksum validation)
====================================================================================================
"""

import sys
import io
import copy
import json

# Ensure UTF-8 output on Windows terminal
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

from app.schemas import FSSAILabelAuditPayload
from app.evaluator import RuleEvaluator
from app.catalog import auto_load_on_startup
from test_100_cases import make_base_compliant_payload

def generate_500_test_cases():
    cases = []

    fcs_master = [
        ("01.1", "Fluid Milk & UHT Pasteurized Milk", "Pasteurized Toned Milk"),
        ("01.2", "Fermented Milk / Dahi & Yogurt", "Probiotic Greek Yogurt"),
        ("01.6", "Cheese & Processed Cheese", "Cheddar Cheese Slices"),
        ("01.7", "Dairy Desserts & Kheer", "Condensed Milk Rabdi"),
        ("02.1", "Fats & Edible Vegetable Oils", "Refined Sunflower Oil"),
        ("02.2", "Fat Emulsions & Table Butter", "Salted Table Butter"),
        ("03.0", "Edible Ices & Ice Cream", "Almond Kulfi Ice Cream"),
        ("04.1", "Fruit Products & Mango Pulp", "Sweetened Alphonso Mango Pulp"),
        ("04.2", "Vegetables & Roasted Peanuts", "Roasted Salted Peanuts"),
        ("05.1", "Cocoa & Chocolate Bars", "Dark Chocolate 70% Cocoa"),
        ("05.2", "Confectionery & Hard Candies", "Cardamom Hard Candies"),
        ("06.1", "Cereals & Whole Wheat Atta", "Whole Wheat Sharbati Atta"),
        ("06.4", "Pastas, Noodles & Vermicelli", "Roasted Sevai Vermicelli"),
        ("07.1", "Breads & Whole Wheat Loaf", "Whole Wheat Brown Bread"),
        ("07.2", "Biscuits, Cookies & Crackers", "Digestive High Fibre Biscuits"),
        ("08.1", "Meat Products & Sausages", "Frozen Chicken Sausages"),
        ("09.2", "Processed & Canned Fish", "Canned Tuna in Olive Oil"),
        ("10.1", "Egg Products & Liquid Whole Egg", "Liquid Pasteurized Egg"),
        ("11.1", "Refined Sugar & Jaggery", "Organic Jaggery Powder"),
        ("12.1", "Salt & Iodized Table Salt", "Vacuum Evaporated Iodized Salt"),
        ("12.2", "Spices, Herbs & Garam Masala", "Traditional Garam Masala"),
        ("13.1", "Infant Formula & Baby Cereals", "Infant Cereal Puree"),
        ("13.6", "Health Supplements & Protein", "Whey Protein Isolate Powder"),
        ("14.1.1", "Packaged Drinking Water", "Natural Mineral Water 1L"),
        ("14.1.2", "Fruit Juices & Mixed Nectar", "Mixed Fruit Nectar"),
        ("14.1.4.1", "Caffeinated Beverages & Energy Drinks", "Electro Energy Drink"),
        ("15.0", "Ready-to-Eat Savoury Snacks", "Spiced Potato Chips Pouch"),
        ("16.0", "Prepared Foods & RTE Meals", "Ready-to-Eat Veg Pulao")
    ]

    # =========================================================================
    # 1. 100 COMPLIANT GOLD-STANDARD BASELINE PRODUCTS (TC-001 to TC-100)
    # =========================================================================
    for i in range(1, 101):
        fcs_idx = (i - 1) % len(fcs_master)
        fcs_code, fcs_name, prod_base = fcs_master[fcs_idx]
        prod_name = f"{prod_base} Batch {i:03d}"
        is_veg = not ("Chicken" in prod_name or "Tuna" in prod_name or "Egg" in prod_name)
        pdp = 50.0 + ((i * 35.0) % 750.0) # Diverse PDP sizes from 50 cm² to 800 cm²

        p = make_base_compliant_payload(
            product_id=f"SKU-COMP-{i:03d}",
            product_name=prod_name,
            brand_name="ApexFoods",
            fcs_category_code=fcs_code,
            fcs_category_name=fcs_name,
            pdp_area=pdp,
            is_veg=is_veg,
            net_qty=str(100 + (i * 10)),
            net_unit="ml" if "Milk" in prod_name or "Water" in prod_name or "Drink" in prod_name or "Oil" in prod_name or "Nectar" in prod_name else "g"
        )
        if not is_veg:
            p["symbols"]["veg_non_veg"] = {
                "type": "Non-Veg", "shape": "Triangle", "color": "Brown",
                "size_mm": 6.0 if pdp > 500 else 4.0, "is_on_pdp": True
            }
        cases.append({
            "id": f"TC-{i:03d}",
            "title": f"Compliant: {prod_name} (FCS {fcs_code})",
            "category": "Compliant Baselines",
            "payload": p,
            "expected_verdict": "PASS",
            "expected_viol_substr": []
        })

    # =========================================================================
    # 2. 75 NUTRITIONAL PANEL (NIP) VIOLATIONS (TC-101 to TC-175)
    # =========================================================================
    for i in range(101, 176):
        tc_num = i
        p = make_base_compliant_payload(product_id=f"SKU-NIP-{tc_num:03d}", product_name=f"Nutrition Test Product {tc_num}")
        mod_type = (i % 5)
        if mod_type == 0:
            # Added sugars > Total sugars
            p["nutritional_information"]["per_100g_or_100ml"]["added_sugars_g"] = 25.0 + (i % 10)
            p["nutritional_information"]["per_100g_or_100ml"]["total_sugars_g"] = 12.0
            substr = ["added sugars"]
            title = f"NIP Sugar Discrepancy (Added > Total) #{tc_num}"
        elif mod_type == 1:
            # Caloric energy excess
            p["nutritional_information"]["per_100g_or_100ml"]["energy_kcal"] = 550.0 + (i % 50)
            p["nutritional_information"]["per_100g_or_100ml"]["carbohydrates_g"] = 10.0
            substr = ["energy"]
            title = f"NIP Caloric Calculation Excess #{tc_num}"
        elif mod_type == 2:
            # Caloric energy deficit
            p["nutritional_information"]["per_100g_or_100ml"]["energy_kcal"] = 60.0
            p["nutritional_information"]["per_100g_or_100ml"]["carbohydrates_g"] = 40.0
            p["nutritional_information"]["per_100g_or_100ml"]["protein_g"] = 15.0
            p["nutritional_information"]["per_100g_or_100ml"]["total_fat_g"] = 10.0
            substr = ["energy"]
            title = f"NIP Caloric Calculation Deficit #{tc_num}"
        elif mod_type == 3:
            # Saturated fat > Total fat
            p["nutritional_information"]["per_100g_or_100ml"]["total_fat_g"] = 8.0
            p["nutritional_information"]["per_100g_or_100ml"]["saturated_fat_g"] = 15.0
            p["nutritional_information"]["per_100g_or_100ml"]["energy_kcal"] = 150.0
            substr = ["saturated fat"]
            title = f"NIP Saturated Fat > Total Fat #{tc_num}"
        else:
            # Trans-fat > 2% of total fat
            p["nutritional_information"]["per_100g_or_100ml"]["total_fat_g"] = 20.0
            p["nutritional_information"]["per_100g_or_100ml"]["trans_fat_g"] = 1.5
            substr = ["trans fat"]
            title = f"NIP Trans-Fat Cap Exceeded (>2%) #{tc_num}"

        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": title,
            "category": "Nutrition Math & Limits",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": substr
        })

    # =========================================================================
    # 3. 50 ALLERGEN DECLARATION VIOLATIONS (TC-176 to TC-225)
    # =========================================================================
    allergen_types = [
        ["Milk"], ["Peanuts"], ["Tree Nuts (Almond)"], ["Tree Nuts (Cashew)"],
        ["Wheat (Gluten)"], ["Soybean"], ["Fish"], ["Crustaceans"],
        ["Egg"], ["Sesame Seeds"], ["Mustard"], ["Sulfite (>10ppm)"]
    ]
    for i in range(176, 226):
        tc_num = i
        ag = allergen_types[(i - 176) % len(allergen_types)]
        p = make_base_compliant_payload(product_id=f"SKU-ALG-{tc_num:03d}", product_name=f"Allergen Test Product {tc_num}")
        p["allergens"]["contains"] = ag
        p["allergens"]["is_bolded"] = False
        p["allergens"]["may_contain_statement"] = ""
        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": f"Unbolded Allergen Declaration ({', '.join(ag)}) #{tc_num}",
            "category": "Allergens & Bolding",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": ["allergen", "bold"]
        })

    # =========================================================================
    # 4. 50 INGREDIENTS PANEL & QUID VIOLATIONS (TC-226 to TC-275)
    # =========================================================================
    for i in range(226, 276):
        tc_num = i
        p = make_base_compliant_payload(product_id=f"SKU-ING-{tc_num:03d}", product_name=f"Ingredient Test Product {tc_num}")
        if i % 3 == 0:
            # Ascending weight order
            p["ingredients_panel"]["ingredient_list"] = [
                {"name": "Preservative", "incoming_weight_pct": 1.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
                {"name": "Sugar", "incoming_weight_pct": 15.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None},
                {"name": "Wheat Flour", "incoming_weight_pct": 84.0, "quid_declared_pct": None, "ins_number": None, "functional_class": None, "sub_ingredients": [], "is_reconstituted": False, "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None}
            ]
            substr = ["descending", "order"]
            title = f"Ascending Ingredient Weight Order #{tc_num}"
        elif i % 3 == 1:
            # Characterising ingredient missing QUID
            p["product_metadata"]["characterising_ingredient"] = "Almond"
            p["ingredients_panel"]["ingredient_list"][0]["name"] = "Almond Paste"
            p["ingredients_panel"]["ingredient_list"][0]["quid_declared_pct"] = None
            substr = ["quid", "quantitative"]
            title = f"Characterising Ingredient Missing QUID % #{tc_num}"
        else:
            # Additive INS missing functional class
            p["ingredients_panel"]["ingredient_list"].append({
                "name": "Acidity Regulator (INS 330)", "incoming_weight_pct": 1.0, "quid_declared_pct": None,
                "ins_number": "330", "functional_class": "", "sub_ingredients": [], "is_reconstituted": False,
                "is_carryover_exempt": False, "botanical_source": None, "starch_type": None, "animal_source": None
            })
            substr = ["ins 330", "functional class"]
            title = f"Additive INS 330 Missing Functional Class #{tc_num}"

        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": title,
            "category": "Ingredients Panel & QUID",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": substr
        })

    # =========================================================================
    # 5. 50 DIETARY MARK & SYMBOL VIOLATIONS (TC-276 to TC-325)
    # =========================================================================
    for i in range(276, 326):
        tc_num = i
        p = make_base_compliant_payload(product_id=f"SKU-SYM-{tc_num:03d}", product_name=f"Symbol Test Product {tc_num}")
        mod = i % 4
        if mod == 0:
            p["symbols"]["veg_non_veg"]["type"] = "Veg"
            p["symbols"]["veg_non_veg"]["color"] = "Brown" # Defect
            substr = ["veg symbol", "green"]
            title = f"Veg Symbol Defect (Brown Color) #{tc_num}"
        elif mod == 1:
            p["symbols"]["veg_non_veg"]["type"] = "Veg"
            p["symbols"]["veg_non_veg"]["shape"] = "Triangle" # Defect
            substr = ["veg symbol", "circle"]
            title = f"Veg Symbol Defect (Triangle Shape) #{tc_num}"
        elif mod == 2:
            p["symbols"]["veg_non_veg"]["type"] = "Non-Veg"
            p["symbols"]["veg_non_veg"]["color"] = "Green" # Defect
            p["symbols"]["veg_non_veg"]["shape"] = "Circle"
            substr = ["non-veg symbol", "brown"]
            title = f"Non-Veg Symbol Defect (Green Circle) #{tc_num}"
        else:
            p["geometry"]["pdp_area_sq_cm"] = 650.0
            p["symbols"]["veg_non_veg"]["size_mm"] = 3.0 # Defect (< 6.0mm for PDP > 500)
            substr = ["symbol", "6.0"]
            title = f"Dietary Symbol Undersized for Large PDP #{tc_num}"

        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": title,
            "category": "Dietary Marks & Symbols",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": substr
        })

    # =========================================================================
    # 6. 40 LICENSING & TRACEABILITY VIOLATIONS (TC-326 to TC-365)
    # =========================================================================
    for i in range(326, 366):
        tc_num = i
        p = make_base_compliant_payload(product_id=f"SKU-TRC-{tc_num:03d}", product_name=f"Traceability Product {tc_num}")
        mod = i % 4
        if mod == 0:
            p["fssai_and_logos"]["fssai_license_number"] = f"100200{i}" # Invalid digits
            substr = ["fssai license", "14"]
            title = f"Invalid FSSAI License Number #{tc_num}"
        elif mod == 1:
            p["traceability_and_legal"]["manufacturer_details"]["pincode"] = "4110" # Invalid 4-digit PIN
            substr = ["pin code", "6"]
            title = f"Invalid Manufacturer PIN Code #{tc_num}"
        elif mod == 2:
            p["traceability_and_legal"]["consumer_care"]["email"] = "invalid-email-address"
            substr = ["email"]
            title = f"Invalid Consumer Care Email #{tc_num}"
        else:
            p["recipe_formulation"]["raw_components"][0]["weight_pct"] = 40.0 # Recipe sum = 55%
            substr = ["recipe", "percentages"]
            title = f"Recipe Formulation Mass Balance Discrepancy #{tc_num}"

        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": title,
            "category": "Licensing & Traceability",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": substr
        })

    # =========================================================================
    # 7. 40 TYPOGRAPHY & FONT SIZE VIOLATIONS (TC-366 to TC-405)
    # =========================================================================
    for i in range(366, 406):
        tc_num = i
        pdp = 250.0 + ((i * 20.0) % 500.0)
        p = make_base_compliant_payload(product_id=f"SKU-FNT-{tc_num:03d}", product_name=f"Font Scale Product {tc_num}", pdp_area=pdp)
        p["formatting"]["net_quantity_font_height_mm"] = 1.0 # Requires >= 4.0mm or 6.0mm
        p["formatting"]["general_font_height_mm"] = 1.0

        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": f"Sub-Standard Font Height on PDP Area {pdp:.0f} cm² #{tc_num}",
            "category": "Typography & Font Size",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": ["font height"]
        })

    # =========================================================================
    # 8. 35 CLAIMS & RESTRICTED WORDS VIOLATIONS (TC-406 to TC-440)
    # =========================================================================
    restricted_terms = [
        "Health Drink", "A1 Milk", "A2 Milk", "100% Pure", "Pure", "Natural", "Fresh", "100% Real"
    ]
    for i in range(406, 441):
        tc_num = i
        term = restricted_terms[(i - 406) % len(restricted_terms)]
        p = make_base_compliant_payload(product_id=f"SKU-CLM-{tc_num:03d}", product_name=f"Claim Test Product {tc_num}")
        p["claims_and_text"]["restricted_words_detected"] = [term]
        p["claims_and_text"]["trademark_disclaimer_present"] = False

        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": f"Restricted Superlative Term '{term}' #{tc_num}",
            "category": "Claims & Advertising",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": [term.lower()]
        })

    # =========================================================================
    # 9. 25 INFANT & CHILD SPECIAL POPULATION VIOLATIONS (TC-441 to TC-465)
    # =========================================================================
    for i in range(441, 466):
        tc_num = i
        p = make_base_compliant_payload(product_id=f"SKU-INF-{tc_num:03d}", product_name=f"Infant Cereal Puree {tc_num}", fcs_category_code="13.1")
        if i % 2 == 0:
            p["product_metadata"]["target_consumer_group"] = "Infants (<24 months)"
            p["conditional_warnings"]["contains_artificial_sweeteners"] = True
            substr = ["sweetener", "infant"]
            title = f"Prohibited Artificial Sweetener in Infant Food #{tc_num}"
        else:
            p["product_metadata"]["target_consumer_group"] = "Children (3-10 years)"
            p["conditional_warnings"]["caffeine_content_mg_per_kg"] = 120.0
            substr = ["caffeine", "prohibited"]
            title = f"Prohibited Caffeine Addition in Child Formulation #{tc_num}"

        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": title,
            "category": "Infant & Child Safety",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": substr
        })

    # =========================================================================
    # 10. 20 PACKAGING & PWM VIOLATIONS (TC-466 to TC-485)
    # =========================================================================
    for i in range(466, 486):
        tc_num = i
        p = make_base_compliant_payload(product_id=f"SKU-PWM-{tc_num:03d}", product_name=f"Plastic Packaging Test {tc_num}")
        p["optional_environmental"]["plastic_thickness_microns"] = 30.0 + (i % 15) # < 50 microns

        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": f"Plastic Film Thickness Under 50 Microns ({p['optional_environmental']['plastic_thickness_microns']:.0f}u) #{tc_num}",
            "category": "Packaging & PWM",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": ["plastic", "50"]
        })

    # =========================================================================
    # 11. 15 RETAIL IDENTIFIERS & SUPPLY CHAIN VIOLATIONS (TC-486 to TC-500)
    # =========================================================================
    for i in range(486, 501):
        tc_num = i
        p = make_base_compliant_payload(product_id=f"SKU-RET-{tc_num:03d}", product_name=f"Retail Identifier Test {tc_num}")
        p["geometry"]["gtin13_barcode"] = f"890103099999{i % 3}" # Invalid check digit

        cases.append({
            "id": f"TC-{tc_num:03d}",
            "title": f"GTIN-13 Barcode Modulo-10 Checksum Failure #{tc_num}",
            "category": "Retail Identifiers",
            "payload": p,
            "expected_verdict": "NON_COMPLIANT",
            "expected_viol_substr": ["gtin-13", "checksum"]
        })

    return cases


def execute_500_tests():
    print("=" * 100)
    print("NUCLEUS IQ (LABELMATE) -- 500 UNIQUE STATUTORY FSSAI REGULATORY TEST CASES BENCHMARK")
    print("=" * 100)

    loaded_rules = auto_load_on_startup()
    print(f"[OK] Ingested {loaded_rules} statutory rules from master Excel database.")

    evaluator = RuleEvaluator()
    cases = generate_500_test_cases()
    print(f"[OK] Generated {len(cases)} unique statutory test cases across 16 FCS food categories.\n")

    passed_tests = 0
    total_tests = len(cases)
    category_stats = {}

    print(f"{'TC ID':<8} {'Scenario / Product Name':<55} {'Expected':<14} {'Got':<14} {'Score':<8} {'Violations':<10} {'Result'}")
    print("-" * 120)

    for idx, tc in enumerate(cases):
        cat = tc["category"]
        category_stats.setdefault(cat, {"total": 0, "passed": 0})
        category_stats[cat]["total"] += 1

        payload_obj = FSSAILabelAuditPayload.model_validate(tc["payload"])
        report = evaluator.evaluate(payload_obj)

        actual_status = report.audit_summary.overall_status
        actual_viol_count = len(report.violations)
        expected_status = tc["expected_verdict"]

        matched = False
        if expected_status == "PASS":
            matched = (actual_status == "PASS" and actual_viol_count == 0)
        else:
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

        # Print sampled progress or failures
        if idx < 30 or idx >= 470 or (idx % 25 == 0) or not matched:
            title_display = tc["title"][:53]
            score_str = f"{report.audit_summary.compliance_score_percentage:.1f}%"
            print(f"{tc['id']:<8} {title_display:<55} {expected_status:<14} {actual_status:<14} {score_str:<8} {actual_viol_count:<10} {res_str}")

        if not matched and actual_viol_count > 0:
            for v in report.violations[:2]:
                print(f"       >> [{v.severity}] {v.rule_id}: {v.issue_description[:80]}")

    print("\n" + "=" * 100)
    print("CATEGORY-WISE REGULATORY ACCURACY BREAKDOWN (500 CASES):")
    print("=" * 100)
    for cat, stat in category_stats.items():
        pct = (stat["passed"] / stat["total"]) * 100.0
        print(f"  * {cat:<36} : {stat['passed']:>3} / {stat['total']:>3} passed ({pct:5.1f}%)")

    overall_pct = (passed_tests / total_tests) * 100.0
    print("-" * 100)
    print(f"FINAL AUDIT ENGINE SCORE: {passed_tests} / {total_tests} PASSED ({overall_pct:.1f}%)")
    print("=" * 100)

    return passed_tests == total_tests

if __name__ == "__main__":
    success = execute_500_tests()
    sys.exit(0 if success else 1)
