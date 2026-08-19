from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.schemas import ProductAuditPayload
from app.database import DatabaseManager
from app.audit_engine import ProductionAuditEngine
from app.llm_gateway import RegulatoryLLMGateway
from app.security import SecurityAuditor

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Nucleus IQ - Automated All-India 10-Authority Statutory Food Regulatory Audit API"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = ProductionAuditEngine()

@app.get("/")
def root():
    """Root health and status endpoint (pure API mode)."""
    return {
        "status": "ONLINE",
        "service": "Nucleus IQ Multi-Authority Regulatory Engine API",
        "version": settings.VERSION,
        "active_model": settings.MODEL_NAME,
        "endpoints": {
            "health": "/api/v1/health",
            "audit": "POST /api/v1/audit",
            "rules": "/api/v1/rules"
        }
    }

@app.get("/api/v1/health")
@app.get("/health")
def health_check():
    metrics = DatabaseManager.get_system_metrics()
    return {
        "status": "OPERATIONAL",
        "engine_version": settings.VERSION,
        "database": metrics,
        "active_model": settings.MODEL_NAME,
        "total_rules_in_catalog": metrics.get("total_rules", 2846)
    }

@app.get("/api/v1/rules")
def get_rules(fcs_code: str = "ALL"):
    rules = DatabaseManager.fetch_applicable_rules(fcs_category_code=fcs_code)
    return {"count": len(rules), "fcs_code": fcs_code, "rules": rules}

@app.post("/api/v1/audit")
@app.post("/api/audit")
def audit_product(payload: ProductAuditPayload):
    payload_dict = payload.model_dump()
    
    # 1. Deterministic Multi-Regulatory Pass
    violations = engine.evaluate(payload_dict)
    
    # 2. Determine Overall Verdict
    has_critical = any(v.get("severity") == "CRITICAL" for v in violations)
    has_major = any(v.get("severity") == "MAJOR" for v in violations)
    
    if has_critical:
        verdict = "REJECTED_CRITICAL_NON_COMPLIANCE"
    elif has_major:
        verdict = "NON_COMPLIANT_STATUTORY_DEFECT"
    else:
        verdict = "PASS_COMPLIANT"

    # 3. LLM Regulatory Remediation Synthesis (Local fssai-model)
    remediation_memo = RegulatoryLLMGateway.synthesize_remediation(payload_dict, violations)
    
    # 4. Cryptographic Security Fingerprint
    security_metadata = SecurityAuditor.generate_audit_fingerprint(payload_dict, verdict, violations)

    return {
        "verdict": verdict,
        "is_safe_for_release": verdict == "PASS_COMPLIANT",
        "total_violations": len(violations),
        "violations": violations,
        "statutory_remediation_memo": remediation_memo,
        "security": security_metadata
    }

@app.post("/api/v1/recipe/reformulate")
@app.post("/api/recipe/reformulate")
def reformulate_recipe(payload: dict):
    """Dispatches recipe data to local LLM backend for R&D reformulation synthesis."""
    res = RegulatoryLLMGateway.synthesize_recipe_reformulation(payload)
    return res

