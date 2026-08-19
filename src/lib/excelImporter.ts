import * as XLSX from 'xlsx';
import { FSSAIRuleRecord, RuleSeverity, EvaluationType } from '../types/fssaiRule';
import { AttributeTaxonomyItem } from '../types/fssaiTaxonomy';
import { FCSCategoryItem } from '../data/fcsCategoriesData';

/**
 * Helper to match cell values against multiple alias column headers case-insensitively.
 */
function getRowValue(row: Record<string, any>, aliases: string[]): string {
  if (!row) return '';
  
  for (const alias of aliases) {
    if (row[alias] !== undefined && row[alias] !== null) {
      return String(row[alias]).trim();
    }
  }

  const rowKeys = Object.keys(row);
  for (const alias of aliases) {
    const normAlias = alias.toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const key of rowKeys) {
      const normKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normKey === normAlias) {
        return String(row[key]).trim();
      }
    }
  }

  return '';
}

/**
 * Normalizes text for content comparison by removing non-alphanumeric characters.
 */
function normalizeText(text: string): string {
  return (text || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Infers target_field dot-notation JSON path if missing in user's Excel.
 */
function inferTargetField(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('fssai') || t.includes('license') || t.includes('licence') || t.includes('14-digit')) {
    return 'fssai_and_logos.fssai_license_number';
  }
  if (t.includes('allergen') || t.includes('gluten') || t.includes('milk') || t.includes('soy')) {
    return 'allergens';
  }
  if (t.includes('ingredient') || t.includes('composition') || t.includes('formulation')) {
    return 'ingredients_panel.ingredient_list';
  }
  if (t.includes('sugar') || t.includes('added sugar') || t.includes('energy') || t.includes('fat') || t.includes('protein') || t.includes('nutrition')) {
    return 'nutritional_information.per_100g_or_100ml';
  }
  if (t.includes('font') || t.includes('height') || t.includes('size')) {
    return 'formatting.general_font_height_mm';
  }
  if (t.includes('veg') || t.includes('symbol') || t.includes('green dot')) {
    return 'symbols.veg_non_veg';
  }
  if (t.includes('net quantity') || t.includes('net qty')) {
    return 'traceability_and_legal.net_quantity';
  }
  if (t.includes('batch') || t.includes('mrp') || t.includes('mfg date') || t.includes('expiry')) {
    return 'traceability_and_legal';
  }
  return 'product_metadata.product_name';
}

/**
 * Infers evaluation_type if missing in user's Excel.
 */
function inferEvaluationType(text: string): EvaluationType {
  const t = text.toLowerCase();
  if (t.includes('descending') || t.includes('weight order')) return 'ARRAY_DESCENDING';
  if (t.includes('banned') || t.includes('restricted') || t.includes('health drink') || t.includes('natural') || t.includes('pure')) return 'RESTRICTED_WORDS';
  if (t.includes('allergen') || t.includes('bold')) return 'ALLERGEN_CHECK';
  if (t.includes('ins') || t.includes('additive') || t.includes('functional class')) return 'INS_LOOKUP';
  if (t.includes('quid') || t.includes('percentage')) return 'QUID_CHECK';
  if (t.includes('license') || t.includes('licence') || t.includes('14-digit')) return 'FSSAI_LICENSE_CHECK';
  if (t.includes('font') || t.includes('mm') || t.includes('pdp size')) return 'FONT_SIZE_CHECK';
  if (t.includes('symbol') || t.includes('veg') || t.includes('shape')) return 'SYMBOL_CHECK';
  if (t.includes('recipe') || t.includes('reconciliation') || t.includes('formulation')) return 'RECIPE_RECONCILIATION';
  if (t.includes('range') || t.includes('tolerance') || t.includes('less than') || t.includes('greater than')) return 'RANGE';
  return 'PRESENCE';
}

/**
 * Parses rows into FSSAIRuleRecord array.
 */
export function parseRulesFromRows(rows: Record<string, any>[]): FSSAIRuleRecord[] {
  const rules: FSSAIRuleRecord[] = [];

  rows.forEach((row, idx) => {
    const parsedId = getRowValue(row, ['Rule_ID', 'Rule ID', 'rule_id', 'Rule Code', 'ruleCode', 'Original_ID', 'Original Rule ID', 'ID', 'Provisional Rule ID']) || `RULE-${(idx + 1).toString().padStart(4, '0')}`;
    const provisional_rule_id = parsedId;
    const original_rule_id = parsedId;
    const module_id = getRowValue(row, ['Module_ID', 'Module ID', 'module_id', 'Module', 'module_code', 'Checklist ID']) || 'LM-M01';
    const checklist = getRowValue(row, ['Checklist_Category', 'Checklist', 'checklist', 'Checklist Name', 'Module Name']) || 'Standard Compliance Checklist';
    const attribute_id = getRowValue(row, ['Attribute_ID', 'Attribute ID', 'attribute_id', 'ATTR ID']) || 'ATTR-001';
    const regulation_reference = getRowValue(row, ['Regulation_Reference', 'Regulation Reference', 'regulation_reference', 'Regulation Clause', 'regulation_clause', 'Clause', 'Reference']) || 'FSS Regulations Standard';
    const what_should_be_there = getRowValue(row, ['Statutory_Requirement', 'What Should Be There', 'what_should_be_there', 'Statutory Requirement', 'Requirement', 'Description']) || 'Mandatory compliance requirement.';
    const why = getRowValue(row, ['Rationale_Why', 'Why', 'why', 'Why Should It Be There', 'why_should_it_be_there', 'Rationale']) || 'Ensures food safety and consumer protection.';
    const validation_check = getRowValue(row, ['Validation_Check', 'Validation Check', 'validation_check', 'What Should LabelMate Check', 'check_instruction', 'Validation']) || 'Inspect label payload against statutory specification.';
    const non_compliance_consequence = getRowValue(row, ['Non Compliance Consequence', 'non_compliance_consequence', 'Failure Impact', 'failure_impact', 'Consequence']) || 'Non-compliance flag under FSSAI rules.';
    const corrective_action = getRowValue(row, ['Corrective Action', 'corrective_action', 'Remediation', 'Fix', 'Action']) || 'Update food label payload to satisfy statutory requirement.';
    
    let severityRaw = getRowValue(row, ['Severity', 'severity', 'Risk Level']).toUpperCase();
    let severity: RuleSeverity = 'MAJOR';
    if (severityRaw.includes('CRITICAL')) severity = 'CRITICAL';
    else if (severityRaw.includes('MINOR')) severity = 'MINOR';

    // Parse Applicable FCS Codes array
    let applicable_fcs_codes: string[] = ['ALL'];
    const appRaw = getRowValue(row, ['Applicable_FCS_Codes', 'Applicable FCS Codes', 'applicable_fcs_codes', 'FCS Codes', 'Applicable FCS']);
    if (appRaw) {
      const splitCodes = appRaw.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
      if (splitCodes.length > 0) applicable_fcs_codes = splitCodes;
    }

    // Parse Excluded FCS Codes array
    let excluded_fcs_codes: string[] = [];
    const exRaw = getRowValue(row, ['Excluded_FCS_Codes', 'Excluded FCS Codes', 'excluded_fcs_codes', 'Excluded FCS']);
    if (exRaw) {
      const splitEx = exRaw.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
      if (splitEx.length > 0) excluded_fcs_codes = splitEx;
    }

    const textCorpus = [provisional_rule_id, original_rule_id, what_should_be_there, validation_check, regulation_reference].join(' ');

    let target_field = getRowValue(row, ['Target_Field', 'Target Field', 'target_field', 'Field Path', 'field_path', 'Field']);
    if (!target_field) {
      target_field = inferTargetField(textCorpus);
    }

    let evalTypeRaw = getRowValue(row, ['Evaluation_Type', 'Evaluation Type', 'evaluation_type', 'Rule Type']);
    let evaluation_type: EvaluationType = 'PRESENCE';
    if (evalTypeRaw) {
      const upper = evalTypeRaw.toUpperCase();
      if (['PRESENCE', 'RANGE', 'REGEX', 'ARRAY_DESCENDING', 'RESTRICTED_WORDS', 'QUID_CHECK', 'ALLERGEN_CHECK', 'INS_LOOKUP', 'NUTRITION_CALCULATION', 'FSSAI_LICENSE_CHECK', 'FONT_SIZE_CHECK', 'SYMBOL_CHECK', 'RECIPE_RECONCILIATION'].includes(upper)) {
        evaluation_type = upper as EvaluationType;
      } else {
        evaluation_type = inferEvaluationType(evalTypeRaw);
      }
    } else {
      evaluation_type = inferEvaluationType(textCorpus);
    }

    let rule_parameters: Record<string, any> = {};
    const paramRaw = getRowValue(row, ['Rule Parameters', 'rule_parameters', 'Rule Config', 'Parameters']);
    if (paramRaw) {
      try {
        rule_parameters = JSON.parse(paramRaw);
      } catch {
        rule_parameters = { raw_config: paramRaw };
      }
    }

    let is_active = true;
    const activeRaw = getRowValue(row, ['Status', 'Is Active', 'is_active', 'Active']).toLowerCase();
    if (activeRaw === 'false' || activeRaw === '0' || activeRaw === 'no' || activeRaw === 'inactive' || activeRaw === 'off') {
      is_active = false;
    }

    const module_corrected = getRowValue(row, ['Module_Corrected', 'Module Corrected', 'module_corrected']) || undefined;
    const content_status = getRowValue(row, ['Content_Status', 'Content Status', 'content_status']) || undefined;
    const source_note = getRowValue(row, ['Source_Note', 'Source Note', 'source_note']) || undefined;

    let regulatory_body = getRowValue(row, ['Regulatory_Body', 'Regulatory Body', 'regulatory_body', 'Authority', 'Governing Body']);
    if (!regulatory_body) {
      const idUpper = (original_rule_id || provisional_rule_id).toUpperCase();
      const modUpper = module_id.toUpperCase();
      if (idUpper.startsWith('AGM') || modUpper.startsWith('AGM')) regulatory_body = 'AGMARK';
      else if (idUpper.startsWith('BIS') || modUpper.startsWith('BIS')) regulatory_body = 'BIS';
      else if (idUpper.startsWith('LM-') || idUpper.startsWith('LMPC') || modUpper.startsWith('LMPC')) regulatory_body = 'Legal Metrology';
      else if (idUpper.startsWith('EIC') || modUpper.startsWith('EIC')) regulatory_body = 'EIC';
      else if (idUpper.startsWith('APD') || modUpper.startsWith('APD')) regulatory_body = 'APEDA';
      else if (idUpper.startsWith('MPD') || modUpper.startsWith('MPD')) regulatory_body = 'MPEDA';
      else if (idUpper.startsWith('SPC') || modUpper.startsWith('SPC')) regulatory_body = 'Spices Board';
      else if (idUpper.startsWith('TEA') || modUpper.startsWith('TEA')) regulatory_body = 'Tea Board';
      else if (idUpper.startsWith('COF') || modUpper.startsWith('COF')) regulatory_body = 'Coffee Board';
      else if (idUpper.startsWith('COCO') || modUpper.startsWith('COCO')) regulatory_body = 'Coconut Development Board';
      else if (idUpper.startsWith('QRN-001') || idUpper.startsWith('QRN-002') || modUpper.startsWith('QRN-M01')) regulatory_body = 'AQCS';
      else if (idUpper.startsWith('QRN') || modUpper.startsWith('QRN')) regulatory_body = 'DPPQS';
      else if (idUpper.startsWith('AYU') || modUpper.startsWith('AYU')) regulatory_body = 'Ministry of AYUSH';
      else regulatory_body = 'FSSAI';
    }

    rules.push({
      provisional_rule_id,
      original_rule_id,
      regulatory_body,
      module_id,
      checklist,
      attribute_id,
      regulation_reference,
      what_should_be_there,
      why,
      validation_check,
      non_compliance_consequence,
      corrective_action,
      severity,
      applicable_fcs_codes,
      excluded_fcs_codes,
      target_field,
      evaluation_type,
      rule_parameters,
      is_active,
      module_corrected,
      content_status,
      source_note,
      // Compatibility aliases
      rule_id: original_rule_id,
      category: checklist,
      regulation_clause: regulation_reference,
      check_instruction: validation_check,
      failure_impact: non_compliance_consequence,
    });
  });

  return rules;
}

/**
 * Parses rows into AttributeTaxonomyItem array.
 */
export function parseAttributesFromRows(rows: Record<string, any>[]): AttributeTaxonomyItem[] {
  const attributes: AttributeTaxonomyItem[] = [];

  rows.forEach((row, idx) => {
    const id = getRowValue(row, ['Attribute_ID', 'Attribute ID', 'id', 'ID']) || `ATTR-${(idx + 1).toString().padStart(3, '0')}`;
    const name = getRowValue(row, ['Attribute_Name', 'Attribute Name', 'name', 'Name']) || `Attribute ${id}`;
    const categoryGroup = getRowValue(row, ['Category_Group', 'Category Group', 'categoryGroup', 'Group']) || 'Product Metadata';
    const moduleCode = getRowValue(row, ['Module_Code', 'Module Code', 'moduleCode', 'Module']) || 'LM-M01';
    const datatype = (getRowValue(row, ['Datatype', 'Data Type', 'datatype', 'Type']).toLowerCase() || 'string') as any;
    const jsonPath = getRowValue(row, ['JSON_Path', 'JSON Path', 'jsonPath', 'Path']) || `product_metadata.${id.toLowerCase()}`;
    const fssaiRef = getRowValue(row, ['FSSAI_Reference', 'FSSAI Reference', 'fssaiRef', 'Reference', 'Clause']) || 'FSS (Labelling & Display) Regs 2020';
    const description = getRowValue(row, ['Description', 'description', 'Purpose']) || `FSSAI regulatory attribute for ${name}`;

    attributes.push({
      id,
      name,
      categoryGroup,
      moduleCode,
      datatype,
      jsonPath,
      fssaiRef,
      description,
    });
  });

  return attributes;
}

/**
 * Parses rows into FCSCategoryItem array.
 */
export function parseCategoriesFromRows(rows: Record<string, any>[]): FCSCategoryItem[] {
  const categories: FCSCategoryItem[] = [];

  rows.forEach((row, idx) => {
    const code = getRowValue(row, ['FCS_Code', 'FCS Code', 'code', 'Code']) || `${(idx + 1).toString().padStart(2, '0')}.0`;
    const name = getRowValue(row, ['Category_Name', 'Category Name', 'name', 'Name']) || `Category ${code}`;
    const level = Number(getRowValue(row, ['Hierarchy_Level', 'Hierarchy Level', 'level', 'Level'])) || 1;
    const parentCodeRaw = getRowValue(row, ['Parent_Category_Code', 'Parent Category Code', 'parentCode', 'Parent']);
    const parentCode = parentCodeRaw && parentCodeRaw !== 'ROOT' && parentCodeRaw !== 'None' ? parentCodeRaw : undefined;
    const statutoryReference = getRowValue(row, ['Statutory_Reference', 'Statutory Reference', 'statutoryReference', 'Reference']) || 'FSS (Food Products Standards) 2011';
    const infantRaw = getRowValue(row, ['Infant_Excluded_Flag', 'Infant Excluded Flag', 'isInfantExcluded', 'Infant Excluded']).toUpperCase();
    const isInfantExcluded = infantRaw === 'YES' || infantRaw === 'TRUE' || infantRaw === '1';
    const description = getRowValue(row, ['Description', 'description', 'Scope']) || `Encompasses standard food formulations under FCS ${code}`;

    categories.push({
      code,
      name,
      level,
      parentCode,
      statutoryReference,
      isInfantExcluded,
      description,
    });
  });

  return categories;
}

/**
 * Parses rows into Compliance Modules map.
 */
export function parseModulesFromRows(rows: Record<string, any>[]): Record<string, { code: string; name: string; category: string }> {
  const modules: Record<string, { code: string; name: string; category: string }> = {};

  rows.forEach((row, idx) => {
    const code = getRowValue(row, ['Module_Code', 'Module Code', 'code', 'Code']) || `LM-M${(idx + 1).toString().padStart(2, '0')}`;
    const name = getRowValue(row, ['Module_Name', 'Module Name', 'name', 'Name']) || `Compliance Module ${code}`;
    const category = getRowValue(row, ['Category', 'category', 'Group']) || 'Product Identity';

    modules[code.toUpperCase()] = {
      code: code.toUpperCase(),
      name,
      category,
    };
  });

  return modules;
}

export interface MultiSheetImportResult {
  rules: FSSAIRuleRecord[];
  attributes: AttributeTaxonomyItem[];
  categories: FCSCategoryItem[];
  modules: Record<string, { code: string; name: string; category: string }>;
  commodityStandards?: any[];
  additiveMPL?: any[];
  contaminantsMicro?: any[];
  changeLogs?: { item: string; detail: string }[];
  sheetNames: string[];
  totalImported: {
    rulesCount: number;
    attributesCount: number;
    categoriesCount: number;
    modulesCount: number;
    commodityStandardsCount?: number;
    additiveMPLCount?: number;
    contaminantsMicroCount?: number;
    changeLogsCount?: number;
  };
}

/**
 * Parses Change Log sheet rows (e.g. Item & Detail columns)
 */
export function parseChangeLogFromRows(rows: Record<string, any>[]): { item: string; detail: string }[] {
  const logs: { item: string; detail: string }[] = [];
  rows.forEach((row) => {
    const item = getRowValue(row, ['Item', 'item', 'Change', 'Title', 'Subject', 'Key']);
    const detail = getRowValue(row, ['Detail', 'detail', 'Description', 'Details', 'Value', 'Note']);
    if (item || detail) {
      logs.push({ item: item || 'Workbook Update', detail: detail || '' });
    }
  });
  return logs;
}

/**
 * Parses CSV text into array of object rows
 */
export function parseCsvText(csvText: string): Record<string, any>[] {
  const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  // Robust CSV line parser handling quoted values with commas
  const parseLine = (line: string): string[] => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    return values;
  };

  const headers = parseLine(lines[0]);
  const rows: Record<string, any>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    const row: Record<string, any> = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] !== undefined ? values[idx] : '';
    });
    rows.push(row);
  }

  return rows;
}

