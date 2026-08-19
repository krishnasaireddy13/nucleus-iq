import os
import requests
import json
from typing import Dict, Any, Optional

class LLMGateway:
    """
    Offline Local LLM Gateway for LabelMate.
    Routes regulatory queries directly to the local Ollama instance (fssai-model).
    """
    def __init__(self, ollama_url: Optional[str] = None, model_name: Optional[str] = None):
        self.ollama_url = ollama_url or os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
        self.model_name = model_name or os.getenv("LOCAL_MODEL_NAME", "fssai-model")

    def generate_regulatory_opinion(self, prompt: str, timeout: int = 60) -> Dict[str, Any]:
        """
        Executes offline regulatory inference on the local LLM.
        """
        payload = {
            "model": self.model_name,
            "prompt": prompt,
            "stream": False
        }
        try:
            response = requests.post(self.ollama_url, json=payload, timeout=timeout)
            if response.status_code == 200:
                data = response.json()
                return {
                    "success": True,
                    "model": self.model_name,
                    "opinion": data.get("response", "").strip()
                }
            else:
                return {
                    "success": False,
                    "error": f"Ollama API returned HTTP {response.status_code}: {response.text}"
                }
        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to connect to local Ollama server at {self.ollama_url}: {str(e)}"
            }

if __name__ == "__main__":
    gateway = LLMGateway()
    test_prompt = "Is 'Health Drink' allowed for malt-based beverage packaging in India?"
    print("Testing LLM Gateway with prompt:", test_prompt)
    result = gateway.generate_regulatory_opinion(test_prompt)
    print("Result:", json.dumps(result, indent=2))
