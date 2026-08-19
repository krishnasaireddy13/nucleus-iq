const fs = require('fs');
const XLSX = require('xlsx');

const excelPath = 'src/temp/LabelMate_Database_v2_CORRECTED.xlsx';
const wb = XLSX.readFile(excelPath);

// 1. CHANGE_LOG - read first
const clSheet = wb.Sheets['CHANGE_LOG - read first'];
const changeLogsRaw = XLSX.utils.sheet_to_json(clSheet);
const changeLogs = changeLogsRaw.map(r => ({
  item: String(r['Item'] || '').trim(),
  detail: String(r['Detail'] || '').trim()
}));

// 2. FSSAI_Rules (1,981 rows)
const rulesSheet = wb.Sheets['FSSAI_Rules'];
const rulesRaw = XLSX.utils.sheet_to_json(rulesSheet);
const rules = rulesRaw.map((r, idx) => {
  const ruleId = String(r['Rule_ID'] || `RULE-${idx + 1}`).trim();
  const moduleId = String(r['Module_ID'] || 'LM-M01').trim();
  const checklist = String(r['Checklist_Category'] || 'General Compliance').trim();
  const attributeId = String(r['Attribute_ID'] || 'ATTR-001').trim();
  const targetField = String(r['Target_Field'] || 'product_metadata.product_name').trim();
  const regRef = String(r['Regulation_Reference'] || '').trim();
  const statutoryReq = String(r['Statutory_Requirement'] || '').trim();
  const why = String(r['Rationale_Why'] || '').trim();
  const validationCheck = String(r['Validation_Check'] || '').trim();

  let severity = String(r['Severity'] || 'CRITICAL').toUpperCase().trim();
  if (!['CRITICAL', 'MAJOR', 'MINOR'].includes(severity)) severity = 'CRITICAL';

  let evalType = String(r['Evaluation_Type'] || 'PRESENCE').toUpperCase().trim();
  const validEvalTypes = [
    'PRESENCE', 'RANGE', 'REGEX', 'ARRAY_DESCENDING', 'QUID_CHECK',
    'ALLERGEN_CHECK', 'INS_LOOKUP', 'NUTRITION_CALCULATION',
    'RESTRICTED_WORDS', 'FSSAI_LICENSE_CHECK', 'FONT_SIZE_CHECK',
    'SYMBOL_CHECK', 'RECIPE_RECONCILIATION'
  ];
  if (!validEvalTypes.includes(evalType)) evalType = 'PRESENCE';

  const appFcsRaw = String(r['Applicable_FCS_Codes'] || 'ALL').trim();
  const applicable_fcs_codes = appFcsRaw ? appFcsRaw.split(/[;,]/).map(s => s.trim()).filter(Boolean) : ['ALL'];

  const exFcsRaw = String(r['Excluded_FCS_Codes'] || '').trim();
  const excluded_fcs_codes = exFcsRaw ? exFcsRaw.split(/[;,]/).map(s => s.trim()).filter(Boolean) : [];

  const status = String(r['Status'] || 'ACTIVE').toUpperCase().trim();
  const is_active = status !== 'INACTIVE' && status !== 'FALSE' && status !== '0';

  return {
    provisional_rule_id: ruleId,
    original_rule_id: ruleId,
    rule_id: ruleId,
    module_id: moduleId,
    module_code: moduleId,
    checklist: checklist,
    category: checklist,
    attribute_id: attributeId,
    target_field: targetField,
    regulation_reference: regRef,
    regulation_clause: regRef,
    what_should_be_there: statutoryReq,
    why: why,
    validation_check: validationCheck,
    check_instruction: validationCheck,
    non_compliance_consequence: 'Statutory non-compliance penalty under FSSAI Regulations.',
    corrective_action: 'Update label artwork and product formulation data to meet statutory requirements.',
    severity: severity,
    applicable_fcs_codes: applicable_fcs_codes.length > 0 ? applicable_fcs_codes : ['ALL'],
    excluded_fcs_codes: excluded_fcs_codes,
    evaluation_type: evalType,
    rule_parameters: {},
    is_active: is_active
  };
});

// 3. 114_Attributes (114 rows)
const attrSheet = wb.Sheets['114_Attributes'];
const attrsRaw = XLSX.utils.sheet_to_json(attrSheet);
const attributes = attrsRaw.map(r => ({
  id: String(r['Attribute_ID'] || '').trim(),
  name: String(r['Attribute_Name'] || '').trim(),
  categoryGroup: String(r['Category_Group'] || '').trim(),
  moduleCode: String(r['Module_Code'] || '').trim(),
  datatype: String(r['Datatype'] || 'string').toLowerCase().trim(),
  jsonPath: String(r['JSON_Path'] || '').trim(),
  fssaiRef: String(r['FSSAI_Reference'] || '').trim(),
  description: String(r['Description'] || '').trim()
}));

// 4. FCS_Categories (55 rows)
const fcsSheet = wb.Sheets['FCS_Categories'];
const fcsRaw = XLSX.utils.sheet_to_json(fcsSheet);
const categories = fcsRaw.map(r => {
  const parent = String(r['Parent_Category_Code'] || '').trim();
  const infantFlag = String(r['Infant_Excluded_Flag'] || '').toUpperCase().trim();
  return {
    code: String(r['FCS_Code'] || '').trim(),
    name: String(r['Category_Name'] || '').trim(),
    level: Number(r['Hierarchy_Level']) || 1,
    parentCode: parent && parent !== 'ROOT' && parent !== 'None' ? parent : undefined,
    statutoryReference: String(r['Statutory_Reference'] || '').trim(),
    isInfantExcluded: infantFlag === 'YES' || infantFlag === 'TRUE' || infantFlag === '1',
    description: String(r['Description'] || '').trim()
  };
});

// 5. Compliance_Modules (30 rows)
const modSheet = wb.Sheets['Compliance_Modules'];
const modRaw = XLSX.utils.sheet_to_json(modSheet);
const modules = {};
modRaw.forEach(r => {
  const code = String(r['Module_Code'] || '').trim().toUpperCase();
  if (code) {
    modules[code] = {
      code: code,
      name: String(r['Module_Name'] || '').trim(),
      category: String(r['Category'] || '').trim()
    };
  }
});

const masterDatabase = {
  changeLogs,
  rules,
  attributes,
  categories,
  modules
};

fs.writeFileSync('src/data/masterDatabase.json', JSON.stringify(masterDatabase, null, 2));
console.log('Successfully generated src/data/masterDatabase.json');
console.log(' - Change Logs:', changeLogs.length);
console.log(' - Rules:', rules.length);
console.log(' - Attributes:', attributes.length);
console.log(' - Categories:', categories.length);
console.log(' - Modules:', Object.keys(modules).length);