/**
 * Universal Importer that seamlessly parses JSON (.json), CSV (.csv), or Excel (.xlsx) files.
 */
export function parseUniversalImportFile(fileData: ArrayBuffer | string, fileName: string): MultiSheetImportResult {
  const lowerName = fileName.toLowerCase();

  // 1. JSON Direct Import
  if (lowerName.endsWith('.json')) {
    const text = typeof fileData === 'string' ? fileData : new TextDecoder('utf-8').decode(fileData);
    const parsed = JSON.parse(text);

    // Case A: Unified Rule Package or Object with keys
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const rules = parsed.rules ? (Array.isArray(parsed.rules) ? parsed.rules : parseRulesFromRows(parsed.rules)) : [];
      const attributes = parsed.master_attributes || parsed.attributes || [];
      const categories = parsed.fcs_categories || parsed.categories || [];
      const modules = parsed.compliance_modules || parsed.modules || {};

      return {
        rules,
        attributes,
        categories,
        modules,
        sheetNames: ['JSON_Master_Package'],
        totalImported: {
          rulesCount: rules.length,
          attributesCount: Array.isArray(attributes) ? attributes.length : 0,
          categoriesCount: Array.isArray(categories) ? categories.length : 0,
          modulesCount: typeof modules === 'object' ? Object.keys(modules).length : 0,
        },
      };
    }

    // Case B: Array of Rule Objects or Attribute/Category Objects
    if (Array.isArray(parsed)) {
      if (parsed.length > 0 && ('jsonPath' in parsed[0] || 'datatype' in parsed[0])) {
        return {
          rules: [],
          attributes: parsed,
          categories: [],
          modules: {},
          sheetNames: ['JSON_Attributes'],
          totalImported: { rulesCount: 0, attributesCount: parsed.length, categoriesCount: 0, modulesCount: 0 },
        };
      }
      const rules = parseRulesFromRows(parsed);
      return {
        rules,
        attributes: [],
        categories: [],
        modules: {},
        sheetNames: ['JSON_Rules'],
        totalImported: { rulesCount: rules.length, attributesCount: 0, categoriesCount: 0, modulesCount: 0 },
      };
    }
  }

  // 2. CSV Import
  if (lowerName.endsWith('.csv')) {
    const text = typeof fileData === 'string' ? fileData : new TextDecoder('utf-8').decode(fileData);
    const rows = parseCsvText(text);

    if (lowerName.includes('attr')) {
      const attributes = parseAttributesFromRows(rows);
      return {
        rules: [],
        attributes,
        categories: [],
        modules: {},
        sheetNames: ['CSV_Attributes'],
        totalImported: { rulesCount: 0, attributesCount: attributes.length, categoriesCount: 0, modulesCount: 0 },
      };
    }

    if (lowerName.includes('fcs') || lowerName.includes('cat')) {
      const categories = parseCategoriesFromRows(rows);
      return {
        rules: [],
        attributes: [],
        categories,
        modules: {},
        sheetNames: ['CSV_Categories'],
        totalImported: { rulesCount: 0, attributesCount: 0, categoriesCount: categories.length, modulesCount: 0 },
      };
    }

    if (lowerName.includes('mod') || lowerName.includes('compliance')) {
      const modules = parseModulesFromRows(rows);
      return {
        rules: [],
        attributes: [],
        categories: [],
        modules,
        sheetNames: ['CSV_Modules'],
        totalImported: { rulesCount: 0, attributesCount: 0, categoriesCount: 0, modulesCount: Object.keys(modules).length },
      };
    }

    const rules = parseRulesFromRows(rows);
    return {
      rules,
      attributes: [],
      categories: [],
      modules: {},
      sheetNames: ['CSV_Rules'],
      totalImported: { rulesCount: rules.length, attributesCount: 0, categoriesCount: 0, modulesCount: 0 },
    };
  }

  // 3. Fallback / Multi-Sheet parser
  const buffer = typeof fileData === 'string' ? new TextEncoder().encode(fileData).buffer : fileData;
  return parseMultiSheetWorkbook(buffer);
}

