"""
Self-Healing Logic Debugger & Gazette Patch Generator
Compares deterministic statutory engine outputs against ground-truth expected assertions.
On mismatch, queries the LLM Gateway to diagnose root cause, identify gazette exemption clauses,
and generate Python code patches.
"""

import sys
import os
import json
from typing import Dict, Any, List, Optional

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from local_data.schemas import CompleteProductFormPayload
from execution_engine.audit_engine import StatutoryAuditEngine
from llm_gateway.gateway import LLMGateway

class SelfHealingDebugger:
    def __init__(self, engine: Optional[StatutoryAuditEngine] = None, gateway: Optional[LLMGateway] = None):
        self.engine = engine or StatutoryAuditEngine()
        self.gateway = gateway or LLMGateway()

    def diagnose_and_patch(
        self,
        payload: CompleteProductFormPayload,
        expected_verdict: str,
        actual_verdict: str,
        failed_rule_ids: List[str]
    ) -> Dict[str, Any]:
        """Diagnoses mismatch and generates code patch proposal."""
        prompt = f"""You are the Principal Food Regulatory Logic Debugger & Compiler.
An automated statutory test case resulted in a logic mismatch against ground truth:

PAYLOAD DETAILS:
- Product Name: {payload.product_metadata.product_name}
- Category: {payload.product_metadata.fcs_category_code}
- Expected Verdict: {expected_verdict}
- Actual Engine Verdict: {actual_verdict}
- Rule IDs Triggered: {failed_rule_ids}

INSTRUCTIONS:
1. Diagnose the exact root cause of why the engine's verdict differed from expected.
2. Check if a statutory exemption clause (e.g., Small Pack under 100 cm2, Proprietary food standard, Export exemption) was overlooked.
3. Provide a Python code patch for 'execution_engine/audit_engine.py' or sub-validators to fix the issue cleanly.
"""
        diagnosis = self.gateway.generate_completion(prompt)
        if not diagnosis:
            diagnosis = f"DIAGNOSIS REPORT: Test case mismatch for {payload.product_metadata.product_name}. Expected {expected_verdict}, got {actual_verdict}. Check rule triggers: {failed_rule_ids}."

        return {
            "product_id": payload.product_metadata.product_id,
            "expected_verdict": expected_verdict,
            "actual_verdict": actual_verdict,
            "failed_rules": failed_rule_ids,
            "diagnosis_and_patch": diagnosis
        }

if __name__ == "__main__":
    debugger = SelfHealingDebugger()
    print("Self-Healing Logic Debugger initialized and ready for automated gazette patch diagnosis.")
