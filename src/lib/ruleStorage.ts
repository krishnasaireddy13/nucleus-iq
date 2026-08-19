import { FSSAIRuleRecord } from '../types/fssaiRule';
import { recordAuditChange } from './changeLogStorage';
import masterDb from '../data/masterDatabase.json';
import { idbGet, idbSet } from './indexedDBStorage';

const LOCAL_STORAGE_KEY = 'LABELMATE_PRO_ALL_INDIA_RULES_V4';
const IS_CLEARED_KEY = 'LABELMATE_RULES_DB_CLEARED_V4';

// In-memory cache initialized with master database catalog to guarantee immediate synchronous render
const defaultCatalog = sanitizeAndFillRuleParameters((masterDb.rules as unknown as FSSAIRuleRecord[]) || []);

let inMemoryRulesCache: FSSAIRuleRecord[] = defaultCatalog;
let isDbInitialized = false;

// Async background loader to sync with IndexedDB
async function initFromIndexedDB(): Promise<void> {
  if (isDbInitialized) return;
  try {
    const isCleared = await idbGet<boolean>(IS_CLEARED_KEY);
    if (isCleared === true) {
      inMemoryRulesCache = [];
      isDbInitialized = true;
      return;
    }

    const stored = await idbGet<FSSAIRuleRecord[]>(LOCAL_STORAGE_KEY);
    if (stored !== null && Array.isArray(stored)) {
      if (stored.length > 0) {
        inMemoryRulesCache = sanitizeAndFillRuleParameters(stored);
      } else if (isCleared) {
        inMemoryRulesCache = [];
      }
    }
  } catch (err) {
    console.warn('IndexedDB initial rules load notice:', err);
  } finally {
    isDbInitialized = true;
  }
}

// Trigger background async load immediately on module load
if (typeof window !== 'undefined') {
  initFromIndexedDB();
}

/**
 * Derives the statutory regulatory body if missing on a rule.
 */
export function deriveRegulatoryBody(rule: Partial<FSSAIRuleRecord>): string {
  if (rule.regulatory_body && rule.regulatory_body.trim()) {
    return rule.regulatory_body.trim();
  }
  const id = (rule.rule_id || rule.provisional_rule_id || rule.original_rule_id || '').toUpperCase();
  const mod = (rule.module_id || '').toUpperCase();

  if (id.startsWith('AGM') || mod.startsWith('AGM')) return 'AGMARK';
  if (id.startsWith('BIS') || mod.startsWith('BIS')) return 'BIS';
  if (id.startsWith('LM-') || id.startsWith('LMPC') || mod.startsWith('LMPC')) return 'Legal Metrology';
  if (id.startsWith('EIC') || mod.startsWith('EIC')) return 'EIC';
  if (id.startsWith('APD') || mod.startsWith('APD')) return 'APEDA';
  if (id.startsWith('MPD') || mod.startsWith('MPD')) return 'MPEDA';
  if (id.startsWith('SPC') || mod.startsWith('SPC')) return 'Spices Board';
  if (id.startsWith('TEA') || mod.startsWith('TEA')) return 'Tea Board';
  if (id.startsWith('COF') || mod.startsWith('COF')) return 'Coffee Board';
  if (id.startsWith('COCO') || mod.startsWith('COCO')) return 'Coconut Development Board';
  if (id.startsWith('QRN-001') || id.startsWith('QRN-002') || mod.startsWith('QRN-M01')) return 'AQCS';
  if (id.startsWith('QRN') || mod.startsWith('QRN')) return 'DPPQS';
  if (id.startsWith('AYU') || mod.startsWith('AYU')) return 'Ministry of AYUSH';

  return 'FSSAI';
}

/**
 * Helper to extract unique match keys for an FSSAIRuleRecord item.
 */
export function getRuleMatchKeys(rule: Partial<FSSAIRuleRecord>): string[] {
  const keys: string[] = [];
  if (rule.provisional_rule_id) keys.push(rule.provisional_rule_id.trim().toUpperCase());
  if (rule.original_rule_id) keys.push(rule.original_rule_id.trim().toUpperCase());
  if (rule.rule_id) keys.push(rule.rule_id.trim().toUpperCase());
  return keys;
}

/**
 * Checks if a rule record matches a target rule_id or target record.
 */
export function isRuleMatch(rule: FSSAIRuleRecord, target: string | Partial<FSSAIRuleRecord>): boolean {
  if (typeof target === 'string') {
    const cleanTarget = target.trim().toUpperCase();
    const ruleKeys = getRuleMatchKeys(rule);
    return ruleKeys.includes(cleanTarget);
  }

  const targetKeys = getRuleMatchKeys(target);
  const ruleKeys = getRuleMatchKeys(rule);
  return targetKeys.some((tk) => ruleKeys.includes(tk));
}

/**
 * Ensures all rule records have fallback rule parameters and valid regulatory body.
 */
