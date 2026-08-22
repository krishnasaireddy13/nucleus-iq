import { AttributeTaxonomyItem } from '../types/fssaiTaxonomy';
import { FCSCategoryItem } from '../data/fcsCategoriesData';
import { getStoredDynamicRules, saveStoredDynamicRules } from './ruleStorage';
import { FSSAIRuleRecord } from '../types/fssaiRule';
import { recordAuditChange, clearAllAuditLogs, saveStoredChangeLogs } from './changeLogStorage';
import masterDb from '../data/masterDatabase.json';
import { db, hasRealFirebaseConfig } from './firebase';
import {
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  writeBatch
} from 'firebase/firestore';

const DEFAULT_ATTRIBUTES = masterDb.attributes as unknown as AttributeTaxonomyItem[];
const DEFAULT_CATEGORIES = masterDb.categories as unknown as FCSCategoryItem[];
const DEFAULT_MODULES = masterDb.modules as unknown as Record<string, { code: string; name: string; category: string }>;
const DEFAULT_COMMODITY_STANDARDS = ((masterDb as any).commodityStandards || []) as any[];
const DEFAULT_ADDITIVE_MPL = ((masterDb as any).additiveMPL || []) as any[];
const DEFAULT_CONTAMINANTS_MICRO = ((masterDb as any).contaminantsMicro || []) as any[];

// In-memory runtime caches — no localStorage
let inMemoryAttributesCache: AttributeTaxonomyItem[] = DEFAULT_ATTRIBUTES;
let inMemoryCategoriesCache: FCSCategoryItem[] = DEFAULT_CATEGORIES;
let inMemoryModulesCache: Record<string, { code: string; name: string; category: string }> = DEFAULT_MODULES;
let inMemoryCommodityStandardsCache: any[] = DEFAULT_COMMODITY_STANDARDS;
let inMemoryAdditiveMPLCache: any[] = DEFAULT_ADDITIVE_MPL;
let inMemoryContaminantsMicroCache: any[] = DEFAULT_CONTAMINANTS_MICRO;

export function getStoredCommodityStandards(): any[] {
  return inMemoryCommodityStandardsCache;
}

export function saveStoredCommodityStandards(standards: any[]): void {
  inMemoryCommodityStandardsCache = standards;
  if (hasRealFirebaseConfig) {
    try {
      standards.forEach(async (std) => {
        if (std.id) {
          const docRef = doc(db, 'taxonomy_standards', std.id);
          await setDoc(docRef, std, { merge: true });
        }
      });
    } catch (err) {
      console.warn('Failed to sync commodity standards to Firestore:', err);
    }
  }
}

export function getStoredAdditiveMPL(): any[] {
  return inMemoryAdditiveMPLCache;
}

export function saveStoredAdditiveMPL(additives: any[]): void {
  inMemoryAdditiveMPLCache = additives;
  if (hasRealFirebaseConfig) {
    try {
      additives.forEach(async (add) => {
        if (add.id || add.insCode) {
          const id = add.id || add.insCode;
          const docRef = doc(db, 'taxonomy_additives', id.replace(/[^a-zA-Z0-9_-]/g, '_'));
          await setDoc(docRef, add, { merge: true });
        }
      });
    } catch (err) {
      console.warn('Failed to sync additive MPL to Firestore:', err);
    }
  }
}

export function getStoredContaminantsMicro(): any[] {
  return inMemoryContaminantsMicroCache;
}

export function saveStoredContaminantsMicro(contaminants: any[]): void {
  inMemoryContaminantsMicroCache = contaminants;
  if (hasRealFirebaseConfig) {
    try {
      contaminants.forEach(async (contam) => {
        if (contam.id) {
          const docRef = doc(db, 'taxonomy_contaminants', contam.id);
          await setDoc(docRef, contam, { merge: true });
        }
      });
    } catch (err) {
      console.warn('Failed to sync contaminants to Firestore:', err);
    }
  }
}

// ─────────────────────────────────────────────────────────────
// 1. ATTRIBUTES DYNAMIC STORAGE & CASCADE
// ─────────────────────────────────────────────────────────────

export function getStoredAttributes(): AttributeTaxonomyItem[] {
  return inMemoryAttributesCache;
}

