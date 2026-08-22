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

// In-memory runtime state — no localStorage
let inMemoryChangeLogs: AuditChangeLogEntry[] = [...DEFAULT_INITIAL_LOGS];

export function getStoredChangeLogs(): AuditChangeLogEntry[] {
  return inMemoryChangeLogs;
}

export const CHANGELOG_UPDATED_EVENT = 'nucleus-changelog-updated';

export function saveStoredChangeLogs(logs: AuditChangeLogEntry[]): void {
  inMemoryChangeLogs = logs.slice(0, 1000);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CHANGELOG_UPDATED_EVENT, { detail: inMemoryChangeLogs }));
  }
}

export function recordAuditChange(entry: Omit<AuditChangeLogEntry, 'id' | 'timestamp'>): AuditChangeLogEntry {
  const currentLogs = getStoredChangeLogs();
  const newEntry: AuditChangeLogEntry = {
    ...entry,
    id: `LOG-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    user: entry.user || 'Regulatory Lead',
  };

  const updated = [newEntry, ...currentLogs];
  saveStoredChangeLogs(updated);
  return newEntry;
}

export function clearAllAuditLogs(): void {
  inMemoryChangeLogs = [];
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CHANGELOG_UPDATED_EVENT, { detail: [] }));
  }
}
