import { FSSAIRule } from '../types/fssaiRule';
import masterDb from '../data/masterDatabase.json';

/**
 * Standard Granular FSSAI Rules Catalog (1,981 Active Regulatory Rules from LabelMate_Database_v2_CORRECTED.xlsx)
 */
export const INITIAL_97_FSSAI_RULES: FSSAIRule[] = (masterDb.rules as unknown as FSSAIRule[]) || [];

export function generateFull13FieldRulesCatalog(): FSSAIRule[] {
  return (masterDb.rules as unknown as FSSAIRule[]) || [];
}
