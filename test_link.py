import sys
import io
import requests
import json

# Force UTF-8 encoding for Windows terminals
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

def test_linked_model():
    ollama_url = "http://localhost:11434/api/generate"
    
    payload = {
        "model": "fssai-model",
        "prompt": "Is 'Health Drink' allowed for malt-based beverage packaging in India?",
        "stream": False
    }

    try:
        response = requests.post(ollama_url, json=payload, timeout=45)
        if response.status_code == 200:
            result = response.json().get("response", "")
            print("=" * 65)
            print("✅ MODEL SUCCESSFULLY LINKED TO PYTHON BACKEND!")
            print("=" * 65)
            print(result)
        else:
            print(f"❌ Error from Ollama: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"❌ Connection Failed: {e}")

if __name__ == "__main__":
    test_linked_model()
