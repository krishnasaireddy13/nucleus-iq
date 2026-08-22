import { FSSAIRuleRecord } from '../types/fssaiRule';
import { recordAuditChange } from './changeLogStorage';
import masterDb from '../data/masterDatabase.json';
import { db, hasRealFirebaseConfig } from './firebase';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  writeBatch
} from 'firebase/firestore';

// In-memory cache initialized with master database catalog to guarantee immediate synchronous render
const defaultCatalog = sanitizeAndFillRuleParameters((masterDb.rules as unknown as FSSAIRuleRecord[]) || []);

let inMemoryRulesCache: FSSAIRuleRecord[] = defaultCatalog;
let isDbInitialized = false;

// Async background loader to sync with Firestore
export async function initRulesFromCloud(): Promise<void> {
  if (isDbInitialized || !hasRealFirebaseConfig) return;
  try {
    const q = query(collection(db, 'dynamic_rules'));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const remote: FSSAIRuleRecord[] = [];
      snap.forEach((d) => remote.push(d.data() as FSSAIRuleRecord));
      inMemoryRulesCache = sanitizeAndFillRuleParameters(remote);
    }
  } catch (err) {
    console.warn('Firestore initial rules load notice:', err);
  } finally {
    isDbInitialized = true;
  }
}

// Trigger background async load immediately on module load
if (typeof window !== 'undefined') {
  initRulesFromCloud();
}

/**
 * Real-time subscription to cloud rules
 */
export function subscribeToDynamicRules(onUpdate: (rules: FSSAIRuleRecord[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(inMemoryRulesCache);
    return () => {};
  }
  try {
    const q = query(collection(db, 'dynamic_rules'));
    return onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const remote: FSSAIRuleRecord[] = [];
          snapshot.forEach((docSnap) => {
            remote.push(docSnap.data() as FSSAIRuleRecord);
          });
          inMemoryRulesCache = sanitizeAndFillRuleParameters(remote);
          onUpdate(inMemoryRulesCache);
        } else {
          onUpdate(inMemoryRulesCache);
        }
      },
      (err) => {
        console.warn('Dynamic rules cloud snapshot notice:', err);
        onUpdate(inMemoryRulesCache);
      }
    );
  } catch (err) {
    onUpdate(inMemoryRulesCache);
    return () => {};
  }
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
  return inMemoryRulesCache;
}

export function saveStoredDynamicRules(rules: FSSAIRuleRecord[]): void {
  const sanitized = sanitizeAndFillRuleParameters(rules);
  inMemoryRulesCache = sanitized;

  // Sync to Cloud Firestore in batches if configured
  if (hasRealFirebaseConfig) {
    try {
      // Background sync custom/edited rules
      rules.forEach(async (r) => {
        const ruleId = r.original_rule_id || r.provisional_rule_id || r.rule_id || 'RULE';
        const docRef = doc(db, 'dynamic_rules', ruleId.replace(/[^a-zA-Z0-9_-]/g, '_'));
        await setDoc(docRef, r, { merge: true });
      });
    } catch (err) {
      console.warn('Failed to sync dynamic rules to Firestore:', err);
    }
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

  if (hasRealFirebaseConfig) {
    try {
      const docRef = doc(db, 'dynamic_rules', rule_id.replace(/[^a-zA-Z0-9_-]/g, '_'));
      deleteDoc(docRef).catch(console.warn);
    } catch (e) {
      console.warn('Failed to delete rule from Firestore:', e);
    }
  }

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
