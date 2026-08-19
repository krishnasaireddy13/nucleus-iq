import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { Product, ComplianceReport, UserProfile, RegulatoryRule } from '../types/fssai';

// Firebase configuration from environment or fallback
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'labelmate-demo.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'labelmate-demo',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'labelmate-demo.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1234567890',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:1234567890:web:1234567890',
};

const hasRealFirebaseConfig = Boolean(import.meta.env.VITE_FIREBASE_API_KEY);

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

// Local Storage Fallback Persistence Engine
const PRODUCTS_LOCAL_KEY = 'labelmate_local_products';
const REPORTS_LOCAL_KEY = 'labelmate_local_reports';
const USER_LOCAL_KEY = 'labelmate_local_user';
const CUSTOM_RULES_LOCAL_KEY = 'labelmate_custom_rules';

export function getStoredCustomRules(): RegulatoryRule[] {
  const data = localStorage.getItem(CUSTOM_RULES_LOCAL_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveStoredCustomRules(rules: RegulatoryRule[]): void {
  localStorage.setItem(CUSTOM_RULES_LOCAL_KEY, JSON.stringify(rules));
  
  if (hasRealFirebaseConfig) {
    try {
      rules.forEach(async (rule) => {
        const ruleRef = doc(db, 'rules', rule.ruleCode);
        await setDoc(ruleRef, rule, { merge: true });
      });
    } catch (err) {
      console.warn('Firestore rules sync failed, rules stored locally:', err);
    }
  }
}

export function getStoredLocalProducts(): Product[] {
  const data = localStorage.getItem(PRODUCTS_LOCAL_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveStoredLocalProducts(products: Product[]): void {
  localStorage.setItem(PRODUCTS_LOCAL_KEY, JSON.stringify(products));
}

export function getStoredLocalReports(): ComplianceReport[] {
  const data = localStorage.getItem(REPORTS_LOCAL_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveStoredLocalReports(reports: ComplianceReport[]): void {
  localStorage.setItem(REPORTS_LOCAL_KEY, JSON.stringify(reports));
}

export function getStoredLocalUser(): UserProfile | null {
  const data = localStorage.getItem(USER_LOCAL_KEY);
  return data ? JSON.parse(data) : null;
}

export function saveStoredLocalUser(user: UserProfile): void {
  localStorage.setItem(USER_LOCAL_KEY, JSON.stringify(user));
}

/**
 * Service to sync product formulations to Firestore & Local Storage
 */
export async function saveProductToDatabase(product: Product): Promise<void> {
  // Always update local storage for immediate offline responsiveness
  const localProducts = getStoredLocalProducts();
  const existingIdx = localProducts.findIndex((p) => p.id === product.id);
  if (existingIdx >= 0) {
    localProducts[existingIdx] = product;
  } else {
    localProducts.unshift(product);
  }
  saveStoredLocalProducts(localProducts);

  // If real Firebase configured, sync to Firestore
  if (hasRealFirebaseConfig) {
    try {
      const productRef = doc(db, 'products', product.id);
      await setDoc(productRef, product, { merge: true });
    } catch (err) {
      console.warn('Firestore sync failed, product stored locally:', err);
    }
  }
}

/**
 * Service to sync compliance report to Firestore & Local Storage
 */
export async function saveReportToDatabase(report: ComplianceReport): Promise<void> {
  const localReports = getStoredLocalReports();
  const existingIdx = localReports.findIndex((r) => r.id === report.id);
  if (existingIdx >= 0) {
    localReports[existingIdx] = report;
  } else {
    localReports.unshift(report);
  }
  saveStoredLocalReports(localReports);

  if (hasRealFirebaseConfig) {
    try {
      const reportRef = doc(db, 'compliance_reports', report.id);
      await setDoc(reportRef, report, { merge: true });
    } catch (err) {
      console.warn('Firestore report sync failed, stored locally:', err);
    }
  }
}

/**
 * Sync all local rules to Firestore cloud database.
 * Returns count of rules synced.
 */
export async function syncLocalRulesToCloud(): Promise<{ synced: number; error?: string }> {
  if (!hasRealFirebaseConfig) {
    return { synced: 0, error: 'Firebase not configured. Add VITE_FIREBASE_API_KEY to .env.' };
  }

  const rules = getStoredCustomRules();
  if (rules.length === 0) {
    return { synced: 0, error: 'No rules in local database to sync.' };
  }

  let synced = 0;
  try {
    for (const rule of rules) {
      const ruleRef = doc(db, 'rules', rule.ruleCode);
      await setDoc(ruleRef, rule, { merge: true });
      synced++;
    }
    return { synced };
  } catch (err: any) {
    return { synced, error: err?.message || 'Cloud sync failed.' };
  }
}

/**
 * Pull rules from Firestore cloud into local database.
 * Merges with existing local rules (cloud takes priority on conflicts).
 */
export async function pullCloudRulesToLocal(): Promise<{ pulled: number; error?: string }> {
  if (!hasRealFirebaseConfig) {
    return { pulled: 0, error: 'Firebase not configured. Add VITE_FIREBASE_API_KEY to .env.' };
  }

  try {
    const rulesSnapshot = await getDocs(collection(db, 'rules'));
    const cloudRules: RegulatoryRule[] = [];
    rulesSnapshot.forEach((docSnap) => {
      cloudRules.push(docSnap.data() as RegulatoryRule);
    });

    if (cloudRules.length === 0) {
      return { pulled: 0, error: 'No rules found in cloud database.' };
    }

    // Merge: cloud rules overwrite local duplicates
    const localRules = getStoredCustomRules();
    const merged = [...localRules];
    for (const cloudRule of cloudRules) {
      const idx = merged.findIndex((r) => r.ruleCode === cloudRule.ruleCode);
      if (idx >= 0) {
        merged[idx] = cloudRule;
      } else {
        merged.push(cloudRule);
      }
    }
    saveStoredCustomRules(merged);
    return { pulled: cloudRules.length };
  } catch (err: any) {
    return { pulled: 0, error: err?.message || 'Cloud pull failed.' };
  }
}

/**
 * Check if real Firebase is configured.
 */
export function isFirebaseConfigured(): boolean {
  return hasRealFirebaseConfig;
}
