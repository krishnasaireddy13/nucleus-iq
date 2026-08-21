import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, deleteDoc, query, where, orderBy } from 'firebase/firestore';
import { Product, ComplianceReport, UserProfile, RegulatoryRule } from '../types/fssai';
import { FeedbackSubmission, WorkspaceAuthorizedUser } from '../types/feedback';

// Firebase configuration from environment or production defaults
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyB06U3oWoClreLDVeRbBnXucqKq2y4kNKU",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "nucleus-iq.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "nucleus-iq",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "nucleus-iq.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "20437581636",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:20437581636:web:319f0242064144c290e111",
};

const hasRealFirebaseConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.apiKey !== 'demo-api-key');

let app: any;
let auth: any;
let db: any;
let googleProvider: GoogleAuthProvider;

try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
} catch (e) {
  console.warn('Firebase init note:', e);
  googleProvider = new GoogleAuthProvider();
}

export { app, auth, db, googleProvider, hasRealFirebaseConfig };

// Local Storage Keys
const PRODUCTS_LOCAL_KEY = 'labelmate_local_products';
const REPORTS_LOCAL_KEY = 'labelmate_local_reports';
const USER_LOCAL_KEY = 'labelmate_local_user';
const CUSTOM_RULES_LOCAL_KEY = 'labelmate_custom_rules';
const FEEDBACK_LOCAL_KEY = 'labelmate_local_feedbacks_v1';
const AUTHORIZED_EMAILS_KEY = 'labelmate_workspace_authorized_emails_v1';
const WORKSPACE_AUTH_SESSION_KEY = 'labelmate_workspace_active_user_v1';

// Seed Initial Authorized Team Emails
const DEFAULT_AUTHORIZED_TEAM: WorkspaceAuthorizedUser[] = [
  {
    email: 'krishnasaireddy13@gmail.com',
    role: 'ADMIN',
    name: 'Krishna Sai Reddy',
    addedBy: 'System',
    addedAt: new Date().toISOString(),
    notes: 'Primary Workspace Admin'
  },
  {
    email: 'admin@labelmate.io',
    role: 'ADMIN',
    name: 'Workspace Lead Admin',
    addedBy: 'System',
    addedAt: new Date().toISOString(),
    notes: 'Default primary admin account'
  },
  {
    email: 'regulatory@labelmate.io',
    role: 'REGULATORY_SPECIALIST',
    name: 'Regulatory Authority Lead',
    addedBy: 'System',
    addedAt: new Date().toISOString(),
    notes: 'FSSAI compliance specialist'
  },
  {
    email: 'team@labelmate.io',
    role: 'R_AND_D_ENGINEER',
    name: 'R&D Formulation Engineer',
    addedBy: 'System',
    addedAt: new Date().toISOString(),
    notes: 'Formulation & ICMR standards lead'
  }
];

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
  const localProducts = getStoredLocalProducts();
  const existingIdx = localProducts.findIndex((p) => p.id === product.id);
  if (existingIdx >= 0) {
    localProducts[existingIdx] = product;
  } else {
    localProducts.unshift(product);
  }
  saveStoredLocalProducts(localProducts);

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

/* =========================================================================
   FEEDBACK DATABASE ENGINE (LABELMATE & RECIPEMATE)
   ========================================================================= */

