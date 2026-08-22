import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  orderBy,
  writeBatch,
  onSnapshot
} from 'firebase/firestore';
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

// In-memory runtime state — no localStorage or sessionStorage
let inMemoryCustomRules: RegulatoryRule[] = [];
let inMemoryProducts: Product[] = [];
let inMemoryReports: ComplianceReport[] = [];
let inMemoryUser: UserProfile | null = null;
let inMemoryFeedbacks: FeedbackSubmission[] = [];
let inMemoryAuthorizedTeam: WorkspaceAuthorizedUser[] = [];
let inMemoryActiveSession: { email: string; name?: string; photoURL?: string; role?: string; lastActiveTime?: number } | null = null;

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
  return inMemoryCustomRules;
}

export function saveStoredCustomRules(rules: RegulatoryRule[]): void {
  inMemoryCustomRules = rules;
  if (hasRealFirebaseConfig) {
    try {
      rules.forEach(async (rule) => {
        const ruleRef = doc(db, 'rules', rule.ruleCode);
        await setDoc(ruleRef, rule, { merge: true });
      });
    } catch (err) {
      console.warn('Firestore rules sync notice:', err);
    }
  }
}

export function getStoredLocalProducts(): Product[] {
  return inMemoryProducts;
}

export function saveStoredLocalProducts(products: Product[]): void {
  inMemoryProducts = products;
}

export function getStoredLocalReports(): ComplianceReport[] {
  return inMemoryReports;
}

export function saveStoredLocalReports(reports: ComplianceReport[]): void {
  inMemoryReports = reports;
}

export function getStoredLocalUser(): UserProfile | null {
  return inMemoryUser;
}

export function saveStoredLocalUser(user: UserProfile): void {
  inMemoryUser = user;
}

/**
 * Service to sync product formulations directly to Firestore
 */
export async function saveProductToDatabase(product: Product): Promise<void> {
  const existingIdx = inMemoryProducts.findIndex((p) => p.id === product.id);
  if (existingIdx >= 0) {
    inMemoryProducts[existingIdx] = product;
  } else {
    inMemoryProducts.unshift(product);
  }

  if (hasRealFirebaseConfig) {
    try {
      const productRef = doc(db, 'products', product.id);
      await setDoc(productRef, product, { merge: true });
    } catch (err) {
      console.warn('Firestore product sync note:', err);
    }
  }
}

/**
 * Service to sync compliance report directly to Firestore
 */
export async function saveReportToDatabase(report: ComplianceReport): Promise<void> {
  const existingIdx = inMemoryReports.findIndex((r) => r.id === report.id);
  if (existingIdx >= 0) {
    inMemoryReports[existingIdx] = report;
  } else {
    inMemoryReports.unshift(report);
  }

  if (hasRealFirebaseConfig) {
    try {
      const reportRef = doc(db, 'compliance_reports', report.id);
      await setDoc(reportRef, report, { merge: true });
    } catch (err) {
      console.warn('Firestore report sync note:', err);
    }
  }
}

/* =========================================================================
   FEEDBACK CLOUD DATABASE ENGINE (LABELMATE & RECIPEMATE)
   ========================================================================= */

export function getStoredFeedbackSubmissions(): FeedbackSubmission[] {
  return inMemoryFeedbacks;
}

export function saveStoredFeedbackSubmissions(feedbacks: FeedbackSubmission[]): void {
  inMemoryFeedbacks = feedbacks;
}

export async function loadFeedbacksFromFirestore(): Promise<FeedbackSubmission[]> {
  if (!hasRealFirebaseConfig) return inMemoryFeedbacks;
  try {
    const snap = await getDocs(collection(db, 'feedbacks'));
    const remote: FeedbackSubmission[] = [];
    snap.forEach((d) => remote.push(d.data() as FeedbackSubmission));
    remote.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    inMemoryFeedbacks = remote;
    return remote;
  } catch (e) {
    console.warn('Load feedbacks from firestore note:', e);
    return inMemoryFeedbacks;
  }
}

