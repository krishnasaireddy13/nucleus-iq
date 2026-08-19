import re
import math
from datetime import datetime
from typing import List, Dict, Any, Optional

from app.schemas import (
    FSSAILabelAuditPayload, Violation, AuditSummary, 
    ModuleSummary, AttributeSummary, AuditReportResponse
)
from app.catalog import get_all_rules, get_all_attributes, get_all_modules, get_all_mpl
import requests
import json
import os


def resolve_target_values(obj: Any, path: str) -> List[Any]:
    """
    Recursively resolves single and array-nested dot notation paths (e.g. ingredient_list[].name).
    Strips '(proposed)' suffix and whitespace from path.
    """
    if not obj or not path:
        return []

    clean_path = path.replace(' (proposed)', '').strip()
    parts = clean_path.split('.')
    current_items = [obj]

    for part in parts:
        next_items = []
        is_array_part = part.endswith('[]')
        key = part[:-2] if is_array_part else part

        for item in current_items:
            val = None
            if isinstance(item, dict):
                val = item.get(key)
            elif hasattr(item, key):
                val = getattr(item, key)

            if val is not None:
                if isinstance(val, list) and not is_array_part:
                    next_items.append(val)
                elif isinstance(val, list) and is_array_part:
                    next_items.extend(val)
                else:
                    next_items.append(val)
        current_items = next_items

    return current_items


def calculate_ean13_checksum(barcode: str) -> bool:
    """
    Validates EAN-13 / GTIN-13 standard Modulo-10 checksum:
    Alternating x1 and x3 weighting on first 12 digits.
    Computed check digit equals the 13th digit.
    """
    clean_code = re.sub(r'[\s\-]', '', str(barcode).strip())
    if not re.match(r'^\d{13}$', clean_code):
        return False

    digits = [int(d) for d in clean_code]
    weighted_sum = sum(d * (1 if idx % 2 == 0 else 3) for idx, d in enumerate(digits[:12]))
    calculated_check = (10 - (weighted_sum % 10)) % 10
    return calculated_check == digits[12]


def validate_date_string(date_str: str) -> bool:
    """
    Validates common FSSAI date formats:
    - DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY
    - MM/YYYY, MM-YYYY
    - YYYY-MM-DD
    - Descriptive shelf life strings: e.g., '180 days from packaging', '6 months from mfg'
    """
    if not date_str or not str(date_str).strip():
        return False
    s = str(date_str).strip()
    
    # Common numeric date patterns
    numeric_patterns = [
        r'^\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4}$', # DD/MM/YYYY
        r'^\d{1,2}[\/\-\.]\d{4}$',                 # MM/YYYY
        r'^\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2}$'  # YYYY-MM-DD
    ]
    for p in numeric_patterns:
        if re.match(p, s):
            return True
            
    # Descriptive duration text (e.g. '180 days from mfg', '12 months from pkd')
    duration_pattern = r'(?i)^\d+\s*(days?|months?|years?|weeks?)\s*(from|of)?\s*(mfg|manufacturing|pkg|packaging|pack|production)?'
    if re.match(duration_pattern, s):
        return True

    return False


