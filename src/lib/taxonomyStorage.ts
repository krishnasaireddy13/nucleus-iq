import { AttributeTaxonomyItem } from '../types/fssaiTaxonomy';
import { FCSCategoryItem } from '../data/fcsCategoriesData';
import { getStoredDynamicRules, saveStoredDynamicRules } from './ruleStorage';
import { FSSAIRuleRecord } from '../types/fssaiRule';
import { recordAuditChange, clearAllAuditLogs, saveStoredChangeLogs } from './changeLogStorage';
import masterDb from '../data/masterDatabase.json';

const ATTRIBUTES_STORAGE_KEY = 'NUCLEUS_IQ_DYNAMIC_ATTRIBUTES_V3';
const CATEGORIES_STORAGE_KEY = 'NUCLEUS_IQ_DYNAMIC_FCS_CATEGORIES_V3';
const MODULES_STORAGE_KEY = 'NUCLEUS_IQ_DYNAMIC_COMPLIANCE_MODULES_V3';
const COMMODITY_STANDARDS_STORAGE_KEY = 'NUCLEUS_IQ_DYNAMIC_COMMODITY_STANDARDS_V3';
const ADDITIVE_MPL_STORAGE_KEY = 'NUCLEUS_IQ_DYNAMIC_ADDITIVE_MPL_V3';
const CONTAMINANTS_MICRO_STORAGE_KEY = 'NUCLEUS_IQ_DYNAMIC_CONTAMINANTS_MICRO_V3';

// In-memory caches to guarantee persistence across route and component mounts
let inMemoryAttributesCache: AttributeTaxonomyItem[] | null = null;
let inMemoryCategoriesCache: FCSCategoryItem[] | null = null;
let inMemoryModulesCache: Record<string, { code: string; name: string; category: string }> | null = null;
let inMemoryCommodityStandardsCache: any[] | null = null;
let inMemoryAdditiveMPLCache: any[] | null = null;
let inMemoryContaminantsMicroCache: any[] | null = null;

const DEFAULT_ATTRIBUTES = masterDb.attributes as unknown as AttributeTaxonomyItem[];
const DEFAULT_CATEGORIES = masterDb.categories as unknown as FCSCategoryItem[];
const DEFAULT_MODULES = masterDb.modules as unknown as Record<string, { code: string; name: string; category: string }>;
const DEFAULT_COMMODITY_STANDARDS = ((masterDb as any).commodityStandards || []) as any[];
const DEFAULT_ADDITIVE_MPL = ((masterDb as any).additiveMPL || []) as any[];
const DEFAULT_CONTAMINANTS_MICRO = ((masterDb as any).contaminantsMicro || []) as any[];

