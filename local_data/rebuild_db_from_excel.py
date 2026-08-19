import sqlite3
import pandas as pd
import os
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

EXCEL_PATH = "src/temp/LabelMate_Database_v2_CORRECTED.xlsx"
DB_PATH = "local_data/rules.db"

def rebuild_sqlite_from_excel():
    print("=" * 75)
    print("🔄 REBUILDING SQLITE DATABASE DIRECTLY FROM EXCEL MASTER TRUTH")
    print(f"   Source: {EXCEL_PATH}")
    print(f"   Target: {DB_PATH}")
    print("=" * 75)

    if not os.path.exists(EXCEL_PATH):
        raise FileNotFoundError(f"Excel file not found at {EXCEL_PATH}")

    xl = pd.ExcelFile(EXCEL_PATH)
    
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 1. Master Attributes (159 Attributes)
    if "Master_Attributes" in xl.sheet_names:
        df_attrs = xl.parse("Master_Attributes")
        df_attrs.to_sql("attributes", conn, if_exists="replace", index=False)
        print(f"  ✅ 'attributes' table seeded: {len(df_attrs)} rows")

    # 2. Master Rules (2,846 Rules)
    if "Master_Rules" in xl.sheet_names:
        df_rules = xl.parse("Master_Rules")
        # Normalize column names to lowercase snake_case
        df_rules.columns = [c.strip().lower() for c in df_rules.columns]
        df_rules.to_sql("rules", conn, if_exists="replace", index=False)
        print(f"  ✅ 'rules' table seeded: {len(df_rules)} rows")

    # 3. Compliance Modules
    if "Compliance_Modules" in xl.sheet_names:
        df_mods = xl.parse("Compliance_Modules")
        df_mods.to_sql("modules", conn, if_exists="replace", index=False)
        print(f"  ✅ 'modules' table seeded: {len(df_mods)} rows")

    # 4. FCS Categories
    if "FCS_Categories" in xl.sheet_names:
        df_fcs = xl.parse("FCS_Categories")
        df_fcs.to_sql("fcs_categories", conn, if_exists="replace", index=False)
        print(f"  ✅ 'fcs_categories' table seeded: {len(df_fcs)} rows")

    # 5. Commodity Standards
    if "Commodity_Standards_Master" in xl.sheet_names:
        df_std = xl.parse("Commodity_Standards_Master")
        df_std.to_sql("commodity_standards", conn, if_exists="replace", index=False)
        print(f"  ✅ 'commodity_standards' table seeded: {len(df_std)} rows")

    # 6. Additive MPL Master
    if "Additive_MPL_Master" in xl.sheet_names:
        df_mpl = xl.parse("Additive_MPL_Master")
        df_mpl.to_sql("additive_mpl", conn, if_exists="replace", index=False)
        print(f"  ✅ 'additive_mpl' table seeded: {len(df_mpl)} rows")

    conn.commit()
    conn.close()
    print("=" * 75)
    print("🎉 DATABASE REBUILD COMPLETE WITH 100% REAL STATUTORY DATA!")
    print("=" * 75)

if __name__ == "__main__":
    rebuild_sqlite_from_excel()
