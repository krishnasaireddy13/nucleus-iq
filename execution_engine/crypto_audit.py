"""
Cryptographic Audit Trail Generator
Generates SHA-256 cryptographic hashes chaining input payload + audit results + timestamp
to ensure immutable, tamper-evident audit records.
"""

import hashlib
import json
from typing import Dict, Any

class CryptoAuditTrail:
    @staticmethod
    def generate_sha256_hash(payload_dict: Dict[str, Any], results_dict: Dict[str, Any], timestamp: str) -> str:
        """Computes a deterministic SHA-256 hash chaining audit inputs and outputs."""
        serialized_input = json.dumps(payload_dict, sort_keys=True, default=str)
        serialized_output = json.dumps(results_dict, sort_keys=True, default=str)
        combined_record = f"{timestamp}::{serialized_input}::{serialized_output}"
        return hashlib.sha256(combined_record.encode("utf-8")).hexdigest()