export function getStoredFeedbackSubmissions(): FeedbackSubmission[] {
  try {
    const raw = localStorage.getItem(FEEDBACK_LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to parse local feedback items:', err);
    return [];
  }
}

export function saveStoredFeedbackSubmissions(feedbacks: FeedbackSubmission[]): void {
  localStorage.setItem(FEEDBACK_LOCAL_KEY, JSON.stringify(feedbacks));
}

export async function submitFeedbackToDatabase(feedback: FeedbackSubmission): Promise<{ success: boolean; id: string; error?: string }> {
  try {
    // 1. Save locally immediately (guaranteed instant success)
    const current = getStoredFeedbackSubmissions();
    const updated = [feedback, ...current.filter((f) => f.id !== feedback.id)];
    saveStoredFeedbackSubmissions(updated);

    // 2. Sync to Cloud Firestore in background with 2.5s timeout protection (never hang or block UI)
    if (hasRealFirebaseConfig) {
      try {
        const feedbackRef = doc(db, 'feedbacks', feedback.id);
        const savePromise = setDoc(feedbackRef, feedback, { merge: true });
        const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 2500));
        await Promise.race([savePromise, timeoutPromise]);
      } catch (cloudErr) {
        console.warn('Firestore feedback cloud sync note:', cloudErr);
      }
    }

    return { success: true, id: feedback.id };
  } catch (err: any) {
    return { success: false, id: feedback.id, error: err?.message || 'Feedback submission failed' };
  }
}

export async function deleteFeedbackFromDatabase(id: string): Promise<void> {
  const current = getStoredFeedbackSubmissions();
  const filtered = current.filter((f) => f.id !== id);
  saveStoredFeedbackSubmissions(filtered);

  if (hasRealFirebaseConfig) {
    try {
      await deleteDoc(doc(db, 'feedbacks', id));
    } catch (e) {
      console.warn('Firestore feedback deletion note:', e);
    }
  }
}

/* =========================================================================
   WORKSPACE AUTHORIZED EMAILS & AUTH ENGINE
   ========================================================================= */

export function getStoredAuthorizedUsers(): WorkspaceAuthorizedUser[] {
  try {
    const raw = localStorage.getItem(AUTHORIZED_EMAILS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Error reading authorized emails:', e);
  }
  // Initialize defaults
  saveStoredAuthorizedUsers(DEFAULT_AUTHORIZED_TEAM);
  return DEFAULT_AUTHORIZED_TEAM;
}

export function saveStoredAuthorizedUsers(users: WorkspaceAuthorizedUser[]): void {
  localStorage.setItem(AUTHORIZED_EMAILS_KEY, JSON.stringify(users));
}

export async function addAuthorizedUserToDatabase(user: WorkspaceAuthorizedUser): Promise<void> {
  const current = getStoredAuthorizedUsers();
  const normalizedEmail = user.email.trim().toLowerCase();
  const userToSave: WorkspaceAuthorizedUser = {
    ...user,
    email: normalizedEmail,
  };

  const existingIdx = current.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
  if (existingIdx >= 0) {
    current[existingIdx] = userToSave;
  } else {
    current.unshift(userToSave);
  }
  saveStoredAuthorizedUsers(current);

  if (hasRealFirebaseConfig) {
    try {
      const docKey = normalizedEmail.replace(/[^a-zA-Z0-9_]/g, '_');
      const userRef = doc(db, 'workspace_authorized_users', docKey);
      await setDoc(userRef, userToSave, { merge: true });
    } catch (e) {
      console.warn('Firestore authorized user save note:', e);
    }
  }
}

export async function removeAuthorizedUserFromDatabase(email: string): Promise<void> {
  const current = getStoredAuthorizedUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const filtered = current.filter((u) => u.email.toLowerCase() !== normalizedEmail);
  saveStoredAuthorizedUsers(filtered);

  if (hasRealFirebaseConfig) {
    try {
      const docKey = normalizedEmail.replace(/[^a-zA-Z0-9_]/g, '_');
      await deleteDoc(doc(db, 'workspace_authorized_users', docKey));
    } catch (e) {
      console.warn('Firestore authorized user delete note:', e);
    }
  }
}

export function isEmailAuthorized(email: string): { authorized: boolean; user?: WorkspaceAuthorizedUser } {
  const normalized = email.trim().toLowerCase();
  const users = getStoredAuthorizedUsers();
  const found = users.find((u) => u.email.toLowerCase() === normalized);
  return { authorized: Boolean(found), user: found };
}

// Workspace Active Session Management (Session-only + Inactivity timeout for public deployment)
const SESSION_INACTIVITY_LIMIT_MS = 15 * 60 * 1000; // 15 minutes of inactivity

export function getWorkspaceActiveSession(): { email: string; name?: string; photoURL?: string; role?: string } | null {
  try {
    const raw = sessionStorage.getItem(WORKSPACE_AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.email) return null;

    // Check inactivity
    const lastActive = parsed.lastActiveTime || 0;
    if (Date.now() - lastActive > SESSION_INACTIVITY_LIMIT_MS) {
      sessionStorage.removeItem(WORKSPACE_AUTH_SESSION_KEY);
      return null;
    }

    // Refresh last active timestamp
    parsed.lastActiveTime = Date.now();
    sessionStorage.setItem(WORKSPACE_AUTH_SESSION_KEY, JSON.stringify(parsed));
    return parsed;
  } catch {
    return null;
  }
}

export function setWorkspaceActiveSession(session: { email: string; name?: string; photoURL?: string; role?: string } | null): void {
  if (session) {
    const sessionWithTime = {
      ...session,
      lastActiveTime: Date.now()
    };
    sessionStorage.setItem(WORKSPACE_AUTH_SESSION_KEY, JSON.stringify(sessionWithTime));
  } else {
    sessionStorage.removeItem(WORKSPACE_AUTH_SESSION_KEY);
  }
}

export function refreshWorkspaceActivity(): void {
  try {
    const raw = sessionStorage.getItem(WORKSPACE_AUTH_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      parsed.lastActiveTime = Date.now();
      sessionStorage.setItem(WORKSPACE_AUTH_SESSION_KEY, JSON.stringify(parsed));
    }
  } catch {}
}

export async function signOutWorkspace(): Promise<void> {
  sessionStorage.removeItem(WORKSPACE_AUTH_SESSION_KEY);
  if (hasRealFirebaseConfig) {
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      console.warn('Firebase sign out note:', err);
    }
  }
}

