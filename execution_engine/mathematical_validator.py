"""
Deterministic Mathematical & Macro Validator
Enforces:
1. Added Sugars <= Total Sugars
2. Energy (kcal) within +/-10% of 4-4-9 formula: 4*Carbs + 4*Protein + 9*Fat
3. Trans-Fat <= 2.0% of Total Fat
4. Sodium & Macro sanity ranges
"""

from typing import List, Dict, Any, Optional

class MathematicalValidator:
    @staticmethod
    def validate_sugars(added_sugars: float, total_sugars: float) -> Optional[Dict[str, Any]]:
        """Added Sugars cannot exceed Total Sugars."""
        if added_sugars > total_sugars:
            return {
                "rule_id": "FSS-NIP-001",
                "regulatory_body": "FSSAI",
                "module_id": "LM-M11",
                "severity": "CRITICAL",
                "target_field": "nutritional_information.per_100g_or_100ml.added_sugars_g",
                "issue": f"Added Sugars ({added_sugars:.1f}g) cannot exceed Total Sugars ({total_sugars:.1f}g).",
                "statutory_citation": "FSS (Labelling and Display) Regulations, 2020 - Reg. 5(3)(b)",
                "corrective_action": "Reformulate or correct label: Added sugars must be less than or equal to total sugars."
            }
        return None

    @staticmethod
    def validate_energy(declared_energy: float, carbs: float, protein: float, fat: float) -> Optional[Dict[str, Any]]:
        """Energy (kcal) must be within +/-10% of 4-4-9 calculated macronutrient energy."""
        if declared_energy <= 0:
            return None
        calculated_energy = (carbs * 4.0) + (protein * 4.0) + (fat * 9.0)
        tolerance = max(10.0, calculated_energy * 0.10)
        if abs(declared_energy - calculated_energy) > tolerance:
            return {
                "rule_id": "FSS-NIP-002",
                "regulatory_body": "FSSAI",
                "module_id": "LM-M12",
                "severity": "MAJOR",
                "target_field": "nutritional_information.per_100g_or_100ml.energy_kcal",
                "issue": f"Declared Energy ({declared_energy:.1f} kcal) deviates from calculated macronutrient energy ({calculated_energy:.1f} kcal) by >10%.",
                "statutory_citation": "FSS (Labelling and Display) Regulations, 2020 - Reg. 5(3)(c)",
                "corrective_action": f"Adjust declared energy to approximately {calculated_energy:.1f} kcal (+/-10% statutory tolerance)."
            }
        return None

    @staticmethod
    def validate_trans_fat(trans_fat: float, total_fat: float) -> Optional[Dict[str, Any]]:
        """Industrial trans-fat cap: <= 2.0% of total fat by weight."""
        if total_fat > 0 and (trans_fat / total_fat) > 0.02:
            pct = (trans_fat / total_fat) * 100.0
            return {
                "rule_id": "FSS-NIP-003",
                "regulatory_body": "FSSAI",
                "module_id": "LM-M14",
                "severity": "CRITICAL",
                "target_field": "nutritional_information.per_100g_or_100ml.trans_fat_g",
                "issue": f"Industrial trans-fat ({trans_fat:.2f}g / {total_fat:.1f}g fat = {pct:.1f}%) exceeds statutory 2.0% cap of total fat.",
                "statutory_citation": "FSS (Food Products Standards and Food Additives) Trans-Fat Amendment 2022",
                "corrective_action": "Reformulate oil/fat blend to reduce trans-fat below 2.0% of total fat."
            }
        return None

    @staticmethod
    def validate_recipe_mass_balance(raw_components: List[Any]) -> Optional[Dict[str, Any]]:
        """Recipe components must sum to 100.0% (+/- 0.5% tolerance)."""
        if not raw_components:
            return None
        total_pct = sum(getattr(c, 'weight_pct', 0.0) if hasattr(c, 'weight_pct') else (c.get('weight_pct', 0.0) if isinstance(c, dict) else 0.0) for c in raw_components)
        if abs(total_pct - 100.0) > 0.5:
            return {
                "rule_id": "REC-BAL-001",
                "regulatory_body": "FSSAI",
                "module_id": "LM-M27",
                "severity": "CRITICAL",
                "target_field": "recipe_formulation.raw_components",
                "issue": f"Recipe raw components sum to {total_pct:.2f}% (must balance to 100.0% +/- 0.5%).",
                "statutory_citation": "Good Manufacturing Practice (GMP) Mass Balance Protocol",
                "corrective_action": "Re-balance recipe ingredient batch percentages to total 100.0%."
            }
        return None
