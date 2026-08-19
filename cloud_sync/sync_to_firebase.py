"""
Cloud Sync Utility: Syncs local SQLite rules to Firebase Firestore
Bundles all 2,846 rules into a single document under '/system_config/master_rules_bundle'
to avoid per-rule Firestore read costs and keep everything in the free Spark tier.
"""

import os
import sqlite3
import json
import gzip
import base64
from typing import Dict, Any

def sync_to_firestore(service_account_path: str = "serviceAccountKey.json"):
    print("=" * 70)
    print("FIREBASE CLOUD SYNC UTILITY (SINGLE-BUNDLE ZERO-COST ARCHITECTURE)")
    print("=" * 70)

    if not os.path.exists(service_account_path):
        print(f"NOTE: '{service_account_path}' not found. Simulating cloud bundle preparation locally...")
    
    # 1. Read SQLite rules
    conn = sqlite3.connect("local_data/rules.db")
    cursor = conn.cursor()
    cursor.execute("SELECT rule_id, regulatory_body, module_id, attribute_id, target_field, regulation_reference, statutory_requirement, validation_check, severity, evaluation_type, applicable_fcs_codes FROM rules")
    cols = ["rule_id", "regulatory_body", "module_id", "attribute_id", "target_field", "regulation_reference", "statutory_requirement", "validation_check", "severity", "evaluation_type", "applicable_fcs_codes"]
    rules_list = [dict(zip(cols, row)) for row in cursor.fetchall()]
    conn.close()

    print(f" * Loaded {len(rules_list):,} rules from local SQLite database.")

    # 2. Compress bundle
    raw_json = json.dumps(rules_list).encode("utf-8")
    compressed = gzip.compress(raw_json)
    b64_str = base64.b64encode(compressed).decode("utf-8")

    bundle_payload = {
        "version": "2.0.0",
        "total_rules": len(rules_list),
        "compressed": True,
        "format": "gzip+base64",
        "raw_size_bytes": len(raw_json),
        "compressed_size_bytes": len(compressed),
        "data": b64_str
    }

    print(f" * Uncompressed Bundle Size: {len(raw_json)/1024:.1f} KB")
    print(f" * Compressed Firestore Bundle Size: {len(compressed)/1024:.1f} KB")
    print(f" * Compression Ratio: {((1 - len(compressed)/len(raw_json))*100):.1f}% reduction")

    # If Firebase Admin SDK is available and configured
    if os.path.exists(service_account_path):
        try:
            import firebase_admin
            from firebase_admin import credentials, firestore
            if not firebase_admin._apps:
                cred = credentials.Certificate(service_account_path)
                firebase_admin.initialize_app(cred)
            db = firestore.client()
            db.collection("system_config").document("master_rules_bundle").set(bundle_payload)
            print(" * SUCCESS: Uploaded master rules bundle to Firestore '/system_config/master_rules_bundle' (1 Document Write).")
        except Exception as e:
            print(f" * Firebase upload error: {e}")
    else:
        # Save pre-bundled JSON locally for offline inspection
        with open("local_data/firestore_rules_bundle.json", "w", encoding="utf-8") as f:
            json.dump(bundle_payload, f, indent=2)
        print(" * Pre-bundled payload saved locally to 'local_data/firestore_rules_bundle.json'.")

    print("=" * 70)

if __name__ == "__main__":
    sync_to_firestore()
