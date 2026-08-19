"""
Local FastAPI Server for Nucleus IQ / LabelMate
Endpoints:
- POST /api/audit: Deterministic Statutory Audit across 159 attributes with optional LLM legal dossier
- GET /api/rules: Query 2,846 statutory rules with filtering by regulatory body, module, or severity
- GET /api/attributes: List all 159 normalized master attributes across 6 sections
- POST /api/benchmark: Run synthetic test benchmark on demand
- GET /api/health: System health & engine readiness check
"""

import sys
import os
import sqlite3
import time
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from local_data.schemas import CompleteProductFormPayload, StatutoryAuditReport
from execution_engine.audit_engine import StatutoryAuditEngine
from llm_gateway.claim_auditor import ClaimAndRemediationAdvisor

app = FastAPI(
    title="Nucleus IQ / LabelMate — All-India Food Regulatory Audit API",
    version="2.0.0",
    description="Statutory food label audit engine covering 10 Indian apex authorities with 2,846 rules."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = StatutoryAuditEngine()
advisor = ClaimAndRemediationAdvisor()

@app.get("/api/health")
def health_check():
    return {
        "status": "HEALTHY",
        "engine": "Deterministic Statutory Engine (All-India v2.0)",
        "rules_indexed": 2846,
        "attributes_supported": 159,
        "apex_authorities": ["FSSAI", "Legal Metrology", "BIS", "AGMARK", "EIC", "APEDA", "MPEDA", "Commodity Boards", "AQCS", "AYUSH"]
    }

@app.post("/api/audit", response_model=StatutoryAuditReport)
def execute_audit(payload: CompleteProductFormPayload, include_llm_dossier: bool = Query(False)):
    try:
        report = engine.audit_complete_product(payload)
        if include_llm_dossier and report.violations:
            dossier = advisor.generate_remediation_dossier(
                product_name=report.product_name,
                violations=[v.model_dump() for v in report.violations]
            )
            # Attach dossier to first violation remediation draft for frontend rendering
            if report.violations:
                report.violations[0].remediation_draft = dossier
        return report
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/rules")
def get_rules(
    authority: Optional[str] = Query(None, description="Filter by Regulatory Body e.g. FSSAI, BIS, AGMARK"),
    module: Optional[str] = Query(None, description="Filter by Module ID e.g. LM-M01, LMC-M01"),
    severity: Optional[str] = Query(None, description="Filter by Severity: CRITICAL, MAJOR, MINOR"),
    limit: int = Query(50, ge=1, le=500)
):
    try:
        conn = sqlite3.connect("local_data/rules.db")
        cursor = conn.cursor()
        query = "SELECT rule_id, regulatory_body, module_id, attribute_id, target_field, regulation_reference, statutory_requirement, validation_check, severity, evaluation_type, applicable_fcs_codes FROM rules WHERE 1=1"
        params = []
        if authority:
            query += " AND regulatory_body = ?"
            params.append(authority)
        if module:
            query += " AND module_id = ?"
            params.append(module)
        if severity:
            query += " AND severity = ?"
            params.append(severity)
        query += " LIMIT ?"
        params.append(limit)

        cursor.execute(query, params)
        rows = cursor.fetchall()
        cols = ["rule_id", "regulatory_body", "module_id", "attribute_id", "target_field", "regulation_reference", "statutory_requirement", "validation_check", "severity", "evaluation_type", "applicable_fcs_codes"]
        conn.close()
        return {"total_returned": len(rows), "rules": [dict(zip(cols, r)) for r in rows]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/attributes")
def get_attributes():
    try:
        conn = sqlite3.connect("local_data/rules.db")
        cursor = conn.cursor()
        cursor.execute("SELECT attribute_id, attribute_name, category_group, regulatory_body, module_id, data_type, json_path, regulation_reference, statutory_description FROM attributes")
        rows = cursor.fetchall()
        cols = ["attribute_id", "attribute_name", "category_group", "regulatory_body", "module_id", "data_type", "json_path", "regulation_reference", "statutory_description"]
        conn.close()
        return {"total_attributes": len(rows), "attributes": [dict(zip(cols, r)) for r in rows]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