export function saveStoredAttributes(attributes: AttributeTaxonomyItem[]): void {
  inMemoryAttributesCache = attributes;
  if (hasRealFirebaseConfig) {
    try {
      attributes.forEach(async (attr) => {
        const docRef = doc(db, 'taxonomy_attributes', attr.id);
        await setDoc(docRef, attr, { merge: true });
      });
    } catch (err) {
      console.warn('Failed to sync taxonomy attributes to Firestore:', err);
    }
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
  return inMemoryCategoriesCache;
}

export function saveStoredCategories(categories: FCSCategoryItem[]): void {
  inMemoryCategoriesCache = categories;
  if (hasRealFirebaseConfig) {
    try {
      categories.forEach(async (cat) => {
        const docRef = doc(db, 'taxonomy_categories', cat.code.replace(/[^a-zA-Z0-9_-]/g, '_'));
        await setDoc(docRef, cat, { merge: true });
      });
    } catch (err) {
      console.warn('Failed to sync taxonomy categories to Firestore:', err);
    }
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

  if (previousCode && targetCode !== newCode) {
    updatedCategories = updatedCategories.map(c => {
      if (c.parentCode?.trim() === targetCode) {
        return { ...c, parentCode: newCode };
      }
      return c;
    });
  }
  saveStoredCategories(updatedCategories);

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
  return inMemoryModulesCache;
}

export function saveStoredModules(modules: Record<string, { code: string; name: string; category: string }>): void {
  inMemoryModulesCache = modules;
  if (hasRealFirebaseConfig) {
    try {
      Object.entries(modules).forEach(async ([key, mod]) => {
        const docRef = doc(db, 'taxonomy_modules', key);
        await setDoc(docRef, mod, { merge: true });
      });
    } catch (err) {
      console.warn('Failed to sync compliance modules to Firestore:', err);
    }
  }
}

export function resetModulesToDefault(): Record<string, { code: string; name: string; category: string }> {
  inMemoryModulesCache = DEFAULT_MODULES;
  saveStoredModules(DEFAULT_MODULES);
  recordAuditChange({
    entityType: 'MODULE',
    action: 'CLEAR',
    entityId: 'ALL_MODULES',
    summary: 'Reset compliance modules taxonomy to standard LM-M01 through LM-M30',
  });
  return DEFAULT_MODULES;
}

export function addOrUpdateModule(
  module: { code: string; name: string; category: string },
  previousCode?: string
): { modules: Record<string, { code: string; name: string; category: string }>; affectedRulesCount: number } {
  const current = getStoredModules();
  const targetCode = (previousCode || module.code).trim();
  const newCode = module.code.trim();

  const prev = current[targetCode];
  const updatedModules = { ...current };

  if (previousCode && targetCode !== newCode) {
    delete updatedModules[targetCode];
  }
  updatedModules[newCode] = { ...module, code: newCode };
  saveStoredModules(updatedModules);

  if (prev) {
    recordAuditChange({
      entityType: 'MODULE',
      action: 'UPDATE',
      entityId: newCode,
      summary: `Updated Compliance Module ${newCode} (${module.name})`,
      details: `Category: ${module.category}`,
      previousValue: prev,
      newValue: module,
    });
  } else {
    recordAuditChange({
      entityType: 'MODULE',
      action: 'CREATE',
      entityId: newCode,
      summary: `Created new Compliance Module ${newCode} (${module.name})`,
      details: `Category: ${module.category}`,
      newValue: module,
    });
  }

  let affectedRulesCount = 0;
  if (previousCode && targetCode !== newCode) {
    const rules = getStoredDynamicRules();
    const updatedRules = rules.map(rule => {
      let isChanged = false;
      let r = { ...rule };

      if ((r.module_id || '').trim() === targetCode) {
        r.module_id = newCode;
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

export function deleteModule(
  moduleCode: string
): { modules: Record<string, { code: string; name: string; category: string }>; affectedRulesCount: number } {
  const current = getStoredModules();
  const cleanCode = moduleCode.trim();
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

  const rules = getStoredDynamicRules();
  let affectedRulesCount = 0;

  const updatedRules = rules.map(rule => {
    let isChanged = false;
    let r = { ...rule };

    if ((r.module_id || '').trim() === cleanCode) {
      r.module_id = `[UNLINKED] ${r.module_id}`;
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
