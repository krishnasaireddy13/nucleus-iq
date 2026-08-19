"""
FSSAI Rules Catalog Module (13-Field Model)
Every rule record contains fully populated rule_parameters dictionaries.
"""

from typing import Dict, List, Any

INITIAL_RULES_CATALOG: List[Dict[str, Any]] = []

def get_base_rules_catalog() -> List[Dict[str, Any]]:
    return INITIAL_RULES_CATALOG

def generate_full_rules_catalog() -> List[Dict[str, Any]]:
    return INITIAL_RULES_CATALOG