export function subscribeToFeedbacks(onUpdate: (feedbacks: FeedbackSubmission[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(inMemoryFeedbacks);
    return () => {};
  }
  try {
    const q = query(collection(db, 'feedbacks'));
    return onSnapshot(q, (snapshot) => {
      const remote: FeedbackSubmission[] = [];
      snapshot.forEach((docSnap) => {
        remote.push(docSnap.data() as FeedbackSubmission);
      });
      remote.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      inMemoryFeedbacks = remote;
      onUpdate(remote);
    }, (err) => {
      console.warn('Feedbacks snapshot note:', err);
      onUpdate(inMemoryFeedbacks);
    });
  } catch (err) {
    onUpdate(inMemoryFeedbacks);
    return () => {};
  }
}

export async function submitFeedbackToDatabase(feedback: FeedbackSubmission): Promise<{ success: boolean; id: string; error?: string }> {
  try {
    if (hasRealFirebaseConfig) {
      const feedbackRef = doc(db, 'feedbacks', feedback.id);
      await setDoc(feedbackRef, feedback, { merge: true });
    }

    inMemoryFeedbacks = [feedback, ...inMemoryFeedbacks.filter((f) => f.id !== feedback.id)];
    return { success: true, id: feedback.id };
  } catch (err: any) {
    return { success: false, id: feedback.id, error: err?.message || 'Feedback submission failed' };
  }
}

export async function deleteFeedbackFromDatabase(id: string): Promise<void> {
  if (hasRealFirebaseConfig) {
    try {
      await deleteDoc(doc(db, 'feedbacks', id));
    } catch (e) {
      console.warn('Firestore feedback deletion note:', e);
    }
  }

  inMemoryFeedbacks = inMemoryFeedbacks.filter((f) => f.id !== id);
}

export function subscribeToAuthorizedUsers(onUpdate: (users: WorkspaceAuthorizedUser[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(getStoredAuthorizedUsers());
    return () => {};
  }
  try {
    const q = query(collection(db, 'workspace_authorized_users'));
    return onSnapshot(q, async (snapshot) => {
      if (!snapshot.empty) {
        const remote: WorkspaceAuthorizedUser[] = [];
        snapshot.forEach((docSnap) => {
          remote.push(docSnap.data() as WorkspaceAuthorizedUser);
        });
        inMemoryAuthorizedTeam = remote;
        onUpdate(remote);
      } else {
        await _seedDefaultUsersToFirestore();
        inMemoryAuthorizedTeam = DEFAULT_AUTHORIZED_TEAM;
        onUpdate(DEFAULT_AUTHORIZED_TEAM);
      }
    }, (err) => {
      console.warn('Authorized users snapshot note:', err);
      onUpdate(getStoredAuthorizedUsers());
    });
  } catch (err) {
    onUpdate(getStoredAuthorizedUsers());
    return () => {};
  }
}

/* =========================================================================
   WORKSPACE AUTHORIZED EMAILS & AUTH ENGINE (ALL FIRESTORE PRIMARY)
   ========================================================================= */

export async function loadAuthorizedUsersFromFirestore(): Promise<WorkspaceAuthorizedUser[]> {
  if (!hasRealFirebaseConfig) {
    return inMemoryAuthorizedTeam.length > 0 ? inMemoryAuthorizedTeam : DEFAULT_AUTHORIZED_TEAM;
  }
  try {
    const snap = await getDocs(collection(db, 'workspace_authorized_users'));
    if (!snap.empty) {
      const remote: WorkspaceAuthorizedUser[] = [];
      snap.forEach((d) => remote.push(d.data() as WorkspaceAuthorizedUser));
      inMemoryAuthorizedTeam = remote;
      return remote;
    }
    await _seedDefaultUsersToFirestore();
    inMemoryAuthorizedTeam = DEFAULT_AUTHORIZED_TEAM;
    return DEFAULT_AUTHORIZED_TEAM;
  } catch (e) {
    console.warn('Firestore whitelist fetch note:', e);
    return inMemoryAuthorizedTeam.length > 0 ? inMemoryAuthorizedTeam : DEFAULT_AUTHORIZED_TEAM;
  }
}

export function getStoredAuthorizedUsers(): WorkspaceAuthorizedUser[] {
  return inMemoryAuthorizedTeam.length > 0 ? inMemoryAuthorizedTeam : DEFAULT_AUTHORIZED_TEAM;
}

export function saveStoredAuthorizedUsers(users: WorkspaceAuthorizedUser[]): void {
  inMemoryAuthorizedTeam = users;
}

async function _seedDefaultUsersToFirestore(): Promise<void> {
  if (!hasRealFirebaseConfig) return;
  try {
    const batch = writeBatch(db);
    DEFAULT_AUTHORIZED_TEAM.forEach((u) => {
      const docKey = u.email.replace(/[^a-zA-Z0-9_]/g, '_');
      batch.set(doc(db, 'workspace_authorized_users', docKey), u, { merge: true });
    });
    await batch.commit();
  } catch (e) {
    console.warn('Default user seed to Firestore note:', e);
  }
}

export async function addAuthorizedUserToDatabase(
  user: WorkspaceAuthorizedUser
): Promise<{ success: boolean; error?: string }> {
  const normalizedEmail = user.email.trim().toLowerCase();
  const userToSave: WorkspaceAuthorizedUser = {
    email: normalizedEmail,
    name: user.name || normalizedEmail.split('@')[0],
    role: user.role || 'REGULATORY_SPECIALIST',
    addedBy: user.addedBy || 'Admin',
    addedAt: user.addedAt || new Date().toISOString(),
    notes: user.notes ? user.notes.trim() : '',
  };

  try {
    if (hasRealFirebaseConfig) {
      const docKey = normalizedEmail.replace(/[^a-zA-Z0-9_]/g, '_');
      // Create clean payload with zero undefined fields for Firestore
      const cleanPayload = Object.fromEntries(
        Object.entries(userToSave).filter(([_, v]) => v !== undefined)
      );
      await setDoc(doc(db, 'workspace_authorized_users', docKey), cleanPayload, { merge: true });
    }

    inMemoryAuthorizedTeam = [
      userToSave,
      ...inMemoryAuthorizedTeam.filter((u) => u.email.toLowerCase() !== normalizedEmail),
    ];
    return { success: true };
  } catch (err: any) {
    console.error('Firestore addAuthorizedUser error:', err);
    return { success: false, error: err?.message || 'Failed to save authorized user to Firebase' };
  }
}


export async function removeAuthorizedUserFromDatabase(
  email: string
): Promise<{ success: boolean; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  try {
    if (hasRealFirebaseConfig) {
      const docKey = normalizedEmail.replace(/[^a-zA-Z0-9_]/g, '_');
      await deleteDoc(doc(db, 'workspace_authorized_users', docKey));
    }

    inMemoryAuthorizedTeam = inMemoryAuthorizedTeam.filter((u) => u.email.toLowerCase() !== normalizedEmail);
    return { success: true };
  } catch (err: any) {
    console.error('Firestore removeAuthorizedUser error:', err);
    return { success: false, error: err?.message || 'Failed to remove authorized user from Firebase' };
  }
}


export async function isEmailAuthorized(
  email: string
): Promise<{ authorized: boolean; user?: WorkspaceAuthorizedUser }> {
  const normalized = email.trim().toLowerCase();
  const users = await loadAuthorizedUsersFromFirestore();
  const found = users.find((u) => u.email.toLowerCase() === normalized);
  return { authorized: Boolean(found), user: found };
}

// In-Memory Workspace Session
export function getWorkspaceActiveSession(): { email: string; name?: string; photoURL?: string; role?: string } | null {
  return inMemoryActiveSession;
}

export function setWorkspaceActiveSession(session: { email: string; name?: string; photoURL?: string; role?: string } | null): void {
  inMemoryActiveSession = session ? { ...session, lastActiveTime: Date.now() } : null;
}

export function refreshWorkspaceActivity(): void {
  if (inMemoryActiveSession) {
    inMemoryActiveSession.lastActiveTime = Date.now();
  }
}

export async function signOutWorkspace(): Promise<void> {
  inMemoryActiveSession = null;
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
    if (!user || !user.email) {
      return {
        success: false,
        error: 'Authentication failed: No verified Google email returned by OAuth provider.'
      };
    }

    const cleanEmail = user.email.toLowerCase().trim();
    
    // Strict Whitelist Authorization check against Firestore
    const authCheck = await isEmailAuthorized(cleanEmail);
    if (!authCheck.authorized) {
      // Immediately sign out unapproved account
      await firebaseSignOut(auth);
      return {
        success: false,
        error: `Access Denied: The account "${cleanEmail}" is not authorized on the workspace whitelist. Please contact the administrator.`
      };
    }

    return {
      success: true,
      email: cleanEmail,
      name: user.displayName || authCheck.user?.name || cleanEmail.split('@')[0],
      photoURL: user.photoURL || undefined,
    };
  } catch (err: any) {
    const errCode = err?.code || '';
    const errMsg = err?.message || '';

    if (errCode === 'auth/popup-closed-by-user') {
      return {
        success: false,
        error: 'Sign-in window closed by user.'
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