function sanitizeAndFillRuleParameters(rules: FSSAIRuleRecord[]): FSSAIRuleRecord[] {
  return rules.map((rule) => {
    const regBody = deriveRegulatoryBody(rule);
    const updatedRule: FSSAIRuleRecord = {
      ...rule,
      regulatory_body: regBody,
      corrective_action: rule.corrective_action || `Update '${rule.target_field || 'field'}' to comply with ${regBody} regulations.`
    };

    // If rule parameters exist, keep them as specified by the user/catalog
    if (updatedRule.rule_parameters && Object.keys(updatedRule.rule_parameters).length > 0) {
      return updatedRule;
    }

    const fallbackParams: Record<string, any> = {};
    const evalType = (updatedRule.evaluation_type || 'PRESENCE').toUpperCase();

    if (evalType === 'REGEX_MATCH' || evalType === 'REGEX') {
      fallbackParams.pattern = '.*';
      fallbackParams.error_message = `Statutory format validation required under ${updatedRule.regulation_reference || 'Regulations'}.`;
    } else if (evalType === 'RANGE_CHECK' || evalType === 'NUMERIC_RANGE') {
      fallbackParams.min_val = 0;
      fallbackParams.max_val = 100000;
    } else if (evalType === 'POSITIVE_ADDITIVE_MPL') {
      fallbackParams.ins_number = 'INS-100';
      fallbackParams.max_ppm = 1000;
    } else {
      fallbackParams.check_presence = true;
      fallbackParams.error_message = `Mandatory statutory field is missing or empty.`;
    }

    return {
      ...updatedRule,
      rule_parameters: fallbackParams,
    };
  });
}

export function getStoredDynamicRules(): FSSAIRuleRecord[] {
  // Try sync localStorage read if available
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        inMemoryRulesCache = sanitizeAndFillRuleParameters(parsed);
        return inMemoryRulesCache;
      }
    }
  } catch {
    // Ignore localStorage errors and use in-memory / IndexedDB cache
  }

  return inMemoryRulesCache;
}

export function saveStoredDynamicRules(rules: FSSAIRuleRecord[]): void {
  const sanitized = sanitizeAndFillRuleParameters(rules);
  inMemoryRulesCache = sanitized;

  // Clear is_cleared flag if rules exist
  if (sanitized.length > 0) {
    idbSet(IS_CLEARED_KEY, false);
    try {
      localStorage.removeItem(IS_CLEARED_KEY);
    } catch {}
  } else {
    idbSet(IS_CLEARED_KEY, true);
    try {
      localStorage.setItem(IS_CLEARED_KEY, 'true');
    } catch {}
  }

  // Save to IndexedDB asynchronously (no 5MB quota restriction)
  idbSet(LOCAL_STORAGE_KEY, sanitized);

  // Best effort sync save to localStorage (if under 5MB)
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore localStorage quota exceeded errors since IndexedDB holds full data
  }
}

export function toggleRuleActiveState(rule_id: string): FSSAIRuleRecord[] {
  const current = getStoredDynamicRules();
  let newState: boolean | undefined;
  const updated = current.map((r) => {
    if (isRuleMatch(r, rule_id)) {
      newState = !r.is_active;
      return { ...r, is_active: newState };
    }
    return r;
  });
  saveStoredDynamicRules(updated);

  recordAuditChange({
    entityType: 'RULE',
    action: 'TOGGLE',
    entityId: rule_id,
    summary: `Rule ${rule_id} toggled to ${newState ? 'ACTIVE' : 'INACTIVE'}`,
    newValue: { is_active: newState },
  });

  return updated;
}

export function addOrUpdateDynamicRule(updatedRule: FSSAIRuleRecord, targetKeyOrId?: string): FSSAIRuleRecord[] {
  const current = getStoredDynamicRules();
  const existingIdx = current.findIndex((r) =>
    targetKeyOrId ? isRuleMatch(r, targetKeyOrId) : isRuleMatch(r, updatedRule)
  );
  let updated: FSSAIRuleRecord[];
  const isCreate = existingIdx < 0;
  const ruleId = updatedRule.original_rule_id || updatedRule.provisional_rule_id || updatedRule.rule_id || 'RULE';

  if (!isCreate) {
    const previous = current[existingIdx];
    updated = [...current];
    updated[existingIdx] = updatedRule;
    recordAuditChange({
      entityType: 'RULE',
      action: 'UPDATE',
      entityId: ruleId,
      summary: `Updated Rule ${ruleId} (${updatedRule.module_id || 'Module'} · ${updatedRule.severity || 'Severity'})`,
      details: updatedRule.what_should_be_there || updatedRule.validation_check,
      previousValue: previous,
      newValue: updatedRule,
    });
  } else {
    updated = [updatedRule, ...current];
    recordAuditChange({
      entityType: 'RULE',
      action: 'CREATE',
      entityId: ruleId,
      summary: `Created new Rule ${ruleId} (${updatedRule.module_id || 'Module'})`,
      details: updatedRule.what_should_be_there || updatedRule.validation_check,
      newValue: updatedRule,
    });
  }

  saveStoredDynamicRules(updated);
  return updated;
}

export function deleteDynamicRule(rule_id: string): FSSAIRuleRecord[] {
  const current = getStoredDynamicRules();
  const previous = current.find((r) => isRuleMatch(r, rule_id));
  const updated = current.filter((r) => !isRuleMatch(r, rule_id));
  saveStoredDynamicRules(updated);

  recordAuditChange({
    entityType: 'RULE',
    action: 'DELETE',
    entityId: rule_id,
    summary: `Deleted Rule ${rule_id}`,
    previousValue: previous,
  });

  return updated;
}

export function clearAllStoredRules(): FSSAIRuleRecord[] {
  saveStoredDynamicRules([]);
  recordAuditChange({
    entityType: 'DATABASE',
    action: 'CLEAR',
    entityId: 'RULES_DB',
    summary: `Cleared all rules from rules database`,
  });
  return [];
}

export function resetToDefaultCatalog(): FSSAIRuleRecord[] {
  const catalog = (masterDb.rules as unknown as FSSAIRuleRecord[]) || [];
  saveStoredDynamicRules(catalog);
  return catalog;
}
