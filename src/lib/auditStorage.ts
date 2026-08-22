/**
 * Comprehensive Persistent Cloud Storage & Audit Database Layer
 * All audited product payloads, compliance reports, and R&D recipe formulations
 * are stored DIRECTLY in Google Cloud Firestore in real time.
 * No localStorage / sessionStorage persistence used.
 */

import { FSSAILabelAuditPayload, AuditReportResponse } from '../types/fssaiAudit';
import { RecipeState, CalculatedNutritionPer100g } from '../types/formulation';
import { db, hasRealFirebaseConfig, getWorkspaceActiveSession } from './firebase';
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
  createdByEmail?: string;
  createdByName?: string;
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
  createdByEmail?: string;
  createdByName?: string;
}

// In-memory runtime state for immediate responsiveness
let inMemoryAuditRecords: SavedAuditRecord[] = [];
let inMemoryRecipeRecords: SavedRecipeRecord[] = [];

// ─────────────────────────────────────────────────────────────────────────────
// 1. LABELMATE CLOUD AUDIT DATABASE OPERATIONS
// ─────────────────────────────────────────────────────────────────────────────

export function getSavedAuditRecords(): SavedAuditRecord[] {
  return inMemoryAuditRecords;
}

export async function fetchAuditRecordsFromCloud(): Promise<SavedAuditRecord[]> {
  if (!hasRealFirebaseConfig) return inMemoryAuditRecords;
  try {
    const q = query(collection(db, 'saved_audits'));
    const snap = await getDocs(q);
    const remote: SavedAuditRecord[] = [];
    snap.forEach((d) => remote.push(d.data() as SavedAuditRecord));
    remote.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
    inMemoryAuditRecords = remote;
    return remote;
  } catch (err) {
    console.warn('Error fetching audits from Firestore:', err);
    return inMemoryAuditRecords;
  }
}

