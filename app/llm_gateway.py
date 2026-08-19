import requests
import json
from app.config import settings

class RegulatoryLLMGateway:
    """Dispatches reasoning tasks to local fine-tuned Ollama fssai-model."""
    
    @classmethod
    def synthesize_remediation(cls, payload: dict, deterministic_violations: list) -> str:
        product_name = payload.get("product_metadata", {}).get("product_name", "Product")
        claims = payload.get("claims_and_text", {}).get("claims", [])
        
        prompt = f"""You are the Principal Food Regulatory Officer under Indian Law (FSSAI, Legal Metrology, BIS, AGMARK).
Product: {product_name}
Claims: {claims}
Detected Violations:
{chr(10).join([f"- {v.get('authority')}: {v.get('issue')}" for v in deterministic_violations[:5]])}

Provide a concise 2-3 bullet point statutory verdict and legal remediation action plan."""

        # 1. Try Local Ollama if available
        try:
            url = f"{settings.OLLAMA_BASE_URL}/api/generate"
            req_body = {
                "model": settings.MODEL_NAME,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.1,
                    "num_predict": 120,
                    "num_ctx": 1024
                }
            }
            res = requests.post(url, json=req_body, timeout=5)
            if res.status_code == 200:
                return res.json().get("response", "").strip()
        except Exception:
            pass

        # 2. Try Cloud Gemini API (Free 24/7 Cloud LLM - Runs even when laptop is shutdown)
        if settings.GEMINI_API_KEY:
            try:
                gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
                headers = {"Content-Type": "application/json"}
                body = {
                    "contents": [{"parts": [{"text": prompt}]}]
                }
                res = requests.post(gemini_url, json=body, headers=headers, timeout=15)
                if res.status_code == 200:
                    data = res.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        return candidates[0]["content"]["parts"][0]["text"].strip()
            except Exception:
                pass

        # 3. Fallback statutory synthesis (Deterministic Cloud Safe)
        if deterministic_violations:
            return f"• Immediate Statutory Notice: Product '{product_name}' has {len(deterministic_violations)} statutory non-compliances flagged under FSS (Labelling and Display) Regulations.\n• Rectify all front-of-pack mandatory declarations, statutory font sizes, and remove unverified medicinal claims before commercial batch distribution."
        return "• FSSAI Statutory Compliance Confirmed: All evaluated packaging attributes and nutrient thresholds conform to standard Indian statutory guidelines."

    @classmethod
    def synthesize_recipe_reformulation(cls, recipe_data: dict) -> dict:
        """Dispatches food science recipe reformulation tasks to LLM."""
        url = f"{settings.OLLAMA_BASE_URL}/api/generate"
        prompt = f"""You are the Chief Food Scientist and R&D Regulatory Formulator.
Analyze this food formulation data:
Product: {recipe_data.get('name')}
Category: {recipe_data.get('fcsCategoryName')}
Current Nutrition: {json.dumps(recipe_data.get('nutrition', {}))}
HFSS Status: {json.dumps(recipe_data.get('hfss', {}))}
BOM: {json.dumps(recipe_data.get('bom', []))}

Respond strictly in JSON format with recommendations to eliminate HFSS warnings and optimize raw cost:
{{
  "summary": "reformulation summary",
  "targetObjective": "objective",
  "suggestedAdjustments": [],
  "predictedClaimsUnlocked": ["High Protein", "Trans-Fat Free"],
  "hfssWarningReductionStrategy": "strategy",
  "sensoryAndCostImpact": "sensory and economic impact"
}}"""
        req_body = {
            "model": settings.MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.2,
                "num_predict": 400,
                "num_ctx": 2048
            }
        }
        try:
            res = requests.post(url, json=req_body, timeout=120)
            if res.status_code == 200:
                text = res.json().get("response", "").strip()
                start = text.find("{")
                end = text.rfind("}")
                if start != -1 and end != -1:
                    return json.loads(text[start:end+1])
        except Exception:
            pass
        return None
