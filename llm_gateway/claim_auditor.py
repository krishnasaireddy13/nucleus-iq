"""
Subjective Claim Auditor & Formal Legal Remediation Advisor
Uses LLMGateway to:
1. Audit nuanced marketing claims against Section 53 of the Food Safety and Standards Act, 2006
2. Draft formal, statutory remediation dossiers citing exact gazette clauses and providing ready-to-print artwork text fixes.
"""

import json
from typing import List, Dict, Any, Optional
from llm_gateway.gateway import LLMGateway

class ClaimAndRemediationAdvisor:
    def __init__(self, gateway: Optional[LLMGateway] = None):
        self.gateway = gateway or LLMGateway()

    def generate_remediation_dossier(self, product_name: str, violations: List[Dict[str, Any]]) -> str:
        """Synthesizes deterministic statutory violations into an authoritative legal advisory notice."""
        if not violations:
            return (
                f"STATUTORY COMPLIANCE NOTICE: Product '{product_name}' has passed all deterministic "
                "statutory checks across FSSAI, Legal Metrology, BIS, AGMARK, and AYUSH standards with 100% compliance."
            )

        prompt = f"""Review the following statutory non-compliance findings for product '{product_name}' and provide a formal, authoritative Legal Remediation Advisory:

VIOLATIONS RECORD:
{json.dumps(violations, indent=2)}

INSTRUCTIONS:
1. Provide a Legal Risk Severity Rating (CRITICAL / HIGH / MODERATE).
2. Group the findings by Regulatory Authority (FSSAI, Legal Metrology, BIS, AGMARK, AYUSH).
3. For each non-compliance, cite the exact Indian Act/Regulation and provide exact replacement text for the food packaging artwork.
4. Output must be formal, concise, and immediately actionable for packaging design teams.
"""
        llm_response = self.gateway.generate_completion(prompt)
        if llm_response:
            return llm_response

        # Fallback offline deterministic legal dossier builder
        dossier = [f"=== STATUTORY LEGAL REMEDIATION ADVISORY: {product_name.upper()} ==="]
        dossier.append("RISK ASSESSMENT: CRITICAL NON-COMPLIANCE DETECTED\n")
        for idx, v in enumerate(violations, 1):
            dossier.append(f"{idx:02d}. [{v.get('regulatory_body', 'FSSAI')}] [{v.get('severity', 'CRITICAL')}] Rule {v.get('rule_id')}:")
            dossier.append(f"    * Finding: {v.get('issue')}")
            dossier.append(f"    * Governing Law: {v.get('statutory_citation')}")
            dossier.append(f"    * Statutory Corrective Action: {v.get('corrective_action')}\n")
        return "\n".join(dossier)