export function subscribeToAuditRecords(onUpdate: (audits: SavedAuditRecord[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(inMemoryAuditRecords);
    return () => {};
  }
  try {
    const q = query(collection(db, 'saved_audits'));
    return onSnapshot(
      q,
      (snapshot) => {
        const remote: SavedAuditRecord[] = [];
        snapshot.forEach((docSnap) => {
          remote.push(docSnap.data() as SavedAuditRecord);
        });
        remote.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
        inMemoryAuditRecords = remote;
        onUpdate(remote);
      },
      (err) => {
        console.warn('Audit records cloud snapshot notice:', err);
        onUpdate(inMemoryAuditRecords);
      }
    );
  } catch (err) {
    onUpdate(inMemoryAuditRecords);
    return () => {};
  }
}

export async function saveAuditRecord(
  payload: FSSAILabelAuditPayload,
  report: AuditReportResponse
): Promise<SavedAuditRecord> {
  const prodName = (payload.product_metadata?.product_name || 'Untitled Formulation').trim();
  const session = getWorkspaceActiveSession();
  
  // Find if product already has a record in memory to preserve ID
  const existingIdx = inMemoryAuditRecords.findIndex(
    (r) => r.productName.toLowerCase() === prodName.toLowerCase()
  );

  const id = existingIdx >= 0
    ? inMemoryAuditRecords[existingIdx].id
    : `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const newRecord: SavedAuditRecord = {
    id,
    timestamp: new Date().toISOString(),
    productName: prodName,
    category: payload.product_metadata?.category || 'General Food',
    fcsCategoryCode: payload.product_metadata?.fcs_category_code || '01.0',
    complianceScore: report.audit_summary.compliance_score_percentage,
    overallStatus: report.audit_summary.overall_status,
    violationsCount: report.audit_summary.failed_rules,
    payload,
    report,
    createdByEmail: session?.email || 'team@labelmate.io',
    createdByName: session?.name || 'Regulatory Specialist',
  };

  // Update in-memory
  if (existingIdx >= 0) {
    inMemoryAuditRecords = [newRecord, ...inMemoryAuditRecords.filter((_, i) => i !== existingIdx)];
  } else {
    inMemoryAuditRecords = [newRecord, ...inMemoryAuditRecords];
  }

  // Push directly to Cloud Firestore
  if (hasRealFirebaseConfig) {
    try {
      const docRef = doc(db, 'saved_audits', id);
      await setDoc(docRef, newRecord, { merge: true });
    } catch (err) {
      console.error('Failed to sync audit record to Firestore:', err);
    }
  }

  return newRecord;
}

export async function deleteAuditRecord(id: string): Promise<SavedAuditRecord[]> {
  inMemoryAuditRecords = inMemoryAuditRecords.filter((r) => r.id !== id);

  if (hasRealFirebaseConfig) {
    try {
      await deleteDoc(doc(db, 'saved_audits', id));
    } catch (err) {
      console.error('Failed to delete audit record from Firestore:', err);
    }
  }

  return inMemoryAuditRecords;
}

export async function clearAllAuditRecords(): Promise<void> {
  const current = [...inMemoryAuditRecords];
  inMemoryAuditRecords = [];

  if (hasRealFirebaseConfig) {
    try {
      const batch = writeBatch(db);
      current.forEach((r) => {
        batch.delete(doc(db, 'saved_audits', r.id));
      });
      await batch.commit();
    } catch (err) {
      console.error('Failed to clear audit records on Firestore:', err);
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. RECIPEMATE CLOUD FORMULATION DATABASE OPERATIONS
// ─────────────────────────────────────────────────────────────────────────────

export function getSavedRecipeRecords(): SavedRecipeRecord[] {
  return inMemoryRecipeRecords;
}

export async function fetchRecipeRecordsFromCloud(): Promise<SavedRecipeRecord[]> {
  if (!hasRealFirebaseConfig) return inMemoryRecipeRecords;
  try {
    const q = query(collection(db, 'saved_recipes'));
    const snap = await getDocs(q);
    const remote: SavedRecipeRecord[] = [];
    snap.forEach((d) => remote.push(d.data() as SavedRecipeRecord));
    remote.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
    inMemoryRecipeRecords = remote;
    return remote;
  } catch (err) {
    console.warn('Error fetching recipes from Firestore:', err);
    return inMemoryRecipeRecords;
  }
}

export function subscribeToRecipeRecords(onUpdate: (recipes: SavedRecipeRecord[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(inMemoryRecipeRecords);
    return () => {};
  }
  try {
    const q = query(collection(db, 'saved_recipes'));
    return onSnapshot(
      q,
      (snapshot) => {
        const remote: SavedRecipeRecord[] = [];
        snapshot.forEach((docSnap) => {
          remote.push(docSnap.data() as SavedRecipeRecord);
        });
        remote.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
        inMemoryRecipeRecords = remote;
        onUpdate(remote);
      },
      (err) => {
        console.warn('Recipe records cloud snapshot notice:', err);
        onUpdate(inMemoryRecipeRecords);
      }
    );
  } catch (err) {
    onUpdate(inMemoryRecipeRecords);
    return () => {};
  }
}

export async function saveRecipeRecord(
  recipe: RecipeState,
  nutrition: CalculatedNutritionPer100g
): Promise<SavedRecipeRecord> {
  const recipeName = (recipe.name || 'Untitled Recipe Formulation').trim();
  const session = getWorkspaceActiveSession();
  
  const existingIndex = inMemoryRecipeRecords.findIndex(
    (r) => (recipe.id && r.id === recipe.id) || r.name.toLowerCase() === recipeName.toLowerCase()
  );

  const id = existingIndex >= 0
    ? inMemoryRecipeRecords[existingIndex].id
    : (recipe.id && !recipe.id.startsWith('rec_manual_') ? recipe.id : `recipe_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`);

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
    createdByEmail: session?.email || 'team@recipemate.io',
    createdByName: session?.name || 'R&D Formulation Engineer',
  };

  if (existingIndex >= 0) {
    inMemoryRecipeRecords = [newRecord, ...inMemoryRecipeRecords.filter((_, idx) => idx !== existingIndex)];
  } else {
    inMemoryRecipeRecords = [newRecord, ...inMemoryRecipeRecords];
  }

  // Push directly to Cloud Firestore
  if (hasRealFirebaseConfig) {
    try {
      const docRef = doc(db, 'saved_recipes', id);
      await setDoc(docRef, newRecord, { merge: true });
    } catch (err) {
      console.error('Failed to sync recipe record to Firestore:', err);
    }
  }

  return newRecord;
}

export async function deleteRecipeRecord(id: string): Promise<SavedRecipeRecord[]> {
  inMemoryRecipeRecords = inMemoryRecipeRecords.filter((r) => r.id !== id);

  if (hasRealFirebaseConfig) {
    try {
      await deleteDoc(doc(db, 'saved_recipes', id));
    } catch (err) {
      console.error('Failed to delete recipe record from Firestore:', err);
    }
  }

  return inMemoryRecipeRecords;
}

export async function clearAllRecipeRecords(): Promise<void> {
  const current = [...inMemoryRecipeRecords];
  inMemoryRecipeRecords = [];

  if (hasRealFirebaseConfig) {
    try {
      const batch = writeBatch(db);
      current.forEach((r) => {
        batch.delete(doc(db, 'saved_recipes', r.id));
      });
      await batch.commit();
    } catch (err) {
      console.error('Failed to clear recipe records on Firestore:', err);
    }
  }
}
