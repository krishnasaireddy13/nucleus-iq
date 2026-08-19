"""
Deterministic Typography & PDP Matrix Validator
Enforces:
1. Legal Metrology (LMPC) Fifth Schedule Minimum Font Height Matrix
   - PDP <= 50 cm2: Net Qty >= 1.0mm, General >= 1.0mm
   - 50 < PDP <= 200 cm2: Net Qty >= 2.0mm, General >= 1.0mm
   - 200 < PDP <= 500 cm2: Net Qty >= 4.0mm, General >= 2.0mm
   - 500 < PDP <= 2500 cm2: Net Qty >= 6.0mm, General >= 3.0mm
   - PDP > 2500 cm2: Net Qty >= 8.0mm, General >= 6.0mm
2. Blown/molded/perforated packaging requires 1.5x minimum font size
3. Small pack exemptions (<100 cm2 / <=10g)
"""

from typing import List, Dict, Any, Optional

class TypographyValidator:
    @staticmethod
    def get_required_net_font(pdp_area_sq_cm: float, is_blown: bool = False) -> float:
        """Computes statutory minimum font height in mm for net quantity based on PDP area."""
        if pdp_area_sq_cm <= 50.0:
            base = 1.0
        elif pdp_area_sq_cm <= 200.0:
            base = 2.0
        elif pdp_area_sq_cm <= 500.0:
            base = 4.0
        elif pdp_area_sq_cm <= 2500.0:
            base = 6.0
        else:
            base = 8.0
        return base * 1.5 if is_blown else base

    @staticmethod
    def get_required_general_font(pdp_area_sq_cm: float) -> float:
        """Computes statutory minimum font height in mm for general declarations."""
        if pdp_area_sq_cm <= 50.0:
            return 1.0
        elif pdp_area_sq_cm <= 200.0:
            return 1.0
        elif pdp_area_sq_cm <= 500.0:
            return 2.0
        elif pdp_area_sq_cm <= 2500.0:
            return 3.0
        else:
            return 6.0

    @classmethod
    def validate_typography(
        cls,
        pdp_area_sq_cm: float,
        net_font_height_mm: float,
        general_font_height_mm: float,
        is_small_pack: bool = False,
        is_blown: bool = False
    ) -> List[Dict[str, Any]]:
        violations = []
        if is_small_pack and pdp_area_sq_cm < 100.0:
            return violations  # Small pack exemption applies

        req_net = cls.get_required_net_font(pdp_area_sq_cm, is_blown)
        if net_font_height_mm < req_net:
            violations.append({
                "rule_id": "LMC-FNT-001",
                "regulatory_body": "Legal Metrology",
                "module_id": "LMC-M01",
                "severity": "CRITICAL",
                "target_field": "geometry.net_quantity_font_height_mm",
                "issue": f"Net quantity font height ({net_font_height_mm:.1f}mm) is below required {req_net:.1f}mm for PDP {pdp_area_sq_cm:.1f} cm².",
                "statutory_citation": "Legal Metrology (Packaged Commodities) Rules, 2011 - Fifth Schedule",
                "corrective_action": f"Increase Net Quantity numeral font height to >= {req_net:.1f}mm."
            })

        req_gen = cls.get_required_general_font(pdp_area_sq_cm)
        if general_font_height_mm < req_gen:
            violations.append({
                "rule_id": "FSS-FNT-002",
                "regulatory_body": "FSSAI",
                "module_id": "LM-M28",
                "severity": "MAJOR",
                "target_field": "geometry.general_font_height_mm",
                "issue": f"General declaration font height ({general_font_height_mm:.1f}mm) is below required {req_gen:.1f}mm for PDP {pdp_area_sq_cm:.1f} cm².",
                "statutory_citation": "FSS (Labelling and Display) Regulations, 2020 - Reg. 6 Table 1",
                "corrective_action": f"Increase general statutory declaration font height to >= {req_gen:.1f}mm."
            })

        return violations
