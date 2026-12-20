import type { AuditReport, JobMatchResult } from '../types';

const DB_NAME = 'doctorcv-local';
const DB_VERSION = 1;
const STORE_NAME = 'reports';
const LAST_REPORT_KEY = 'doctorcv-last-report-id';

const VALID_ID_RE = /^[a-zA-Z0-9-]{8,64}$/;

interface StoredRecord {
  id: string;
  storedAt: number;
  report: AuditReport;
}

export function isValidReportId(id: string | null | undefined): id is string {
  return typeof id === 'string' && VALID_ID_RE.test(id);
}

/**
 * Normaliza informes antiguos (con un solo `jobMatch`) al formato `jobMatches[]`
 * y garantiza que cada comparación tenga un `id` único.
 */
export function normalizeReport(report: AuditReport): AuditReport {
  const existingMatches: readonly JobMatchResult[] =
    report.jobMatches && report.jobMatches.length > 0
      ? report.jobMatches
      : report.jobMatch
        ? [report.jobMatch]
        : [];

  const normalizedMatches = existingMatches.map((match, index) => ({
    ...match,
    id: match.id || `legacy-match-${report.id}-${index}`,
  }));

  return {
    ...report,
    label: report.label?.trim() || report.fileName || undefined,
    jobMatches: normalizedMatches,
    jobMatch: undefined,
  };
}

export function getReportMatches(report: AuditReport): readonly JobMatchResult[] {
  if (report.jobMatches && report.jobMatches.length > 0) return report.jobMatches;
  if (report.jobMatch) return [report.jobMatch];
  return [];
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('No se pudo abrir IndexedDB.'));
  });
}

/**
 * Guarda o actualiza un informe de CV en IndexedDB local (sin caducidad automática).
 * Permanece en el navegador del usuario hasta que decida borrarlo.
 */
export async function saveLocalReport(report: AuditReport): Promise<void> {
  const normalized = normalizeReport(report);
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: StoredRecord = {
        id: normalized.id,
        storedAt: Date.now(),
        report: normalized,
      };
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('No se pudo guardar el informe local.'));
    });
    try {
      localStorage.setItem(LAST_REPORT_KEY, normalized.id);
    } catch {
      // Si localStorage está bloqueado, el enlace seguirá usando ?id=...
    }
  } finally {
    db.close();
  }
}

export async function listLocalReports(): Promise<AuditReport[]> {
  const db = await openDatabase();
  try {
    const records = await new Promise<StoredRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as StoredRecord[]) ?? []);
      req.onerror = () =>
        reject(req.error ?? new Error('No se pudieron listar los informes locales.'));
    });

    return records
      .filter((record) => record && record.report)
      .sort((a, b) => {
        const dateA = Date.parse(a.report.createdAt) || a.storedAt || 0;
        const dateB = Date.parse(b.report.createdAt) || b.storedAt || 0;
        return dateB - dateA;
      })
      .map((record) => normalizeReport(record.report));
  } finally {
    db.close();
  }
}

export async function loadLocalReport(id?: string | null): Promise<AuditReport | null> {
  let targetId = isValidReportId(id) ? id : null;
  if (!targetId) {
    try {
      const last = localStorage.getItem(LAST_REPORT_KEY);
      if (isValidReportId(last)) targetId = last;
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  const all = await listLocalReports();
  if (all.length === 0) return null;
  if (targetId) {
    const exact = all.find((item) => item.id === targetId);
    if (exact) return exact;
  }
  return all[0] ?? null;
}

export async function deleteLocalReport(id: string): Promise<void> {
  if (!isValidReportId(id)) return;
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    try {
      if (localStorage.getItem(LAST_REPORT_KEY) === id) {
        localStorage.removeItem(LAST_REPORT_KEY);
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
  } finally {
    db.close();
  }
}

export async function clearAllLocalReports(): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    try {
      localStorage.removeItem(LAST_REPORT_KEY);
    } catch {
      // Ignorar si localStorage no está disponible
    }
  } finally {
    db.close();
  }
}