/**
 * Comprehensive Multi-Sheet Excel Parser.
 * Automatically inspects all sheets in the workbook (FSSAI_Rules, 114_Attributes, FCS_Categories, Compliance_Modules)
 * and parses each dataset according to matching columns.
 */
export function parseMultiSheetWorkbook(fileData: ArrayBuffer): MultiSheetImportResult {
  const workbook = XLSX.read(fileData, { type: 'array' });
  const sheetNames = workbook.SheetNames;

  let rules: FSSAIRuleRecord[] = [];
  let attributes: AttributeTaxonomyItem[] = [];
  let categories: FCSCategoryItem[] = [];
  let modules: Record<string, { code: string; name: string; category: string }> = {};

  // Explicit priority check for standard workbook sheets
  const getSheetRows = (targetNames: string[]): Record<string, any>[] | null => {
    for (const name of sheetNames) {
      const norm = name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      for (const target of targetNames) {
        if (norm === target.toLowerCase().replace(/[^a-z0-9]/g, '')) {
          const sheet = workbook.Sheets[name];
          if (sheet) {
            return XLSX.utils.sheet_to_json(sheet, { defval: '' });
          }
        }
      }
    }
    return null;
  };

  // 1. Parse FSSAI_Rules
  const rulesRows = getSheetRows(['FSSAI_Rules', 'FSSAI Rules', 'Rules', 'Master_Rules', 'Sheet1']);
  if (rulesRows && rulesRows.length > 0) {
    rules = parseRulesFromRows(rulesRows);
  }

  // 2. Parse 114_Attributes
  const attrRows = getSheetRows(['114_Attributes', '114 Attributes', 'Attributes', 'Master_Attributes', 'Attribute_Taxonomy']);
  if (attrRows && attrRows.length > 0) {
    attributes = parseAttributesFromRows(attrRows);
  }

  // 3. Parse FCS_Categories
  const catRows = getSheetRows(['FCS_Categories', 'FCS Categories', 'Categories', 'Food_Categories', 'IN_FCS']);
  if (catRows && catRows.length > 0) {
    categories = parseCategoriesFromRows(catRows);
  }

  // 4. Parse Compliance_Modules
  const modRows = getSheetRows(['Compliance_Modules', 'Compliance Modules', 'Modules', 'Compliance_Checklist']);
  if (modRows && modRows.length > 0) {
    modules = parseModulesFromRows(modRows);
  }

  // 5. Parse Commodity_Standards_Master
  let commodityStandards: any[] = [];
  const commRows = getSheetRows(['Commodity_Standards_Master', 'Commodity_Standards', 'CommodityStandards', 'Commodity_Standards_Table', 'Standards', 'Commodity', 'Commodities']);
  if (commRows && commRows.length > 0) {
    commodityStandards = commRows.map((r, idx) => ({
      index: Number(getRowValue(r, ['Index', 'index', 'ID'])) || idx + 1,
      fcsCode: getRowValue(r, ['FCS_Category_Code', 'FCS Code', 'fcsCode', 'Category_Code', 'FCS Category Code']),
      commodityName: getRowValue(r, ['Commodity_Name', 'Commodity Name', 'commodityName', 'Name', 'Commodity']),
      governingAuthority: getRowValue(r, ['Governing_Authority', 'Governing Authority', 'governingAuthority', 'Authority', 'Regulatory_Body', 'Regulatory Body']) || 'FSSAI',
      primaryParameter: getRowValue(r, ['Primary_Parameter', 'Primary Parameter', 'primaryParameter', 'Parameter 1']),
      primaryFloorCeilingLimit: getRowValue(r, ['Primary_Floor_Ceiling_Limit', 'Primary Limit', 'primaryFloorCeilingLimit', 'Limit 1']),
      secondaryParameter: getRowValue(r, ['Secondary_Parameter', 'Secondary Parameter', 'secondaryParameter', 'Parameter 2']),
      secondaryFloorCeilingLimit: getRowValue(r, ['Secondary_Floor_Ceiling_Limit', 'Secondary Limit', 'secondaryFloorCeilingLimit', 'Limit 2']),
      statutoryRegulationReference: getRowValue(r, ['Statutory_Regulation_Reference', 'Statutory Reference', 'Regulation', 'statutoryRegulationReference', 'Reference']),
      verificationStatus: getRowValue(r, ['Verification_Status', 'Status', 'verificationStatus', 'Verification Status']) || 'VERIFIED',
    }));
  }

  // 6. Parse Additive_MPL_Master
  let additiveMPL: any[] = [];
  const addRows = getSheetRows(['Additive_MPL_Master', 'Additive_MPL', 'AdditiveMPL', 'Additives_MPL', 'Additives', 'Additive', 'MPL_Master', 'MPL']);
  if (addRows && addRows.length > 0) {
    additiveMPL = addRows.map((r, idx) => ({
      index: Number(getRowValue(r, ['Index', 'index', 'ID'])) || idx + 1,
      insNumber: getRowValue(r, ['INS_Number', 'INS Number', 'insNumber', 'INS', 'INS No']),
      additiveName: getRowValue(r, ['Additive_Name', 'Additive Name', 'additiveName', 'Name', 'Additive']),
      functionalClass: getRowValue(r, ['Functional_Class', 'Functional Class', 'functionalClass', 'Class', 'Function']),
      permittedFoodCategories: getRowValue(r, ['Permitted_Food_Categories', 'Permitted Categories', 'permittedFoodCategories', 'Categories', 'Food Categories']),
      maximumPermissibleLimitPPM: getRowValue(r, ['Maximum_Permissible_Limit_PPM', 'MPL', 'Limit', 'maximumPermissibleLimitPPM', 'Max Limit', 'Limit PPM']),
      fssaiStatutorySchedule: getRowValue(r, ['FSSAI_Statutory_Schedule', 'Schedule', 'fssaiStatutorySchedule', 'Statutory Schedule']),
      verificationStatus: getRowValue(r, ['Verification_Status', 'Status', 'verificationStatus', 'Verification Status']) || 'VERIFIED',
    }));
  }

  // 7. Parse Contaminants_Residues_Micro
  let contaminantsMicro: any[] = [];
  const contRows = getSheetRows(['Contaminants_Residues_Micro', 'Contaminants_Residues', 'Contaminants', 'Microbiological_Criteria', 'Residues', 'Contaminants_Master', 'Micro']);
  if (contRows && contRows.length > 0) {
    contaminantsMicro = contRows.map((r, idx) => ({
      index: Number(getRowValue(r, ['Index', 'index', 'ID'])) || idx + 1,
      contaminantParameter: getRowValue(r, ['Contaminant_Parameter', 'Contaminant', 'Parameter', 'contaminantParameter', 'Name']),
      hazardClass: getRowValue(r, ['Hazard_Class', 'Hazard Class', 'hazardClass', 'Class', 'Type']),
      foodCommodityScope: getRowValue(r, ['Food_Commodity_Scope', 'Commodity Scope', 'Scope', 'foodCommodityScope', 'Food Category']),
      statutoryThresholdLimit: getRowValue(r, ['Statutory_Threshold_Limit', 'Threshold Limit', 'Limit', 'statutoryThresholdLimit', 'Threshold']),
      statutoryRegulationReference: getRowValue(r, ['Statutory_Regulation_Reference', 'Statutory Reference', 'Regulation', 'statutoryRegulationReference', 'Reference']),
      safetySeverity: getRowValue(r, ['Safety_Severity', 'Severity', 'safetySeverity']) || 'CRITICAL',
      verificationStatus: getRowValue(r, ['Verification_Status', 'Status', 'verificationStatus', 'Verification Status']) || 'VERIFIED',
    }));
  }

  // 8. Parse Change Log Sheet (e.g. 'CHANGE_LOG', 'CHANGE_LOG - read first')
  let changeLogs: { item: string; detail: string }[] = [];
  const logRows = getSheetRows(['CHANGE_LOG', 'CHANGE_LOG - read first', 'Change_Log', 'ChangeLog', 'CHANGELOG']);
  if (logRows && logRows.length > 0) {
    changeLogs = parseChangeLogFromRows(logRows);
  }

  // Fallback: If explicit named sheets were not found, loop through sheets while checking content
  if (rules.length === 0 && attributes.length === 0 && categories.length === 0 && Object.keys(modules).length === 0 && commodityStandards.length === 0 && additiveMPL.length === 0 && contaminantsMicro.length === 0) {
    sheetNames.forEach((sheetName) => {
      const norm = sheetName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const sheet = workbook.Sheets[sheetName];
      const rows: Record<string, any>[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      if (rows.length === 0) return;

      if (norm.includes('changelog') || norm.includes('readfirst') || norm.includes('history')) {
        const parsedLogs = parseChangeLogFromRows(rows);
        if (parsedLogs.length > 0) changeLogs = [...changeLogs, ...parsedLogs];
      } else if (norm.includes('commodity') || (norm.includes('standard') && !norm.includes('rule'))) {
        commodityStandards = rows.map((r, idx) => ({
          index: Number(getRowValue(r, ['Index', 'index', 'ID'])) || idx + 1,
          fcsCode: getRowValue(r, ['FCS_Category_Code', 'FCS Code', 'fcsCode', 'Category_Code']),
          commodityName: getRowValue(r, ['Commodity_Name', 'Commodity Name', 'commodityName', 'Name']),
          governingAuthority: getRowValue(r, ['Governing_Authority', 'Governing Authority', 'governingAuthority', 'Authority']) || 'FSSAI',
          primaryParameter: getRowValue(r, ['Primary_Parameter', 'Primary Parameter', 'primaryParameter']),
          primaryFloorCeilingLimit: getRowValue(r, ['Primary_Floor_Ceiling_Limit', 'Primary Limit', 'primaryFloorCeilingLimit']),
          secondaryParameter: getRowValue(r, ['Secondary_Parameter', 'Secondary Parameter', 'secondaryParameter']),
          secondaryFloorCeilingLimit: getRowValue(r, ['Secondary_Floor_Ceiling_Limit', 'Secondary Limit', 'secondaryFloorCeilingLimit']),
          statutoryRegulationReference: getRowValue(r, ['Statutory_Regulation_Reference', 'Statutory Reference', 'Regulation', 'statutoryRegulationReference']),
          verificationStatus: getRowValue(r, ['Verification_Status', 'Status', 'verificationStatus']) || 'VERIFIED',
        }));
      } else if (norm.includes('additive') || norm.includes('mpl')) {
        additiveMPL = rows.map((r, idx) => ({
          index: Number(getRowValue(r, ['Index', 'index', 'ID'])) || idx + 1,
          insNumber: getRowValue(r, ['INS_Number', 'INS Number', 'insNumber', 'INS']),
          additiveName: getRowValue(r, ['Additive_Name', 'Additive Name', 'additiveName', 'Name']),
          functionalClass: getRowValue(r, ['Functional_Class', 'Functional Class', 'functionalClass', 'Class']),
          permittedFoodCategories: getRowValue(r, ['Permitted_Food_Categories', 'Permitted Categories', 'permittedFoodCategories', 'Categories']),
          maximumPermissibleLimitPPM: getRowValue(r, ['Maximum_Permissible_Limit_PPM', 'MPL', 'Limit', 'maximumPermissibleLimitPPM']),
          fssaiStatutorySchedule: getRowValue(r, ['FSSAI_Statutory_Schedule', 'Schedule', 'fssaiStatutorySchedule']),
          verificationStatus: getRowValue(r, ['Verification_Status', 'Status', 'verificationStatus']) || 'VERIFIED',
        }));
      } else if (norm.includes('contaminant') || norm.includes('residue') || norm.includes('micro')) {
        contaminantsMicro = rows.map((r, idx) => ({
          index: Number(getRowValue(r, ['Index', 'index', 'ID'])) || idx + 1,
          contaminantParameter: getRowValue(r, ['Contaminant_Parameter', 'Contaminant', 'Parameter', 'contaminantParameter']),
          hazardClass: getRowValue(r, ['Hazard_Class', 'Hazard Class', 'hazardClass', 'Class']),
          foodCommodityScope: getRowValue(r, ['Food_Commodity_Scope', 'Commodity Scope', 'Scope', 'foodCommodityScope']),
          statutoryThresholdLimit: getRowValue(r, ['Statutory_Threshold_Limit', 'Threshold Limit', 'Limit', 'statutoryThresholdLimit']),
          statutoryRegulationReference: getRowValue(r, ['Statutory_Regulation_Reference', 'Statutory Reference', 'Regulation', 'statutoryRegulationReference']),
          safetySeverity: getRowValue(r, ['Safety_Severity', 'Severity', 'safetySeverity']) || 'CRITICAL',
          verificationStatus: getRowValue(r, ['Verification_Status', 'Status', 'verificationStatus']) || 'VERIFIED',
        }));
      } else if (norm.includes('rule') || norm === 'sheet1' || (sheetNames.length === 1 && !norm.includes('attr') && !norm.includes('cat') && !norm.includes('mod'))) {
        const parsedRules = parseRulesFromRows(rows);
        if (parsedRules.length > 0) rules = parsedRules;
      } else if (norm.includes('attr') || norm.includes('schema') || norm.includes('taxonomy')) {
        const parsedAttrs = parseAttributesFromRows(rows);
        if (parsedAttrs.length > 0) attributes = parsedAttrs;
      } else if (norm.includes('cat') || norm.includes('fcs') || norm.includes('foodcat')) {
        const parsedCats = parseCategoriesFromRows(rows);
        if (parsedCats.length > 0) categories = parsedCats;
      } else if (norm.includes('mod') || norm.includes('compliance')) {
        const parsedMods = parseModulesFromRows(rows);
        if (Object.keys(parsedMods).length > 0) modules = parsedMods;
      }
    });
  }

  // Final fallback: Single sheet workbook parsed as rules if nothing matched
  if (rules.length === 0 && sheetNames.length === 1) {
    const sheet = workbook.Sheets[sheetNames[0]];
    const rows: Record<string, any>[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    rules = parseRulesFromRows(rows);
  }

  return {
    rules,
    attributes,
    categories,
    modules,
    commodityStandards,
    additiveMPL,
    contaminantsMicro,
    changeLogs,
    sheetNames,
    totalImported: {
      rulesCount: rules.length,
      attributesCount: attributes.length,
      categoriesCount: categories.length,
      modulesCount: Object.keys(modules).length,
      commodityStandardsCount: commodityStandards.length,
      additiveMPLCount: additiveMPL.length,
      contaminantsMicroCount: contaminantsMicro.length,
      changeLogsCount: changeLogs.length,
    },
  };
}

/**
 * Legacy single-sheet rules parser
 */
export function parseExcelRulesFile(fileData: ArrayBuffer): FSSAIRuleRecord[] {
  const result = parseMultiSheetWorkbook(fileData);
  return result.rules;
}

export interface DuplicateRuleItem {
  rule: FSSAIRuleRecord;
  reason: 'DUPLICATE_CODE' | 'DUPLICATE_CONTENT';
  matchedRuleId?: string;
  details: string;
}

export interface DuplicateCheckResult {
  newRules: FSSAIRuleRecord[];
  duplicateRules: DuplicateRuleItem[];
  totalImported: number;
}

/**
 * Advanced Duplicate Checker for FSSAIRuleRecord
 */
export function checkDuplicateRules(imported: FSSAIRuleRecord[], existing: FSSAIRuleRecord[]): DuplicateCheckResult {
  const existingIds = new Map<string, FSSAIRuleRecord>();
  const existingContentMap = new Map<string, FSSAIRuleRecord>();

  existing.forEach((r) => {
    const provKey = (r.provisional_rule_id || '').toUpperCase().trim();
    const origKey = (r.original_rule_id || r.rule_id || '').toUpperCase().trim();
    if (provKey) existingIds.set(provKey, r);
    if (origKey) existingIds.set(origKey, r);

    const contentKey = `${normalizeText(r.regulation_reference || r.regulation_clause || '')}::${normalizeText(r.what_should_be_there)}`;
    if (contentKey.length > 5) {
      existingContentMap.set(contentKey, r);
    }
  });

  const newRules: FSSAIRuleRecord[] = [];
  const duplicateRules: DuplicateRuleItem[] = [];

  imported.forEach((impRule) => {
    const impProvKey = (impRule.provisional_rule_id || '').toUpperCase().trim();
    const impOrigKey = (impRule.original_rule_id || impRule.rule_id || '').toUpperCase().trim();

    if (impProvKey && existingIds.has(impProvKey)) {
      const match = existingIds.get(impProvKey)!;
      duplicateRules.push({
        rule: impRule,
        reason: 'DUPLICATE_CODE',
        matchedRuleId: match.provisional_rule_id || match.original_rule_id,
        details: `Duplicate Provisional Rule ID ${impRule.provisional_rule_id} matches existing rule.`,
      });
      return;
    }

    if (impOrigKey && existingIds.has(impOrigKey)) {
      const match = existingIds.get(impOrigKey)!;
      duplicateRules.push({
        rule: impRule,
        reason: 'DUPLICATE_CODE',
        matchedRuleId: match.original_rule_id || match.rule_id,
        details: `Duplicate Original Rule ID ${impRule.original_rule_id} matches existing rule.`,
      });
      return;
    }

    const impContentKey = `${normalizeText(impRule.regulation_reference || impRule.regulation_clause || '')}::${normalizeText(impRule.what_should_be_there)}`;
    if (impContentKey.length > 5 && existingContentMap.has(impContentKey)) {
      const match = existingContentMap.get(impContentKey)!;
      duplicateRules.push({
        rule: impRule,
        reason: 'DUPLICATE_CONTENT',
        matchedRuleId: match.provisional_rule_id || match.original_rule_id,
        details: `Identical statutory content & citation matches existing rule ${match.original_rule_id || match.provisional_rule_id}.`,
      });
      return;
    }

    newRules.push(impRule);
  });

  return {
    newRules,
    duplicateRules,
    totalImported: imported.length,
  };
}