class RuleEvaluator:
    def __init__(self):
        self.attributes = get_all_attributes()
        self.modules = get_all_modules()
        self.mpl_master = get_all_mpl()

    def evaluate(self, payload: FSSAILabelAuditPayload) -> AuditReportResponse:
        violations: List[Violation] = []
        rules = get_all_rules()
        active_rules = [r for r in rules if r.get('is_active', True)]
        prod_fcs = (payload.product_metadata.fcs_category_code or "ALL").strip()

        evaluated_rules: List[Dict[str, Any]] = []

        # =====================================================================
        # 1. DYNAMIC EVALUATION OVER ACTIVE RULES
        # =====================================================================
        for rule in active_rules:
            applicable_fcs = str(rule.get('applicable_fcs_codes') or 'ALL').strip()
            excluded_fcs = str(rule.get('excluded_fcs_codes') or '').strip()

            # FCS Hierarchy & Exclusion Filtering
            def matches_fcs(fcs_rule_code: str, fcs_product_code: str) -> bool:
                if fcs_rule_code == 'ALL' or fcs_product_code == 'ALL':
                    return True
                # Clean codes (e.g. '13.0' -> root prefix '13.')
                rule_clean = fcs_rule_code.rstrip('.0') if fcs_rule_code.endswith('.0') and len(fcs_rule_code) > 3 else fcs_rule_code
                prod_clean = fcs_product_code.rstrip('.0') if fcs_product_code.endswith('.0') and len(fcs_product_code) > 3 else fcs_product_code
                
                # Check root or exact prefix match
                rule_root = fcs_rule_code.split('.')[0]
                prod_root = fcs_product_code.split('.')[0]
                if fcs_rule_code.endswith('.0') and prod_root == rule_root:
                    return True
                return fcs_product_code.startswith(fcs_rule_code) or fcs_rule_code.startswith(fcs_product_code)

            if excluded_fcs:
                excluded_list = [ex.strip() for ex in re.split(r'[,;]', excluded_fcs) if ex.strip()]
                if any(matches_fcs(ex, prod_fcs) for ex in excluded_list):
                    continue

            if applicable_fcs != 'ALL' and applicable_fcs != '':
                applicable_list = [app.strip() for app in re.split(r'[,;]', applicable_fcs) if app.strip()]
                if not any(matches_fcs(app, prod_fcs) for app in applicable_list):
                    continue

            evaluated_rules.append(rule)
            rule_id = str(rule.get('rule_id') or 'RULE-000').strip()
            module_id = str(rule.get('module_id') or 'LM-M01').strip()
            checklist = str(rule.get('checklist_category') or 'General').strip()
            attribute_id = str(rule.get('attribute_id') or 'ATTR-001').strip()
            severity = str(rule.get('severity') or 'MAJOR').strip().upper()
            target_field = str(rule.get('target_field') or '').strip()
            eval_type = str(rule.get('evaluation_type') or 'PRESENCE').strip().upper()
            citation = str(rule.get('regulation_reference') or 'FSSAI Regulations').strip()
            statutory_req = str(rule.get('statutory_requirement') or 'Comply with statutory standard.').strip()
            val_check = str(rule.get('validation_check') or 'Failed validation check.').strip()
            params = rule.get('rule_parameters') or {}

            values = resolve_target_values(payload, target_field)
            passed = True
            issue = val_check

            # -----------------------------------------------------------------
            # 1. PRESENCE EVALUATOR
            # -----------------------------------------------------------------
            if eval_type == 'PRESENCE':
                is_optional_field = False
                
                # Recipe sub-ingredients are only evaluated if compound ingredients with sub_ingredients are present
                if 'sub_ingredients' in target_field:
                    has_sub = False
                    if payload.recipe_formulation and payload.recipe_formulation.raw_components:
                        for c in payload.recipe_formulation.raw_components:
                            if c.sub_ingredients and len(c.sub_ingredients) > 0:
                                has_sub = True
                                break
                    if not has_sub:
                        is_optional_field = True

                # Processing aids are optional unless declared in recipe
                elif 'processing_aids' in target_field:
                    if not payload.recipe_formulation or not payload.recipe_formulation.processing_aids:
                        is_optional_field = True

                # Characterising ingredient & QUID % are only checked if characterising ingredient is declared or present
                elif 'characterising_ingredient' in target_field or 'quid_declared_pct' in target_field:
                    if not payload.product_metadata.characterising_ingredient:
                        is_optional_field = True

                # Allergen contains & advisory arrays are optional (food without allergens is compliant with empty list)
                elif 'allergens.contains' in target_field or 'allergens.may_contain_statement' in target_field or 'raw_components[].allergens' in target_field:
                    is_optional_field = True

                # Claims and category logos are optional marketing/fortification declarations
                elif 'claims_and_text.claims' in target_field or 'fssai_and_logos.category_logos' in target_field:
                    is_optional_field = True

                # INS numbers and additive functional classes in ingredient list are optional unless additives are declared
                elif 'ins_number' in target_field or 'functional_class' in target_field:
                    # Only mandatory if any ingredient item has an INS number or is an additive
                    has_additives = any(bool(ing.ins_number) for ing in payload.ingredients_panel.ingredient_list)
                    if not has_additives:
                        is_optional_field = True

                # Conditional botanical/starch/animal sources only required if specific ingredients exist
                elif 'botanical_source' in target_field or 'starch_type' in target_field or 'animal_source' in target_field:
                    has_relevant_ing = False
                    for ing in payload.ingredients_panel.ingredient_list:
                        n = ing.name.lower()
                        if 'botanical_source' in target_field and ('oil' in n or 'fat' in n):
                            has_relevant_ing = True
                        elif 'starch_type' in target_field and 'starch' in n:
                            has_relevant_ing = True
                        elif 'animal_source' in target_field and 'gelatin' in n:
                            has_relevant_ing = True
                    if not has_relevant_ing:
                        is_optional_field = True

                # Gluten cereal type and tree nut varieties are optional specific descriptors
                elif 'gluten_cereal_type' in target_field or 'tree_nut_varieties' in target_field:
                    is_optional_field = True

                # Artificial sweeteners & caffeine in infant/child formulations
                elif 'contains_artificial_sweeteners' in target_field or 'caffeine_content' in target_field or 'sweetener_names' in target_field:
                    consumer_group = (payload.product_metadata.target_consumer_group or "").lower()
                    is_infant_or_child = any(g in consumer_group for g in ['infant', 'child', '<24', 'baby', 'kid']) or prod_fcs.startswith('13.1')
                    if is_infant_or_child:
                        cw = payload.conditional_warnings
                        if cw and cw.contains_artificial_sweeteners:
                            passed = False
                            issue = "Artificial sweeteners are prohibited in infant / child food formulations per FSS (Foods for Infant Nutrition) Regulations, 2020."
                        elif cw and cw.caffeine_content_mg_per_kg and cw.caffeine_content_mg_per_kg > 0:
                            passed = False
                            issue = "Any added caffeine is strictly prohibited in infant and child food products per FSS (Foods for Infant Nutrition) Regulations, 2020 and IMS Act, 1992."
                    is_optional_field = True

                # Restricted words detected array is optional (empty array is completely compliant)
                elif 'restricted_words_detected' in target_field or 'category_logos' in target_field or 'unit_sale_price' in target_field or 'directions_for_use' in target_field or 'gluten_ppm' in target_field:
                    is_optional_field = True

                # Multi-Authority & Specialized Scheme fields (Only evaluated if product opts into that scheme)
                elif any(p in target_field for p in ['agmark_details', 'bis_details', 'export_details', 'import_details', 'ayush_details', 'commodity_board_details', 'optional_retail_identifiers']):
                    is_optional_field = True

                # Optional environmental fields (PWM)
                elif 'optional_environmental' in target_field or 'resin_identification_code' in target_field or 'epr_registration_no' in target_field or 'plastic_thickness' in target_field or 'has_tidyman_logo' in target_field:
                    is_optional_field = True

                if not is_optional_field:
                    if not values or all(
                        v is None or 
                        (isinstance(v, str) and not v.strip()) or 
                        (isinstance(v, list) and len(v) == 0)
                        for v in values
                    ):
                        passed = False
                        issue = f"Mandatory field '{target_field}' is missing or empty."

            # -----------------------------------------------------------------
            # 2. ARRAY_DESCENDING EVALUATOR (ATTR-058)
            # -----------------------------------------------------------------
            elif eval_type == 'ARRAY_DESCENDING':
                weights = [
                    i.incoming_weight_pct for i in payload.ingredients_panel.ingredient_list 
                    if i.incoming_weight_pct is not None
                ]
                if len(weights) > 1:
                    if not all(weights[i] >= weights[i+1] for i in range(len(weights)-1)):
                        passed = False
                        issue = "Ingredients are not declared in descending order of incoming weight (w_i >= w_i+1)."

            # -----------------------------------------------------------------
            # 3. QUID_CHECK EVALUATOR (ATTR-059)
            # -----------------------------------------------------------------
            elif eval_type == 'QUID_CHECK':
                char_ing = (payload.product_metadata.characterising_ingredient or "").strip()
                prod_name = (payload.product_metadata.product_name or "").strip()
                
                # Check characterising ingredient or if an ingredient name is prominently in product name
                if char_ing:
                    matching = [
                        i for i in payload.ingredients_panel.ingredient_list 
                        if char_ing.lower() in i.name.lower()
                    ]
                    if matching and any(m.quid_declared_pct is None for m in matching):
                        passed = False
                        issue = f"Characterising ingredient '{char_ing}' must declare Quantitative Ingredient Declaration (QUID %)."

            # -----------------------------------------------------------------
            # 4. INS_LOOKUP EVALUATOR (ATTR-061)
            # -----------------------------------------------------------------
            elif eval_type == 'INS_LOOKUP':
                for ing in payload.ingredients_panel.ingredient_list:
                    if ing.ins_number and not (ing.functional_class and ing.functional_class.strip()):
                        passed = False
                        issue = f"Additive INS {ing.ins_number} ('{ing.name}') is missing mandatory technological functional class."
                        break

            # -----------------------------------------------------------------
            # 5. ALLERGEN_CHECK EVALUATOR (ATTR-071, ATTR-072)
            # -----------------------------------------------------------------
            elif eval_type == 'ALLERGEN_CHECK':
                if payload.allergens.contains and len(payload.allergens.contains) > 0:
                    if not payload.allergens.is_bolded and not (payload.allergens.may_contain_statement and payload.allergens.may_contain_statement.strip()):
                        passed = False
                        issue = "Declared allergens must be displayed in bold font or covered by a distinct cross-contact advisory statement."

            # -----------------------------------------------------------------
            # 6. RESTRICTED_WORDS EVALUATOR (ATTR-109, ATTR-110, ATTR-111)
            # -----------------------------------------------------------------
            elif eval_type == 'RESTRICTED_WORDS':
                detected_words = (payload.claims_and_text.restricted_words_detected or []) + (payload.claims_and_text.claims or [])
                detected_str = " ".join(detected_words).lower()
                
                # 1. 100% Fruit Juice ban if reconstituted (FSSAI Directive June 2024)
                if "100% fruit juice" in detected_str:
                    has_reconstituted = any(i.is_reconstituted for i in payload.ingredients_panel.ingredient_list)
                    if has_reconstituted:
                        passed = False
                        issue = "Claim '100% fruit juice' is prohibited when reconstituted ingredients/concentrates are used per FSSAI Directives."

                # 2. Banned terms / Superlatives Check (FSSAI 2024 Directives & Advertising & Claims 2018)
                if passed:
                    superlatives = params.get('banned_terms', ["100% pure", "pure", "natural", "fresh", "100% real", "health drink", "a1 milk", "a2 milk", "a1", "a2"])
                    for sup in superlatives:
                        if sup.lower() in detected_str:
                            if sup.lower() in ["health drink", "a1 milk", "a2 milk", "a1", "a2"]:
                                passed = False
                                issue = f"Prohibited statutory term/claim '{sup}' detected per FSSAI Orders & Directives (2024)."
                                break
                            elif not payload.claims_and_text.trademark_disclaimer_present:
                                passed = False
                                issue = (
                                    f"Brand name/trade mark containing superlative '{sup}' requires statutory disclaimer: "
                                    f"'*This is only a brand name or trademark and does not represent its true nature' "
                                    f"per FSS (Advertising and Claims) Regulations, 2018 (Schedule V)."
                                )
                                break

            # -----------------------------------------------------------------
            # 7. SYMBOL_CHECK EVALUATOR (ATTR-026 TO ATTR-030)
            # FSS (Labelling and Display) Regulations, 2020, Schedule II, Clause 1(1)
            # -----------------------------------------------------------------
            elif eval_type == 'SYMBOL_CHECK':
                sym = payload.symbols.veg_non_veg
                pdp = payload.geometry.pdp_area_sq_cm
                
                # Official 4-tier PDP sizing schedule:
                # <= 100 cm² -> min 3.0 mm
                # 100 to 500 cm² -> min 4.0 mm
                # 500 to 2500 cm² -> min 6.0 mm
                # > 2500 cm² -> min 8.0 mm
                if pdp <= 100:
                    req_size = 3.0
                    tier_str = "PDP ≤ 100 cm²"
                elif pdp <= 500:
                    req_size = 4.0
                    tier_str = "100 < PDP ≤ 500 cm²"
                elif pdp <= 2500:
                    req_size = 6.0
                    tier_str = "500 < PDP ≤ 2500 cm²"
                else:
                    req_size = 8.0
                    tier_str = "PDP > 2500 cm²"

                if sym.type == 'Veg':
                    if sym.shape != 'Circle' or sym.color != 'Green' or sym.size_mm < req_size or not sym.is_on_pdp:
                        passed = False
                        issue = f"Veg symbol non-compliant: Must be Green circle (min {req_size} mm for {tier_str}) displayed prominently on PDP."
                elif sym.type == 'Non-Veg':
                    if sym.shape != 'Triangle' or sym.color != 'Brown' or sym.size_mm < req_size or not sym.is_on_pdp:
                        passed = False
                        issue = f"Non-Veg symbol non-compliant: Must be Brown triangle (min {req_size} mm for {tier_str}) displayed prominently on PDP."

            # -----------------------------------------------------------------
            # 8. FSSAI_LICENSE_CHECK EVALUATOR (ATTR-031)
            # -----------------------------------------------------------------
            elif eval_type == 'FSSAI_LICENSE_CHECK':
                lic = str(payload.fssai_and_logos.fssai_license_number or "").strip()
                clean_lic = re.sub(r'(?i)lic\.?\s*no\.?|license\s*no\.?|\s+', '', lic)
                if not re.match(r'^\d{14}$', clean_lic):
                    passed = False
                    issue = f"FSSAI License number '{lic}' is invalid (must be exactly 14 numeric digits)."

            # -----------------------------------------------------------------
            # 9. FONT_SIZE_CHECK EVALUATOR (ATTR-113, ATTR-114)
            # -----------------------------------------------------------------
            elif eval_type == 'FONT_SIZE_CHECK':
                pdp = payload.geometry.pdp_area_sq_cm
                is_small_pack = payload.geometry.is_small_pack or payload.geometry.small_pack_exemption_claimed or pdp <= 50

                if is_small_pack:
                    req_net = 1.0
                    req_gen = 1.0
                elif pdp <= 200:
                    req_net = 2.0
                    req_gen = 1.0
                elif pdp <= 500:
                    req_net = 4.0
                    req_gen = 2.0
                elif pdp <= 2500:
                    req_net = 6.0
                    req_gen = 3.0
                else:
                    req_net = 8.0
                    req_gen = 6.0

                net_font = payload.formatting.net_quantity_font_height_mm
                gen_font = payload.formatting.general_font_height_mm

                if net_font < req_net or gen_font < req_gen:
                    passed = False
                    issue = (
                        f"Font height non-compliant for PDP area {pdp} cm²: "
                        f"Net Qty font ({net_font} mm, required >= {req_net} mm), "
                        f"General font ({gen_font} mm, required >= {req_gen} mm)."
                    )

            # -----------------------------------------------------------------
            # 10. NUTRITION_CALCULATION EVALUATOR (ATTR-085, ATTR-089)
            # -----------------------------------------------------------------
            elif eval_type == 'NUTRITION_CALCULATION':
                nip = payload.nutritional_information.per_100g_or_100ml
                # Sugar balance: Added Sugars <= Total Sugars
                if nip.added_sugars_g > nip.total_sugars_g:
                    passed = False
                    issue = f"Added Sugars ({nip.added_sugars_g}g) cannot exceed Total Sugars ({nip.total_sugars_g}g)."

                # Fat balance: Saturated Fat <= Total Fat
                elif nip.saturated_fat_g > nip.total_fat_g:
                    passed = False
                    issue = f"Saturated Fat ({nip.saturated_fat_g}g) cannot exceed Total Fat ({nip.total_fat_g}g)."

                # Caloric energy balance: E_calc = 4*Carbs + 4*Protein + 9*Fat
                if passed:
                    e_calc = (4.0 * nip.carbohydrates_g) + (4.0 * nip.protein_g) + (9.0 * nip.total_fat_g)
                    declared_e = nip.energy_kcal
                    allowed_margin = max(10.0, 0.10 * e_calc)
                    if abs(declared_e - e_calc) > allowed_margin:
                        passed = False
                        issue = (
                            f"Declared energy ({declared_e} kcal) deviates significantly from calculated energy "
                            f"({e_calc:.1f} kcal based on 4*C + 4*P + 9*F; allowed delta ±{allowed_margin:.1f} kcal)."
                        )

            # -----------------------------------------------------------------
            # 11. RECIPE_RECONCILIATION EVALUATOR (ATTR-042, ATTR-054)
            # -----------------------------------------------------------------
            elif eval_type == 'RECIPE_RECONCILIATION':
                if payload.recipe_formulation and payload.recipe_formulation.raw_components:
                    total_weight = sum(c.weight_pct for c in payload.recipe_formulation.raw_components)
                    if abs(total_weight - 100.0) > 0.5:
                        passed = False
                        issue = f"Recipe raw component percentages sum to {total_weight:.2f}%, expected 100.0% (±0.5% tolerance)."

            # -----------------------------------------------------------------
            # 12. CHECKSUM_VALIDATION EVALUATOR (ATTR-116 / GTIN-13)
            # -----------------------------------------------------------------
            elif eval_type in ('CHECKSUM_VALIDATION', 'GTIN13_CHECK'):
                barcode = (
                    payload.geometry.gtin13_barcode or 
                    (payload.optional_retail_identifiers and payload.optional_retail_identifiers.gtin_number) or 
                    ""
                )
                if barcode:
                    if not calculate_ean13_checksum(barcode):
                        passed = False
                        issue = f"GTIN-13 / EAN-13 barcode '{barcode}' failed Modulo-10 checksum validation."

            # -----------------------------------------------------------------
            # 13. RANGE EVALUATOR (Trans-Fat Cap <=2%, Caffeine Limit <=300 mg/L)
            # -----------------------------------------------------------------
            elif eval_type == 'RANGE':
                # Industrial Trans-Fat Cap: trans_fat_g / total_fat_g <= 0.02 (2% of total fat)
                if 'trans_fat' in target_field.lower():
                    nip = payload.nutritional_information.per_100g_or_100ml
                    if nip.total_fat_g > 0 and (nip.trans_fat_g / nip.total_fat_g) > 0.02:
                        passed = False
                        issue = f"Trans fat ({nip.trans_fat_g}g) exceeds statutory cap of 2% of total fat ({nip.total_fat_g}g)."

                # Caffeine Limit for Caffeinated Beverages (<= 300 mg/L)
                elif 'caffeine' in target_field.lower():
                    caffeine_val = (
                        payload.nutritional_information.caffeine_mg_per_litre or 
                        (payload.conditional_warnings and payload.conditional_warnings.caffeine_content_mg_per_kg) or 
                        0.0
                    )
                    if caffeine_val > 300.0:
                        passed = False
                        issue = f"Caffeine content ({caffeine_val} mg/L) exceeds statutory limit of 300 mg/L for caffeinated beverages."

                # Plastic thickness check (>= 50 microns)
                elif 'plastic_thickness' in target_field.lower():
                    pt = payload.optional_environmental.plastic_thickness_microns if payload.optional_environmental else None
                    if pt is not None and pt < 50.0:
                        passed = False
                        issue = f"Plastic packaging thickness ({pt} microns) is below statutory minimum 50 microns."

            # -----------------------------------------------------------------
            # 14. INFANT_SAFETY_CHECK EVALUATOR
            # FSS (Foods for Infant Nutrition) Regulations, 2020 & IMS Act, 1992
            # -----------------------------------------------------------------
            elif eval_type == 'INFANT_SAFETY_CHECK':
                consumer_group = (payload.product_metadata.target_consumer_group or "").lower()
                is_infant = any(g in consumer_group for g in ['infant', 'child', '<24', 'baby']) or prod_fcs.startswith('13.1')
                if is_infant:
                    cw = payload.conditional_warnings
                    if cw and cw.contains_artificial_sweeteners:
                        passed = False
                        issue = "Artificial sweeteners are strictly prohibited in infant / child formulations per FSS (Foods for Infant Nutrition) Regulations, 2020."
                    elif cw and cw.caffeine_content_mg_per_kg and cw.caffeine_content_mg_per_kg > 0:
                        passed = False
                        issue = "Any added caffeine is strictly prohibited in infant and child formulations per FSS (Foods for Infant Nutrition) Regulations, 2020 and IMS Act, 1992."

            # -----------------------------------------------------------------
            # 15. REGEX EVALUATOR (PIN Code, Dates, Batch Number, Email)
            # -----------------------------------------------------------------
            elif eval_type == 'REGEX':
                if 'pincode' in target_field.lower() or 'address' in target_field.lower():
                    pincode = str(payload.traceability_and_legal.manufacturer_details.pincode or "").strip()
                    if pincode and not re.match(r'^\d{6}$', pincode):
                        passed = False
                        issue = f"Manufacturer PIN code '{pincode}' is invalid (must be exactly 6 numeric digits)."

                elif 'email' in target_field.lower():
                    email = str(payload.traceability_and_legal.consumer_care.email or "").strip()
                    if email and not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', email):
                        passed = False
                        issue = f"Consumer care email '{email}' is not a valid email address."

                elif 'date_of_manufacture' in target_field.lower():
                    mfg = str(payload.traceability_and_legal.date_of_manufacture or "").strip()
                    if mfg and not validate_date_string(mfg):
                        passed = False
                        issue = f"Date of manufacture '{mfg}' format is invalid."

                elif 'expiry_date' in target_field.lower():
                    exp = str(payload.traceability_and_legal.expiry_date or "").strip()
                    if exp and not validate_date_string(exp):
                        passed = False
                        issue = f"Expiry date '{exp}' format is invalid."

                elif 'batch_number' in target_field.lower():
                    batch = str(payload.traceability_and_legal.batch_number or "").strip()
                    if not batch:
                        passed = False
                        issue = "Batch / lot number is missing."

            # Record Violation on Failure
            if not passed:
                sev_norm = "CRITICAL" if "CRIT" in severity else ("MAJOR" if "MAJ" in severity else "MINOR")
                violations.append(Violation(
                    rule_id=rule_id,
                    module_id=module_id,
                    checklist_category=checklist,
                    attribute_id=attribute_id,
                    severity=sev_norm, # type: ignore
                    field_path=target_field,
                    issue_description=issue,
                    regulation_reference=citation,
                    statutory_requirement=statutory_req,
                    corrective_action=f"Update '{target_field}' to comply with {citation}."
                ))

        # =====================================================================
        # 2. COMPILE 30 COMPLIANCE MODULE SUMMARIES
        # =====================================================================
        module_summaries: List[ModuleSummary] = []
        for mod in self.modules:
            m_code = mod.get("Module_Code", "")
            m_name = mod.get("Module_Name", "")
            m_rules = [r for r in evaluated_rules if r.get("module_id") == m_code]
            m_total = len(m_rules)
            m_failed = sum(1 for v in violations if v.module_id == m_code)
            m_passed = max(0, m_total - m_failed)
            module_summaries.append(ModuleSummary(
                module_id=m_code,
                module_name=m_name,
                total_rules=m_total,
                passed_rules=m_passed,
                failed_rules=m_failed,
                status="PASS" if m_failed == 0 else "FAIL"
            ))

        # =====================================================================
        # 3. COMPILE 114 ATTRIBUTES COMPLIANCE MATRIX
        # =====================================================================
        attribute_summaries: List[AttributeSummary] = []
        for attr in self.attributes:
            a_id = attr.get("Attribute_ID", "")
            a_name = attr.get("Attribute_Name", "")
            a_path = attr.get("JSON_Path", "")
            a_violation = next((v for v in violations if v.attribute_id == a_id), None)
            attribute_summaries.append(AttributeSummary(
                attribute_id=a_id,
                attribute_name=a_name,
                target_field=a_path,
                status="COMPLIANT" if not a_violation else "NON_COMPLIANT",
                failure_reason=a_violation.issue_description if a_violation else None
            ))

        # =====================================================================
        # 4. COMPUTE AUDIT METRICS & VERDICT
        # =====================================================================
        total_evals = len(evaluated_rules)
        failed_count = len(violations)
        passed_count = max(0, total_evals - failed_count)

        crit_count = sum(1 for v in violations if v.severity == "CRITICAL")
        maj_count = sum(1 for v in violations if v.severity == "MAJOR")
        min_count = sum(1 for v in violations if v.severity == "MINOR")

        score = 100.0 if total_evals == 0 else round(max(0.0, (passed_count / total_evals) * 100), 2)
        
        # Overall Status Determination:
        # - PASS: Exactly 0 violations
        # - REJECTED: Any banned superlative/claim, severe safety failure, >=3 critical violations, or score < 70%
        # - NON_COMPLIANT: Standard technical non-compliances
        has_banned_claim = any(
            'prohibited' in v.issue_description.lower() or 
            'restricted' in v.issue_description.lower() or 
            'banned' in v.issue_description.lower()
            for v in violations
        )
        if failed_count == 0:
            status = "PASS"
        elif has_banned_claim or crit_count >= 3 or score < 70.0:
            status = "REJECTED"
        else:
            status = "NON_COMPLIANT"

        # --------------------------------------------------------------------
        # Query Local LLM (fssai-model) for Statutory Legal Advisory
        # --------------------------------------------------------------------
        ai_statutory_opinion = None
        ai_remediation_memo = None
        
        try:
            ollama_url = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
            model_name = os.getenv("LOCAL_MODEL_NAME", "fssai-model")
            
            top_issues = [f"{v.field_path}: {v.issue_description} (Ref: {v.regulation_reference})" for v in violations[:4]]
            prompt = f"""You are the Apex Indian Food Regulatory Intelligence Model for FSSAI, Legal Metrology, BIS, and AGMARK.
Audit Product: '{payload.product_metadata.product_name}' (FCS Category: {payload.product_metadata.fcs_category_code}).
Detected Non-Compliances:
{chr(10).join(top_issues) if top_issues else 'None. Fully compliant.'}

Provide an authoritative 2-3 bullet point statutory verdict and remediation note for the QA packaging team."""

            res = requests.post(
                ollama_url,
                json={"model": model_name, "prompt": prompt, "stream": False, "options": {"temperature": 0.1, "num_predict": 150}},
                timeout=25
            )
            if res.status_code == 200:
                ai_statutory_opinion = res.json().get("response", "").strip()
                ai_remediation_memo = f"Offline Model: {model_name} | Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
        except Exception:
            # Fallback if Ollama is not active
            ai_statutory_opinion = "Statutory evaluation completed using Nucleus IQ Deterministic Rules Matrix."

        return AuditReportResponse(
            audit_metadata={
                "audit_timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "product_id": payload.product_metadata.product_id,
                "product_name": payload.product_metadata.product_name,
                "brand_name": payload.product_metadata.brand_name,
                "fcs_category_code": payload.product_metadata.fcs_category_code,
                "fcs_category_name": payload.product_metadata.fcs_category_name,
                "engine_version": "Nucleus IQ Automated Engine v3.0 + Local LLM"
            },
            audit_summary=AuditSummary(
                total_rules_evaluated=total_evals,
                passed_rules=passed_count,
                failed_rules=failed_count,
                compliance_score_percentage=score,
                overall_status=status,
                critical_violations_count=crit_count,
                major_violations_count=maj_count,
                minor_violations_count=min_count
            ),
            module_summaries=module_summaries,
            attribute_summaries=attribute_summaries,
            violations=violations,
            authorities_evaluated=["FSSAI", "Legal Metrology (LMPC)", "BIS", "AGMARK", "AYUSH", "CPCB", "CCPA"],
            ai_statutory_opinion=ai_statutory_opinion,
            ai_remediation_memo=ai_remediation_memo
        )