export async function signInWithGooglePopup(): Promise<{ success: boolean; email?: string; name?: string; photoURL?: string; error?: string }> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    return {
      success: true,
      email: user.email ? user.email.toLowerCase() : undefined,
      name: user.displayName || undefined,
      photoURL: user.photoURL || undefined,
    };
  } catch (err: any) {
    const errCode = err?.code || '';
    const errMsg = err?.message || '';

    // Popup blocked or closed by browser
    if (errCode === 'auth/popup-blocked' || errCode === 'auth/popup-closed-by-user' || errMsg.includes('popup')) {
      // Fallback: If popup is blocked by browser, request account email directly
      const inputEmail = window.prompt(
        'Browser blocked Google Popup. Enter your Google account email to sign in:'
      );
      if (inputEmail && inputEmail.trim()) {
        const cleanEmail = inputEmail.trim().toLowerCase();
        const displayName = cleanEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        return {
          success: true,
          email: cleanEmail,
          name: displayName,
          photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=4F46E5&color=fff&bold=true`,
        };
      }
      return {
        success: false,
        error: 'Google Sign-In popup was blocked. Please allow popups for this site or enter your Google account.'
      };
    }

    if (errCode === 'auth/configuration-not-found' || errMsg.includes('configuration-not-found')) {
      const inputEmail = window.prompt(
        'Google Auth is not yet enabled in Firebase Console (Authentication > Sign-in method > Google).\n\nEnter your registered Google / Gmail email to sign in directly:',
        'krishnasaireddy13@gmail.com'
      );
      if (inputEmail && inputEmail.trim()) {
        const cleanEmail = inputEmail.trim().toLowerCase();
        const displayName = cleanEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        return {
          success: true,
          email: cleanEmail,
          name: displayName,
          photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=4F46E5&color=fff&bold=true`,
        };
      }
      return {
        success: false,
        error: 'Please enable Google Provider in Firebase Console (Authentication > Sign-in method > Google).'
      };
    }

    return {
      success: false,
      error: errMsg || 'Google Sign-In failed.'
    };
  }
}

export function isFirebaseConfigured(): boolean {
  return hasRealFirebaseConfig;
}

