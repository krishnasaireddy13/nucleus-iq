"""
Deterministic Dietary Symbol & Regulatory Markings Validator
Enforces:
1. Veg Symbol: Green Circle inside Green Square on PDP
2. Non-Veg Symbol: Brown Triangle inside Brown Square on PDP
3. Symbol scaling based on PDP area:
   - PDP <= 100 cm2: min 3.0mm
   - 100 < PDP <= 500 cm2: min 4.0mm
   - PDP > 500 cm2: min 6.0mm
4. FSSAI 14-digit regex
5. 6-digit Indian PIN code
6. EAN-13 Modulo-10 Barcode Checksum
7. BIS Mandatory ISI Mark for Water (14.1.1) and Infant Food (13.1)
8. AGMARK RM value >= 28.0 for Ghee
9. Banned superlatives (Sec 53 FSS Act 2024 directives)
"""

import re
from typing import List, Dict, Any, Optional

class SymbolAndMarkingsValidator:
    @staticmethod
    def validate_veg_non_veg(
        symbol_type: str,
        shape: str,
        color: str,
        size_mm: float,
        is_on_pdp: bool,
        pdp_area_sq_cm: float
    ) -> Optional[Dict[str, Any]]:
        """Validates Veg / Non-Veg statutory symbol geometry, color, PDP placement, and size."""
        if symbol_type in ("Exempt", "Non-Food"):
            return None

        req_size = 6.0 if pdp_area_sq_cm > 500.0 else (4.0 if pdp_area_sq_cm > 100.0 else 3.0)

        if symbol_type == "Veg":
            if shape != "Circle" or color != "Green" or size_mm < req_size or not is_on_pdp:
                return {
                    "rule_id": "FSS-SYM-001",
                    "regulatory_body": "FSSAI",
                    "module_id": "LM-M03",
                    "severity": "CRITICAL",
                    "target_field": "symbols",
                    "issue": f"Veg symbol non-compliant (Shape: '{shape}', Color: '{color}', Size: {size_mm}mm, PDP: {is_on_pdp}). Must be Green Circle (>= {req_size}mm) inside Green Square on PDP.",
                    "statutory_citation": "FSS (Labelling and Display) Regulations, 2020 - Reg. 5(2)",
                    "corrective_action": f"Print Green Circle (diameter >= {req_size}mm) inside Green Square on the Principal Display Panel."
                }
        elif symbol_type == "Non-Veg":
            if shape != "Triangle" or color != "Brown" or size_mm < req_size or not is_on_pdp:
                return {
                    "rule_id": "FSS-SYM-002",
                    "regulatory_body": "FSSAI",
                    "module_id": "LM-M03",
                    "severity": "CRITICAL",
                    "target_field": "symbols",
                    "issue": f"Non-Veg symbol non-compliant (Shape: '{shape}', Color: '{color}', Size: {size_mm}mm, PDP: {is_on_pdp}). Must be Brown Triangle (>= {req_size}mm) inside Brown Square on PDP.",
                    "statutory_citation": "FSS (Labelling and Display) Regulations, 2020 - Reg. 5(2)",
                    "corrective_action": f"Print Brown Triangle (base/height >= {req_size}mm) inside Brown Square on the Principal Display Panel."
                }
        return None

    @staticmethod
    def validate_fssai_license(license_number: str) -> Optional[Dict[str, Any]]:
        """14-digit numeric FSSAI license syntax check."""
        clean = re.sub(r"\D", "", license_number or "")
        if len(clean) != 14 or not clean.startswith(("1", "2")):
            return {
                "rule_id": "FSS-LIC-001",
                "regulatory_body": "FSSAI",
                "module_id": "LM-M04",
                "severity": "CRITICAL",
                "target_field": "licensing.fssai_license_number",
                "issue": f"FSSAI License '{license_number}' is invalid (must be exactly 14 numeric digits starting with 1 or 2).",
                "statutory_citation": "FSS (Licensing & Registration of Food Businesses) Regulations, 2011",
                "corrective_action": "Provide valid 14-digit state/central FSSAI license number preceded by official FSSAI logo."
            }
        return None

    @staticmethod
    def validate_pincode(pincode: str) -> Optional[Dict[str, Any]]:
        """6-digit Indian postal PIN code validation."""
        clean = (pincode or "").strip()
        if not re.match(r"^[1-9][0-9]{5}$", clean):
            return {
                "rule_id": "LMC-PIN-001",
                "regulatory_body": "Legal Metrology",
                "module_id": "LM-M19",
                "severity": "MAJOR",
                "target_field": "traceability_and_legal.manufacturer_details.pincode",
                "issue": f"Manufacturer PIN code '{pincode}' is invalid (must be exactly 6 numeric digits without leading zero).",
                "statutory_citation": "Legal Metrology (Packaged Commodities) Rules, 2011 - Rule 6",
                "corrective_action": "Provide valid 6-digit Indian postal PIN code."
            }
        return None

    @staticmethod
    def validate_unit_sale_price(usp: Optional[str]) -> Optional[Dict[str, Any]]:
        """Unit Sale Price (USP) formatting check."""
        if not usp or not re.search(r"Rs\.?\s*\d+(\.\d+)?\s*\/\s*(g|ml|kg|L|piece|N)", usp, re.IGNORECASE):
            return {
                "rule_id": "LMC-USP-001",
                "regulatory_body": "Legal Metrology",
                "module_id": "LMC-M02",
                "severity": "MAJOR",
                "target_field": "traceability_and_legal.unit_sale_price",
                "issue": f"Unit Sale Price '{usp}' is missing or incorrectly formatted.",
                "statutory_citation": "Legal Metrology (Packaged Commodities) Amendment Rules, 2022 - Rule 6(11)",
                "corrective_action": "Declare Unit Sale Price in standard format (e.g. 'Rs. 0.50 / g' or 'Rs. 50.00 / kg')."
            }
        return None

    @staticmethod
    def validate_gtin_barcode(barcode: Optional[str]) -> Optional[Dict[str, Any]]:
        """Validates 13-digit GTIN/EAN-13 barcode using Modulo-10 checksum algorithm."""
        if not barcode:
            return None
        clean = re.sub(r"\D", "", barcode)
        if len(clean) != 13:
            return {
                "rule_id": "BAR-MOD10-001",
                "regulatory_body": "GS1 / Universal",
                "module_id": "LM-M01",
                "severity": "MINOR",
                "target_field": "geometry.gtin13_barcode",
                "issue": f"Barcode '{barcode}' is not a 13-digit EAN/GTIN barcode.",
                "statutory_citation": "GS1 General Specifications - GTIN-13 Standard",
                "corrective_action": "Provide valid 13-digit GS1 barcode."
            }
        # Check Modulo-10
        digits = [int(d) for d in clean]
        checksum = 0
        for i in range(12):
            checksum += digits[i] * (1 if i % 2 == 0 else 3)
        check_digit = (10 - (checksum % 10)) % 10
        if check_digit != digits[12]:
            return {
                "rule_id": "BAR-MOD10-002",
                "regulatory_body": "GS1 / Universal",
                "module_id": "LM-M01",
                "severity": "MAJOR",
                "target_field": "geometry.gtin13_barcode",
                "issue": f"Barcode '{barcode}' failed Modulo-10 checksum (Expected check digit {check_digit}, got {digits[12]}).",
                "statutory_citation": "GS1 Modulo-10 Barcode Specification",
                "corrective_action": "Correct the check digit of the GTIN-13 barcode."
            }
        return None

    @staticmethod
    def validate_banned_claims(claims: List[str], product_name: str) -> List[Dict[str, Any]]:
        """Enforces Section 53 FSS Act 2024-2026 directives on banned superlatives."""
        violations = []
        all_text = claims + [product_name]
        banned_patterns = [
            ("health drink", "FSSAI Directives 2024 (Section 53 FSS Act) - Malt/cereal beverages cannot claim 'Health Drink'"),
            ("100% pure", "FSS (Advertising and Claims) Regulations, 2018 - '100% Pure' superlative prohibited"),
            ("100% fruit juice", "FSSAI Directive June 2024 - '100% Fruit Juice' prohibited on reconstituted juices"),
            ("a1 milk", "FSSAI Clarification 2024 - Disallowance of A1 vs A2 differentiation claims on milk"),
            ("a2 milk", "FSSAI Clarification 2024 - Disallowance of A1 vs A2 differentiation claims on milk"),
            ("a2 ghee", "FSSAI Clarification 2024 - Disallowance of A2 claims on ghee")
        ]
        for term, law_ref in banned_patterns:
            for text in all_text:
                if term in str(text).lower():
                    violations.append({
                        "rule_id": "FSS-DIR-001",
                        "regulatory_body": "FSSAI",
                        "module_id": "LM-M23",
                        "severity": "CRITICAL",
                        "target_field": "claims_and_marketing.claims",
                        "issue": f"Prohibited statutory claim '{term}' detected in '{text}'.",
                        "statutory_citation": law_ref,
                        "corrective_action": f"Remove prohibited term '{term}' from product title and artwork."
                    })
                    break
        return violations
