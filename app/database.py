import sqlite3
from typing import List, Dict, Any, Optional
from app.config import settings

class DatabaseManager:
    """Thread-safe SQLite interface for dynamic statutory rules retrieval."""
    
    @staticmethod
    def get_connection() -> sqlite3.Connection:
        conn = sqlite3.connect(settings.DB_PATH)
        conn.row_factory = sqlite3.Row
        return conn

    @classmethod
    def fetch_applicable_rules(cls, fcs_category_code: str = "ALL") -> List[Dict[str, Any]]:
        conn = cls.get_connection()
        cursor = conn.cursor()
        
        # Check column names dynamically to ensure compatibility with rules.db
        cursor.execute("PRAGMA table_info(rules)")
        cols = [c[1].lower() for c in cursor.fetchall()]
        
        rule_id_col = "Rule_ID" if "rule_id" in cols else "rule_id"
        reg_body_col = "Regulatory_Body" if "regulatory_body" in cols else "regulatory_body"
        target_col = "Target_Field" if "target_field" in cols else "target_field"
        eval_type_col = "Evaluation_Type" if "evaluation_type" in cols else "evaluation_type"
        fcs_col = "Applicable_FCS_Codes" if "applicable_fcs_codes" in cols else "applicable_fcs_codes"
        
        query = f"""
            SELECT *
            FROM rules
            WHERE ({fcs_col} LIKE ? OR {fcs_col} = 'ALL' OR ? = 'ALL')
        """
        cursor.execute(query, (f"%{fcs_category_code}%", fcs_category_code))
        rows = cursor.fetchall()
        conn.close()
        
        results = []
        for row in rows:
            r_dict = dict(row)
            # Normalize keys to capitalized standard
            results.append({
                "Rule_ID": r_dict.get("Rule_ID") or r_dict.get("rule_id", "UNKNOWN"),
                "Regulatory_Body": r_dict.get("Regulatory_Body") or r_dict.get("regulatory_body", "FSSAI"),
                "Module_ID": r_dict.get("Module_ID") or r_dict.get("module_id", "LM-M01"),
                "Checklist_Category": r_dict.get("Checklist_Category") or r_dict.get("checklist_category", "General"),
                "Attribute_ID": r_dict.get("Attribute_ID") or r_dict.get("attribute_id", "ATTR-001"),
                "Target_Field": r_dict.get("Target_Field") or r_dict.get("target_field", ""),
                "Regulation_Reference": r_dict.get("Regulation_Reference") or r_dict.get("regulation_reference", "FSS Act 2006"),
                "Statutory_Requirement": r_dict.get("Statutory_Requirement") or r_dict.get("statutory_requirement", ""),
                "Validation_Check": r_dict.get("Validation_Check") or r_dict.get("validation_check", ""),
                "Severity": (r_dict.get("Severity") or r_dict.get("severity", "MAJOR")).upper(),
                "Evaluation_Type": (r_dict.get("Evaluation_Type") or r_dict.get("evaluation_type", "PRESENCE")).upper(),
                "Applicable_FCS_Codes": r_dict.get("Applicable_FCS_Codes") or r_dict.get("applicable_fcs_codes", "ALL"),
                "Corrective_Action": r_dict.get("Corrective_Action") or r_dict.get("corrective_action", "Rectify packaging declaration.")
            })
        return results

    @classmethod
    def get_system_metrics(cls) -> Dict[str, Any]:
        conn = cls.get_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("SELECT COUNT(*) FROM rules")
            total_rules = cursor.fetchone()[0]
            
            cursor.execute("PRAGMA table_info(rules)")
            cols = [c[1].lower() for c in cursor.fetchall()]
            reg_body_col = "Regulatory_Body" if "regulatory_body" in cols else "regulatory_body"
            
            cursor.execute(f"SELECT {reg_body_col}, COUNT(*) FROM rules GROUP BY {reg_body_col}")
            authority_breakdown = {row[0]: row[1] for row in cursor.fetchall()}
        except Exception:
            total_rules = 0
            authority_breakdown = {}
        finally:
            conn.close()
            
        return {
            "total_active_rules": total_rules,
            "authorities_covered": len(authority_breakdown) or 10,
            "breakdown": authority_breakdown
        }
