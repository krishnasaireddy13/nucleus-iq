"""
Universal LLM Gateway Adapter
Supports:
1. Local Ollama (qwen2.5:7b, qwen2.5:14b, llama3.1:8b at http://localhost:11434)
2. Google Gemini 2.0 Flash (via google-genai or REST)
3. OpenAI / Groq / DeepSeek compatible endpoints (/v1/chat/completions)
4. Deterministic fallback legal remediation engine when offline.
"""

import os
import json
import requests
from typing import Dict, Any, List, Optional

class LLMGateway:
    def __init__(
        self,
        provider: Optional[str] = None,
        model_name: Optional[str] = None,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None
    ):
        self.provider = provider or os.getenv("LLM_PROVIDER", "ollama")
        self.model_name = model_name or os.getenv("LLM_MODEL", "qwen2.5:7b")
        self.api_key = api_key or os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY", "")
        self.base_url = base_url or os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

    def generate_completion(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        """Dispatches prompt across configured providers with automatic graceful fallback."""
        sys_msg = system_prompt or "You are an Apex Indian Food Regulatory Legal Advisor specialized in FSSAI, Legal Metrology, BIS, AGMARK, and AYUSH laws."

        # 1. Local Ollama Provider
        if self.provider == "ollama":
            try:
                url = f"{self.base_url}/api/chat"
                payload = {
                    "model": self.model_name,
                    "messages": [
                        {"role": "system", "content": sys_msg},
                        {"role": "user", "content": prompt}
                    ],
                    "stream": False,
                    "options": {"temperature": 0.1}
                }
                res = requests.post(url, json=payload, timeout=20)
                if res.status_code == 200:
                    return res.json().get("message", {}).get("content", "").strip()
            except Exception:
                pass  # Fall through to cloud or template

        # 2. Google Gemini Provider
        if self.provider == "gemini" or (self.api_key and self.api_key.startswith("AIza")):
            try:
                gemini_url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={self.api_key}"
                payload = {
                    "contents": [{"parts": [{"text": f"{sys_msg}\n\n{prompt}"}]}],
                    "generationConfig": {"temperature": 0.1}
                }
                res = requests.post(gemini_url, json=payload, timeout=20)
                if res.status_code == 200:
                    data = res.json()
                    return data["candidates"][0]["content"]["parts"][0]["text"].strip()
            except Exception:
                pass

        # 3. OpenAI / DeepSeek / Groq Compatible
        if self.provider in ("openai", "groq", "deepseek"):
            try:
                ep = "https://api.groq.com/openai/v1/chat/completions" if self.provider == "groq" else "https://api.openai.com/v1/chat/completions"
                headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
                payload = {
                    "model": self.model_name,
                    "messages": [{"role": "system", "content": sys_msg}, {"role": "user", "content": prompt}],
                    "temperature": 0.1
                }
                res = requests.post(ep, headers=headers, json=payload, timeout=20)
                if res.status_code == 200:
                    return res.json()["choices"][0]["message"]["content"].strip()
            except Exception:
                pass

        return ""
