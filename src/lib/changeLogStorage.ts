export interface AuditChangeLogEntry {
  id: string;
  timestamp: string;
  entityType: 'RULE' | 'ATTRIBUTE' | 'CATEGORY' | 'MODULE' | 'IMPORT' | 'DATABASE';
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'IMPORT' | 'CLEAR' | 'TOGGLE';
  entityId: string;
  summary: string;
  details?: string;
  previousValue?: any;
  newValue?: any;
  user?: string;
}

import masterDb from '../data/masterDatabase.json';

const CHANGE_LOG_STORAGE_KEY = 'NUCLEUS_IQ_AUDIT_CHANGE_LOG_V3';

const DEFAULT_INITIAL_LOGS: AuditChangeLogEntry[] = ((masterDb as any).changeLogs || []).map((cl: any, idx: number) => ({
  id: `LOG-EXCEL-${idx + 1}`,
  timestamp: new Date(Date.now() - (idx * 60000)).toISOString(),
  entityType: 'RULE',
  action: 'UPDATE',
  entityId: `CHG-${idx + 1}`,
  summary: cl.item || cl.Item || 'Excel Master Correction',
  details: cl.detail || cl.Detail || '',
  user: 'Database Lead / FSSAI Architect',
}));

export function getStoredChangeLogs(): AuditChangeLogEntry[] {
  try {
    const raw = localStorage.getItem(CHANGE_LOG_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to load change logs:', err);
  }
  saveStoredChangeLogs(DEFAULT_INITIAL_LOGS);
  return DEFAULT_INITIAL_LOGS;
}

export const CHANGELOG_UPDATED_EVENT = 'nucleus-changelog-updated';

export function saveStoredChangeLogs(logs: AuditChangeLogEntry[]): void {
  try {
    localStorage.setItem(CHANGE_LOG_STORAGE_KEY, JSON.stringify(logs.slice(0, 1000))); // Keep last 1000 entries
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(CHANGELOG_UPDATED_EVENT, { detail: logs }));
    }
  } catch (err) {
    console.error('Failed to save change logs:', err);
  }
}

export function recordAuditChange(entry: Omit<AuditChangeLogEntry, 'id' | 'timestamp'>): AuditChangeLogEntry {
  const currentLogs = getStoredChangeLogs();
  const newEntry: AuditChangeLogEntry = {
    ...entry,
    id: `LOG-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    user: entry.user || 'Compliance Officer',
  };

  const updated = [newEntry, ...currentLogs];
  saveStoredChangeLogs(updated);
  return newEntry;
}

export function clearAllAuditLogs(): void {
  saveStoredChangeLogs([]);
}
