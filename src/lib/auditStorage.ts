/**
 * Comprehensive Persistent Storage & Audit Database Layer
 * Stores audited product payloads, compliance reports, and R&D recipe formulations in IndexedDB / LocalStorage
 * with full deletion and retrieval capabilities for both LabelMate and RecipeMate.
 */

import { FSSAILabelAuditPayload, AuditReportResponse } from '../types/fssaiAudit';
import { RecipeState, CalculatedNutritionPer100g } from '../types/formulation';

export interface SavedAuditRecord {
  id: string;
  timestamp: string;
  productName: string;
  category: string;
  fcsCategoryCode?: string;
  complianceScore: number;
  overallStatus: string;
  violationsCount: number;
  payload: FSSAILabelAuditPayload;
  report: AuditReportResponse;
}

export interface SavedRecipeRecord {
  id: string;
  timestamp: string;
  name: string;
  fcsCategoryCode: string;
  fcsCategoryName: string;
  servingSize: number;
  isLiquid: boolean;
  totalCostINR: number;
  energyKcal: number;
  proteinG: number;
  recipe: RecipeState;
  nutrition: CalculatedNutritionPer100g;
}

const AUDIT_RECORDS_KEY = 'labelmate_saved_audit_records';
const RECIPE_RECORDS_KEY = 'recipemate_saved_recipe_records';

// ─────────────────────────────────────────────────────────────────────────────
// 1. LABELMATE AUDIT DATABASE OPERATIONS
// ─────────────────────────────────────────────────────────────────────────────

export function getSavedAuditRecords(): SavedAuditRecord[] {
  try {
    const raw = localStorage.getItem(AUDIT_RECORDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to load audit records:', err);
    return [];
  }
}

export function saveAuditRecord(payload: FSSAILabelAuditPayload, report: AuditReportResponse): SavedAuditRecord {
  const existing = getSavedAuditRecords();
  const prodName = (payload.product_metadata.product_name || 'Untitled Formulation').trim();
  
  // Find if this product already has a saved record
  const existingIdx = existing.findIndex(
    r => r.productName.toLowerCase() === prodName.toLowerCase()
  );

  const id = existingIdx >= 0 ? existing[existingIdx].id : `audit_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
  const newRecord: SavedAuditRecord = {
    id,
    timestamp: new Date().toISOString(),
    productName: prodName,
    category: payload.product_metadata.category || 'General Food',
    fcsCategoryCode: payload.product_metadata.fcs_category_code || '01.0',
    complianceScore: report.audit_summary.compliance_score_percentage,
    overallStatus: report.audit_summary.overall_status,
    violationsCount: report.audit_summary.failed_rules,
    payload,
    report,
  };

  let updated: SavedAuditRecord[];
  if (existingIdx >= 0) {
    // Replace existing entry and move to top
    updated = [newRecord, ...existing.filter((_, idx) => idx !== existingIdx)];
  } else {
    updated = [newRecord, ...existing];
  }

  localStorage.setItem(AUDIT_RECORDS_KEY, JSON.stringify(updated));
  return newRecord;
}

export function deleteAuditRecord(id: string): SavedAuditRecord[] {
  const existing = getSavedAuditRecords();
  const filtered = existing.filter((r) => r.id !== id);
  localStorage.setItem(AUDIT_RECORDS_KEY, JSON.stringify(filtered));
  return filtered;
}

export function clearAllAuditRecords(): void {
  localStorage.removeItem(AUDIT_RECORDS_KEY);
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. RECIPEMATE FORMULATION DATABASE OPERATIONS
// ─────────────────────────────────────────────────────────────────────────────

export function getSavedRecipeRecords(): SavedRecipeRecord[] {
  try {
    const raw = localStorage.getItem(RECIPE_RECORDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to load recipe records:', err);
    return [];
  }
}

export function saveRecipeRecord(recipe: RecipeState, nutrition: CalculatedNutritionPer100g): SavedRecipeRecord {
  const existing = getSavedRecipeRecords();
  const recipeName = (recipe.name || 'Untitled Recipe Formulation').trim();
  
  // Find if already exists by ID or exact recipe name
  const existingIndex = existing.findIndex(
    r => (recipe.id && r.id === recipe.id) || r.name.toLowerCase() === recipeName.toLowerCase()
  );

  const id = existingIndex >= 0 ? existing[existingIndex].id : (recipe.id && !recipe.id.startsWith('rec_manual_') ? recipe.id : `recipe_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`);
  
  const newRecord: SavedRecipeRecord = {
    id,
    timestamp: new Date().toISOString(),
    name: recipeName,
    fcsCategoryCode: recipe.fcsCategoryCode || '01.0',
    fcsCategoryName: recipe.fcsCategoryName || 'General',
    servingSize: recipe.servingSizeG || 100,
    isLiquid: recipe.isLiquid || false,
    totalCostINR: nutrition.batchCostINR,
    energyKcal: nutrition.energyKcal,
    proteinG: nutrition.proteinG,
    recipe: { ...recipe, id, name: recipeName },
    nutrition,
  };

  let updated: SavedRecipeRecord[];
  if (existingIndex >= 0) {
    // Replace existing entry and move to front
    updated = [newRecord, ...existing.filter((_, idx) => idx !== existingIndex)];
  } else {
    updated = [newRecord, ...existing];
  }

  localStorage.setItem(RECIPE_RECORDS_KEY, JSON.stringify(updated));
  return newRecord;
}

export function deleteRecipeRecord(id: string): SavedRecipeRecord[] {
  const existing = getSavedRecipeRecords();
  const filtered = existing.filter((r) => r.id !== id);
  localStorage.setItem(RECIPE_RECORDS_KEY, JSON.stringify(filtered));
  return filtered;
}

export function clearAllRecipeRecords(): void {
  localStorage.removeItem(RECIPE_RECORDS_KEY);
}
