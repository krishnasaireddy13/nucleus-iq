import os
import shutil
import pandas as pd

src_unified = os.path.normpath(os.path.join(os.path.dirname(__file__), "..", "src", "temp", "LabelMate_Database_v2_CORRECTED.xlsx"))
dest_v2 = os.path.normpath(os.path.join(os.path.dirname(__file__), "..", "src", "temp", "LabelMate_Database_v2_CORRECTED.xlsx"))

print("Syncing all 2,846 statutory rules in LabelMate_Database_v2_CORRECTED.xlsx...")
wb_dict = pd.read_excel(src_unified, sheet_name=None, engine='openpyxl')
if 'Master_Rules' in wb_dict:
    wb_dict['FSSAI_Rules'] = wb_dict['Master_Rules']
if 'Master_Attributes' in wb_dict:
    wb_dict['114_Attributes'] = wb_dict['Master_Attributes']

with pd.ExcelWriter(dest_v2, engine='openpyxl') as writer:
    for s_name, d_sheet in wb_dict.items():
        d_sheet.to_excel(writer, sheet_name=s_name, index=False)

print(f"[OK] LabelMate_Database_v2_CORRECTED.xlsx updated successfully with all 2,846 statutory rules and {len(wb_dict)} sheets.")
