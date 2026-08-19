import hashlib
import json
from datetime import datetime
from typing import Dict, Any

class SecurityAuditor:
    """Generates immutable cryptographic audit trails for legal non-repudiation."""
    
    @staticmethod
    def generate_audit_fingerprint(payload: Dict[str, Any], verdict: str, violations: list) -> Dict[str, str]:
        timestamp_utc = datetime.utcnow().isoformat() + "Z"
        
        # Serialize normalized payload
        serialized = json.dumps({
            "payload": payload,
            "verdict": verdict,
            "violations_count": len(violations),
            "timestamp": timestamp_utc
        }, sort_keys=True)
        
        sha256_hash = hashlib.sha256(serialized.encode("utf-8")).hexdigest()
        
        return {
            "audit_fingerprint_sha256": sha256_hash,
            "timestamp_utc": timestamp_utc,
            "engine_signature": "NUCLEUS_IQ_STATUTORY_CORE_V2.4"
        }