export function getStoredCommodityStandards(): any[] {
  if (inMemoryCommodityStandardsCache !== null) {
    return inMemoryCommodityStandardsCache;
  }
  try {
    const raw = localStorage.getItem(COMMODITY_STANDARDS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        inMemoryCommodityStandardsCache = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading commodity standards:', err);
  }
  inMemoryCommodityStandardsCache = DEFAULT_COMMODITY_STANDARDS;
  saveStoredCommodityStandards(DEFAULT_COMMODITY_STANDARDS);
  return DEFAULT_COMMODITY_STANDARDS;
}

export function saveStoredCommodityStandards(standards: any[]): void {
  try {
    inMemoryCommodityStandardsCache = standards;
    localStorage.setItem(COMMODITY_STANDARDS_STORAGE_KEY, JSON.stringify(standards));
  } catch (err) {
    console.error('Error saving commodity standards:', err);
  }
}

export function getStoredAdditiveMPL(): any[] {
  if (inMemoryAdditiveMPLCache !== null) {
    return inMemoryAdditiveMPLCache;
  }
  try {
    const raw = localStorage.getItem(ADDITIVE_MPL_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        inMemoryAdditiveMPLCache = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading additive MPL:', err);
  }
  inMemoryAdditiveMPLCache = DEFAULT_ADDITIVE_MPL;
  saveStoredAdditiveMPL(DEFAULT_ADDITIVE_MPL);
  return DEFAULT_ADDITIVE_MPL;
}

export function saveStoredAdditiveMPL(additives: any[]): void {
  try {
    inMemoryAdditiveMPLCache = additives;
    localStorage.setItem(ADDITIVE_MPL_STORAGE_KEY, JSON.stringify(additives));
  } catch (err) {
    console.error('Error saving additive MPL:', err);
  }
}

export function getStoredContaminantsMicro(): any[] {
  if (inMemoryContaminantsMicroCache !== null) {
    return inMemoryContaminantsMicroCache;
  }
  try {
    const raw = localStorage.getItem(CONTAMINANTS_MICRO_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        inMemoryContaminantsMicroCache = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading contaminants micro:', err);
  }
  inMemoryContaminantsMicroCache = DEFAULT_CONTAMINANTS_MICRO;
  saveStoredContaminantsMicro(DEFAULT_CONTAMINANTS_MICRO);
  return DEFAULT_CONTAMINANTS_MICRO;
}

export function saveStoredContaminantsMicro(contaminants: any[]): void {
  try {
    inMemoryContaminantsMicroCache = contaminants;
    localStorage.setItem(CONTAMINANTS_MICRO_STORAGE_KEY, JSON.stringify(contaminants));
  } catch (err) {
    console.error('Error saving contaminants micro:', err);
  }
}

// ─────────────────────────────────────────────────────────────
// 1. ATTRIBUTES DYNAMIC STORAGE & CASCADE
// ─────────────────────────────────────────────────────────────

export function getStoredAttributes(): AttributeTaxonomyItem[] {
  if (inMemoryAttributesCache !== null) {
    return inMemoryAttributesCache;
  }
  try {
    const raw = localStorage.getItem(ATTRIBUTES_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        inMemoryAttributesCache = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading stored attributes from localStorage:', err);
  }
  // Initialize with master database attributes only on initial first launch
  inMemoryAttributesCache = DEFAULT_ATTRIBUTES;
  saveStoredAttributes(DEFAULT_ATTRIBUTES);
  return DEFAULT_ATTRIBUTES;
}

export function saveStoredAttributes(attributes: AttributeTaxonomyItem[]): void {
  try {
    inMemoryAttributesCache = attributes;
    localStorage.setItem(ATTRIBUTES_STORAGE_KEY, JSON.stringify(attributes));
  } catch (err) {
    console.error('Error saving attributes to localStorage:', err);
  }
}

export function resetAttributesToDefault(): AttributeTaxonomyItem[] {
  saveStoredAttributes(DEFAULT_ATTRIBUTES);
  recordAuditChange({
    entityType: 'ATTRIBUTE',
    action: 'CLEAR',
    entityId: 'ALL_ATTRIBUTES',
    summary: 'Reset attributes taxonomy to default 114 standard attributes',
  });
  return DEFAULT_ATTRIBUTES;
}

/**
 * Adds or edits an attribute, and cascades changes to all referencing rules in the Rules Database
 */
export function addOrUpdateAttribute(
  attribute: AttributeTaxonomyItem,
  previousId?: string
): { attributes: AttributeTaxonomyItem[]; affectedRulesCount: number } {
  const current = getStoredAttributes();
  const targetId = (previousId || attribute.id).trim().toUpperCase();
  const newId = attribute.id.trim().toUpperCase();

  const existingIdx = current.findIndex(a => a.id.trim().toUpperCase() === targetId);
  let updatedAttributes: AttributeTaxonomyItem[];
  const isCreate = existingIdx < 0;

  if (!isCreate) {
    const prev = current[existingIdx];
    updatedAttributes = [...current];
    updatedAttributes[existingIdx] = { ...attribute, id: newId };
    recordAuditChange({
      entityType: 'ATTRIBUTE',
      action: 'UPDATE',
      entityId: newId,
      summary: `Updated Attribute ${newId} (${attribute.name})`,
      details: `Path: ${attribute.jsonPath} · Type: ${attribute.datatype} · Module: ${attribute.moduleCode}`,
      previousValue: prev,
      newValue: attribute,
    });
  } else {
    updatedAttributes = [{ ...attribute, id: newId }, ...current];
    recordAuditChange({
      entityType: 'ATTRIBUTE',
      action: 'CREATE',
      entityId: newId,
      summary: `Created new Attribute ${newId} (${attribute.name})`,
      details: `Path: ${attribute.jsonPath} · Type: ${attribute.datatype} · Module: ${attribute.moduleCode}`,
      newValue: attribute,
    });
  }
  saveStoredAttributes(updatedAttributes);

  // CASCADE TO RULES DATABASE:
  let affectedRulesCount = 0;
  if (previousId && targetId !== newId) {
    const rules = getStoredDynamicRules();
    const updatedRules = rules.map(rule => {
      let isChanged = false;
      let r = { ...rule };

      if ((r.attribute_id || '').trim().toUpperCase() === targetId) {
        r.attribute_id = newId;
        isChanged = true;
      }
      if (isChanged) affectedRulesCount++;
      return r;
    });

    if (affectedRulesCount > 0) {
      saveStoredDynamicRules(updatedRules);
    }
  }

  return { attributes: updatedAttributes, affectedRulesCount };
}

/**
 * Deletes an attribute and cascades warnings/flags to referencing rules
 */
export function deleteAttribute(
  attributeId: string
): { attributes: AttributeTaxonomyItem[]; affectedRulesCount: number } {
  const current = getStoredAttributes();
  const cleanId = attributeId.trim().toUpperCase();
  const prev = current.find(a => a.id.trim().toUpperCase() === cleanId);
  const updatedAttributes = current.filter(a => a.id.trim().toUpperCase() !== cleanId);
  saveStoredAttributes(updatedAttributes);

  recordAuditChange({
    entityType: 'ATTRIBUTE',
    action: 'DELETE',
    entityId: cleanId,
    summary: `Deleted Attribute ${cleanId} (${prev?.name || ''})`,
    previousValue: prev,
  });

  // CASCADE TO RULES DATABASE:
  const rules = getStoredDynamicRules();
  let affectedRulesCount = 0;

  const updatedRules = rules.map(rule => {
    if ((rule.attribute_id || '').trim().toUpperCase() === cleanId) {
      affectedRulesCount++;
      return {
        ...rule,
        attribute_id: `[UNLINKED] ${rule.attribute_id}`,
      };
    }
    return rule;
  });

  if (affectedRulesCount > 0) {
    saveStoredDynamicRules(updatedRules);
  }

  return { attributes: updatedAttributes, affectedRulesCount };
}


// ─────────────────────────────────────────────────────────────
// 2. CATEGORIES (IN-FCS) DYNAMIC STORAGE & CASCADE
// ─────────────────────────────────────────────────────────────

export function getStoredCategories(): FCSCategoryItem[] {
  if (inMemoryCategoriesCache !== null) {
    return inMemoryCategoriesCache;
  }
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        inMemoryCategoriesCache = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading stored FCS categories from localStorage:', err);
  }
  // Initialize with master defaults only on initial first launch
  inMemoryCategoriesCache = DEFAULT_CATEGORIES;
  saveStoredCategories(DEFAULT_CATEGORIES);
  return DEFAULT_CATEGORIES;
}

export function saveStoredCategories(categories: FCSCategoryItem[]): void {
  try {
    inMemoryCategoriesCache = categories;
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error('Error saving FCS categories to localStorage:', err);
  }
}

export function resetCategoriesToDefault(): FCSCategoryItem[] {
  inMemoryCategoriesCache = DEFAULT_CATEGORIES;
  saveStoredCategories(DEFAULT_CATEGORIES);
  recordAuditChange({
    entityType: 'CATEGORY',
    action: 'CLEAR',
    entityId: 'ALL_CATEGORIES',
    summary: 'Reset FCS categories taxonomy to standard IN-FCS registry',
  });
  return DEFAULT_CATEGORIES;
}

/**
 * Adds or edits an FCS category and cascades FCS code renames to Rules and Sub-categories
 */
export function addOrUpdateCategory(
  category: FCSCategoryItem,
  previousCode?: string
): { categories: FCSCategoryItem[]; affectedRulesCount: number } {
  const current = getStoredCategories();
  const targetCode = (previousCode || category.code).trim();
  const newCode = category.code.trim();

  const existingIdx = current.findIndex(c => c.code.trim() === targetCode);
  let updatedCategories: FCSCategoryItem[];
  const isCreate = existingIdx < 0;

  if (!isCreate) {
    const prev = current[existingIdx];
    updatedCategories = [...current];
    updatedCategories[existingIdx] = { ...category, code: newCode };
    recordAuditChange({
      entityType: 'CATEGORY',
      action: 'UPDATE',
      entityId: newCode,
      summary: `Updated FCS Category ${newCode} (${category.name})`,
      details: `Level ${category.level} · Parent: ${category.parentCode || 'ROOT'} · Scope: ${category.description}`,
      previousValue: prev,
      newValue: category,
    });
  } else {
    updatedCategories = [{ ...category, code: newCode }, ...current];
    recordAuditChange({
      entityType: 'CATEGORY',
      action: 'CREATE',
      entityId: newCode,
      summary: `Created new FCS Category ${newCode} (${category.name})`,
      details: `Level ${category.level} · Parent: ${category.parentCode || 'ROOT'} · Scope: ${category.description}`,
      newValue: category,
    });
  }

  // Cascade parent code updates to children if code changed
  if (previousCode && targetCode !== newCode) {
    updatedCategories = updatedCategories.map(c => {
      if (c.parentCode?.trim() === targetCode) {
        return { ...c, parentCode: newCode };
      }
      return c;
    });
  }
  saveStoredCategories(updatedCategories);

  // CASCADE TO RULES DATABASE:
  let affectedRulesCount = 0;
  if (previousCode && targetCode !== newCode) {
    const rules = getStoredDynamicRules();
    const updatedRules = rules.map(rule => {
      let isChanged = false;
      let applicable = rule.applicable_fcs_codes || [];
      let excluded = rule.excluded_fcs_codes || [];

      if (applicable.includes(targetCode)) {
        applicable = applicable.map(c => (c === targetCode ? newCode : c));
        isChanged = true;
      }
      if (excluded.includes(targetCode)) {
        excluded = excluded.map(c => (c === targetCode ? newCode : c));
        isChanged = true;
      }

      if (isChanged) {
        affectedRulesCount++;
        return {
          ...rule,
          applicable_fcs_codes: applicable,
          excluded_fcs_codes: excluded,
        };
      }
      return rule;
    });

    if (affectedRulesCount > 0) {
      saveStoredDynamicRules(updatedRules);
    }
  }

  return { categories: updatedCategories, affectedRulesCount };
}

/**
 * Deletes an FCS category and removes its code from all rule applicability lists
 */
export function deleteCategory(
  categoryCode: string
): { categories: FCSCategoryItem[]; affectedRulesCount: number } {
  const current = getStoredCategories();
  const cleanCode = categoryCode.trim();
  const prev = current.find(c => c.code.trim() === cleanCode);
  const updatedCategories = current.filter(c => c.code.trim() !== cleanCode);
  saveStoredCategories(updatedCategories);

  recordAuditChange({
    entityType: 'CATEGORY',
    action: 'DELETE',
    entityId: cleanCode,
    summary: `Deleted FCS Category ${cleanCode} (${prev?.name || ''})`,
    previousValue: prev,
  });

  // CASCADE TO RULES DATABASE:
  const rules = getStoredDynamicRules();
  let affectedRulesCount = 0;

  const updatedRules = rules.map(rule => {
    let isChanged = false;
    let applicable = rule.applicable_fcs_codes || [];
    let excluded = rule.excluded_fcs_codes || [];

    if (applicable.includes(cleanCode)) {
      applicable = applicable.filter(c => c !== cleanCode);
      if (applicable.length === 0) applicable = ['ALL'];
      isChanged = true;
    }
    if (excluded.includes(cleanCode)) {
      excluded = excluded.filter(c => c !== cleanCode);
      isChanged = true;
    }

    if (isChanged) {
      affectedRulesCount++;
      return {
        ...rule,
        applicable_fcs_codes: applicable,
        excluded_fcs_codes: excluded,
      };
    }
    return rule;
  });

  if (affectedRulesCount > 0) {
    saveStoredDynamicRules(updatedRules);
  }

  return { categories: updatedCategories, affectedRulesCount };
}


// ─────────────────────────────────────────────────────────────
// 3. COMPLIANCE MODULES (LM-M01 to LM-M30) DYNAMIC STORAGE & CASCADE
// ─────────────────────────────────────────────────────────────

export function getStoredModules(): Record<string, { code: string; name: string; category: string }> {
  if (inMemoryModulesCache !== null) {
    return inMemoryModulesCache;
  }
  try {
    const raw = localStorage.getItem(MODULES_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        inMemoryModulesCache = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading stored compliance modules from localStorage:', err);
  }
  // Initialize with master defaults only on initial first launch
  inMemoryModulesCache = DEFAULT_MODULES;
  saveStoredModules(DEFAULT_MODULES);
  return DEFAULT_MODULES;
}

export function saveStoredModules(
  modules: Record<string, { code: string; name: string; category: string }>
): void {
  try {
    inMemoryModulesCache = modules;
    localStorage.setItem(MODULES_STORAGE_KEY, JSON.stringify(modules));
  } catch (err) {
    console.error('Error saving compliance modules to localStorage:', err);
  }
}

export function resetModulesToDefault(): Record<string, { code: string; name: string; category: string }> {
  inMemoryModulesCache = DEFAULT_MODULES;
  saveStoredModules(DEFAULT_MODULES);
  recordAuditChange({
    entityType: 'MODULE',
    action: 'CLEAR',
    entityId: 'ALL_MODULES',
    summary: 'Reset compliance modules to standard 30-module audit registry',
  });
  return DEFAULT_MODULES;
}

/**
 * Adds or edits a compliance module and cascades module code renames to Rules and Attributes
 */
export function addOrUpdateModule(
  moduleItem: { code: string; name: string; category: string },
  previousCode?: string
): { modules: Record<string, { code: string; name: string; category: string }>; affectedRulesCount: number } {
  const current = getStoredModules();
  const targetCode = (previousCode || moduleItem.code).trim().toUpperCase();
  const newCode = moduleItem.code.trim().toUpperCase();

  const isCreate = !current[targetCode];
  const updatedModules = { ...current };
  if (previousCode && targetCode !== newCode) {
    delete updatedModules[targetCode];
  }
  updatedModules[newCode] = { ...moduleItem, code: newCode };
  saveStoredModules(updatedModules);

  recordAuditChange({
    entityType: 'MODULE',
    action: isCreate ? 'CREATE' : 'UPDATE',
    entityId: newCode,
    summary: `${isCreate ? 'Created' : 'Updated'} Compliance Module ${newCode} (${moduleItem.name})`,
    details: `Category Group: ${moduleItem.category}`,
    newValue: moduleItem,
  });

  // CASCADE TO ATTRIBUTES:
  if (previousCode && targetCode !== newCode) {
    const attributes = getStoredAttributes();
    const updatedAttributes = attributes.map(a => {
      if (a.moduleCode.trim().toUpperCase() === targetCode) {
        return { ...a, moduleCode: newCode };
      }
      return a;
    });
    saveStoredAttributes(updatedAttributes);
  }

  // CASCADE TO RULES DATABASE:
  let affectedRulesCount = 0;
  if (previousCode && targetCode !== newCode) {
    const rules = getStoredDynamicRules();
    const updatedRules = rules.map(rule => {
      let isChanged = false;
      let r = { ...rule };

      if ((r.module_id || '').trim().toUpperCase() === targetCode) {
        r.module_id = newCode;
        isChanged = true;
      }
      if ((r.module_code || '').trim().toUpperCase() === targetCode) {
        r.module_code = newCode;
        isChanged = true;
      }

      if (isChanged) affectedRulesCount++;
      return r;
    });

    if (affectedRulesCount > 0) {
      saveStoredDynamicRules(updatedRules);
    }
  }

  return { modules: updatedModules, affectedRulesCount };
}

/**
 * Deletes a compliance module and updates referencing rules & attributes
 */
export function deleteModule(
  moduleCode: string
): { modules: Record<string, { code: string; name: string; category: string }>; affectedRulesCount: number } {
  const current = getStoredModules();
  const cleanCode = moduleCode.trim().toUpperCase();
  const prev = current[cleanCode];
  const updatedModules = { ...current };
  delete updatedModules[cleanCode];
  saveStoredModules(updatedModules);

  recordAuditChange({
    entityType: 'MODULE',
    action: 'DELETE',
    entityId: cleanCode,
    summary: `Deleted Compliance Module ${cleanCode} (${prev?.name || ''})`,
    previousValue: prev,
  });

  // CASCADE TO RULES DATABASE:
  const rules = getStoredDynamicRules();
  let affectedRulesCount = 0;

  const updatedRules = rules.map(rule => {
    let isChanged = false;
    let r = { ...rule };

    if ((r.module_id || '').trim().toUpperCase() === cleanCode) {
      r.module_id = `[UNLINKED] ${r.module_id}`;
      isChanged = true;
    }
    if ((r.module_code || '').trim().toUpperCase() === cleanCode) {
      r.module_code = `[UNLINKED] ${r.module_code}`;
      isChanged = true;
    }

    if (isChanged) affectedRulesCount++;
    return r;
  });

  if (affectedRulesCount > 0) {
    saveStoredDynamicRules(updatedRules);
  }

  return { modules: updatedModules, affectedRulesCount };
}

/**
 * Wipes all Rules, Attributes, FCS Categories, Modules, and Change Logs completely from localStorage.
 */
export function clearAllTaxonomyAndRules(): void {
  saveStoredDynamicRules([]);
  saveStoredAttributes([]);
  saveStoredCategories([]);
  saveStoredModules({});
  saveStoredCommodityStandards([]);
  saveStoredAdditiveMPL([]);
  saveStoredContaminantsMicro([]);
  clearAllAuditLogs();
}

/**
 * Saves all imported datasets into localStorage in one batch.
 */
export function importAllTaxonomyAndRules(data: {
  rules?: FSSAIRuleRecord[];
  attributes?: AttributeTaxonomyItem[];
  categories?: FCSCategoryItem[];
  modules?: Record<string, { code: string; name: string; category: string }>;
  commodityStandards?: any[];
  additiveMPL?: any[];
  contaminantsMicro?: any[];
  changeLogs?: { item: string; detail: string }[];
}): {
  rulesCount: number;
  attributesCount: number;
  categoriesCount: number;
  modulesCount: number;
  commodityStandardsCount: number;
  additiveMPLCount: number;
  contaminantsMicroCount: number;
  changeLogsCount: number;
} {
  let rulesCount = 0;
  let attributesCount = 0;
  let categoriesCount = 0;
  let modulesCount = 0;
  let commodityStandardsCount = 0;
  let additiveMPLCount = 0;
  let contaminantsMicroCount = 0;
  let changeLogsCount = 0;

  if (data.rules !== undefined) {
    saveStoredDynamicRules(data.rules);
    rulesCount = data.rules.length;
  }
  if (data.attributes !== undefined) {
    saveStoredAttributes(data.attributes);
    attributesCount = data.attributes.length;
  }
  if (data.categories !== undefined) {
    saveStoredCategories(data.categories);
    categoriesCount = data.categories.length;
  }
  if (data.modules !== undefined) {
    saveStoredModules(data.modules);
    modulesCount = Object.keys(data.modules).length;
  }
  if (data.commodityStandards !== undefined) {
    saveStoredCommodityStandards(data.commodityStandards);
    commodityStandardsCount = data.commodityStandards.length;
  }
  if (data.additiveMPL !== undefined) {
    saveStoredAdditiveMPL(data.additiveMPL);
    additiveMPLCount = data.additiveMPL.length;
  }
  if (data.contaminantsMicro !== undefined) {
    saveStoredContaminantsMicro(data.contaminantsMicro);
    contaminantsMicroCount = data.contaminantsMicro.length;
  }

  // If workbook contains CHANGE_LOG items, write exactly those entries into the Change Log store
  if (data.changeLogs && data.changeLogs.length > 0) {
    changeLogsCount = data.changeLogs.length;
    const cleanLogs = data.changeLogs.map((cl, idx) => ({
      id: `CHG-${(idx + 1).toString().padStart(3, '0')}`,
      timestamp: new Date().toISOString(),
      entityType: 'IMPORT' as const,
      action: 'IMPORT' as const,
      entityId: `CHG-${idx + 1}`,
      summary: cl.item || `Update ${idx + 1}`,
      details: cl.detail || '',
      user: 'Workbook Lead / FSSAI Architect',
    }));
    saveStoredChangeLogs(cleanLogs);
  }

  return {
    rulesCount,
    attributesCount,
    categoriesCount,
    modulesCount,
    commodityStandardsCount,
    additiveMPLCount,
    contaminantsMicroCount,
    changeLogsCount,
  };
}


