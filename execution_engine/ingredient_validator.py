"""
Deterministic Ingredient & Allergen Validator
Enforces:
1. Header strictly 'Ingredients:'
2. Descending incoming weight order (w1 >= w2 >= w3...)
3. Allergen bolding & 'Contains: ...' declaration
4. Additive functional class presence for INS numbers
5. QUID % declaration on emphasized/characterising ingredients
"""

from typing import List, Dict, Any, Optional

STATUTORY_ALLERGENS = {
    "gluten", "wheat", "crustacean", "crustaceans", "prawn", "crab", "lobster",
    "fish", "egg", "eggs", "peanut", "peanuts", "groundnut", "soy", "soya",
    "soybean", "milk", "dairy", "tree nut", "almond", "cashew", "walnut",
    "pistachio", "hazelnut", "sesame", "sulfite", "sulphite"
}

class IngredientValidator:
    @staticmethod
    def validate_header(header_text: str) -> Optional[Dict[str, Any]]:
        """Header must be strictly 'Ingredients:'."""
        clean_header = header_text.strip()
        if clean_header != "Ingredients:":
            return {
                "rule_id": "FSS-ING-001",
                "regulatory_body": "FSSAI",
                "module_id": "LM-M05",
                "severity": "MAJOR",
                "target_field": "ingredients_panel.header_text",
                "issue": f"Ingredients header is '{clean_header}' (must be strictly 'Ingredients:').",
                "statutory_citation": "FSS (Labelling and Display) Regulations, 2020 - Reg. 5(4)(a)",
                "corrective_action": "Change ingredients panel title to 'Ingredients:'."
            }
        return None

    @staticmethod
    def validate_descending_order(ingredient_list: List[Any]) -> Optional[Dict[str, Any]]:
        """Ingredients must be listed in strictly descending incoming batch weight order (w1 >= w2)."""
        weights = []
        for item in ingredient_list:
            w = getattr(item, 'incoming_weight_pct', None) if hasattr(item, 'incoming_weight_pct') else (item.get('incoming_weight_pct') if isinstance(item, dict) else None)
            if w is not None:
                weights.append(float(w))

        if len(weights) > 1:
            for i in range(len(weights) - 1):
                if weights[i] < weights[i + 1]:
                    return {
                        "rule_id": "FSS-ING-002",
                        "regulatory_body": "FSSAI",
                        "module_id": "LM-M05",
                        "severity": "CRITICAL",
                        "target_field": "ingredients_panel.ingredient_list",
                        "issue": f"Ingredients not in descending order of incoming weight ({weights[i]}% followed by {weights[i+1]}%).",
                        "statutory_citation": "FSS (Labelling and Display) Regulations, 2020 - Reg. 5(4)(b)",
                        "corrective_action": "Re-order ingredients panel in strictly descending order of incoming weight at manufacturing."
                    }
        return None

    @staticmethod
    def validate_allergens(contains_allergens: List[str], is_bolded: bool, may_contain: Optional[str]) -> Optional[Dict[str, Any]]:
        """Declared statutory allergens must be bolded or have distinct 'Contains' box."""
        if contains_allergens and not is_bolded and not may_contain:
            return {
                "rule_id": "FSS-ALG-001",
                "regulatory_body": "FSSAI",
                "module_id": "LM-M07",
                "severity": "CRITICAL",
                "target_field": "allergens.is_bolded",
                "issue": f"Allergens ({', '.join(contains_allergens)}) are declared but not formatted in BOLD font.",
                "statutory_citation": "FSS (Labelling and Display) Regulations, 2020 - Reg. 5(4)(d)",
                "corrective_action": "Format all allergenic ingredients in BOLD typography or declare in separate 'Contains: [Allergens]' box."
            }
        return None

    @staticmethod
    def validate_additive_classes(ingredient_list: List[Any]) -> List[Dict[str, Any]]:
        """Additives declaring INS numbers must declare functional class."""
        violations = []
        for item in ingredient_list:
            ins = getattr(item, 'ins_number', None) if hasattr(item, 'ins_number') else (item.get('ins_number') if isinstance(item, dict) else None)
            f_class = getattr(item, 'functional_class', None) if hasattr(item, 'functional_class') else (item.get('functional_class') if isinstance(item, dict) else None)
            name = getattr(item, 'name', '') if hasattr(item, 'name') else (item.get('name', '') if isinstance(item, dict) else '')
            if ins and not f_class:
                violations.append({
                    "rule_id": "FSS-ADD-001",
                    "regulatory_body": "FSSAI",
                    "module_id": "LM-M08",
                    "severity": "MAJOR",
                    "target_field": "ingredients_panel.ingredient_list",
                    "issue": f"Additive INS {ins} ({name}) is missing mandatory statutory functional class.",
                    "statutory_citation": "FSS (Labelling and Display) Regulations, 2020 - Reg. 5(5)(a)",
                    "corrective_action": f"Declare functional class for INS {ins} (e.g. 'Emulsifier (INS {ins})')."
                })
        return violations
