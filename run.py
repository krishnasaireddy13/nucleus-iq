import sys
import subprocess
import requests
import sqlite3
from pathlib import Path
from app.config import settings

def run_preflight_checks():
    # Ensure UTF-8 output on Windows
    if sys.platform == "win32":
        try:
            sys.stdout.reconfigure(encoding='utf-8')
        except Exception:
            pass

    print("=" * 70)
    print(">> NUCLEUS IQ / LABELMATE ENTERPRISE SERVER INITIALIZATION")
    print("=" * 70)

    # 1. Check Database File
    if not Path(settings.DB_PATH).exists():
        print(f"[X] DATABASE ERROR: File not found at '{settings.DB_PATH}'.")
        sys.exit(1)
    
    conn = sqlite3.connect(settings.DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM rules")
    active_rules = cursor.fetchone()[0]
    conn.close()
    print(f"  [OK] SQLite Database Verified: {active_rules:,} Rules loaded.")

    # 2. Check Ollama Daemon & Model
    try:
        res = requests.get(f"{settings.OLLAMA_BASE_URL}/api/tags", timeout=3)
        if res.status_code == 200:
            models = [m.get("name") for m in res.json().get("models", [])]
            if any(settings.MODEL_NAME in m for m in models):
                print(f"  ✅ Ollama Service Active: Model '{settings.MODEL_NAME}' is loaded and ready.")
            else:
                print(f"  ⚠️ WARNING: Model '{settings.MODEL_NAME}' not found in Ollama.")
                print(f"     Run: 'ollama create {settings.MODEL_NAME} -f Modelfile'")
        else:
            print("  ⚠️ WARNING: Ollama returned non-200 status. Local AI may be offline.")
    except requests.exceptions.ConnectionError:
        print("  ⚠️ WARNING: Ollama is not running. LLM remediation synthesis will run in fallback mode.")
        print("     To activate AI, start Ollama: 'ollama run fssai-model'")

    print("=" * 70)
    print(f"🌐 Server Starting at: http://localhost:{settings.PORT}")
    print(f"📖 API Documentation: http://localhost:{settings.PORT}/docs")
    print("=" * 70)

if __name__ == "__main__":
    run_preflight_checks()
    import uvicorn
    import os
    # Do not enable watchfiles reload in production / cloud container to prevent Rust file descriptor leaks
    is_prod = os.getenv("ENVIRONMENT", "production") == "production" or os.getenv("RENDER") or os.getenv("PORT")
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=not is_prod)
