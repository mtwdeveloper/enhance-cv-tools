import type { AuditReport } from '../types';

const DB_NAME = 'doctorcv-local';
const DB_VERSION = 1;
const STORE_NAME = 'reports';
const LAST_REPORT_KEY = 'doctorcv-last-report-id';
const REPORT_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

const VALID_ID_RE = /^[a-zA-Z0-9-]{8,64}$/;

interface StoredRecord {
  id: string;
  storedAt: number;
  report: AuditReport;
}

export function isValidReportId(id: string | null | undefined): id is string {
  return typeof id === 'string' && VALID_ID_RE.test(id);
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

async function pruneExpired(db: IDBDatabase): Promise<void> {
  const cutoff = Date.now() - REPORT_TTL_MS;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const cursorReq = store.openCursor();
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (!cursor) return;
      const value = cursor.value as StoredRecord;
      if (!value || typeof value.storedAt !== 'number' || value.storedAt < cutoff) {
        cursor.delete();
      }
      cursor.continue();
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function saveLocalReport(report: AuditReport): Promise<void> {
  const db = await openDatabase();
  try {
    await pruneExpired(db);
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: StoredRecord = {
        id: report.id,
        storedAt: Date.now(),
        report,
      };
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('No se pudo guardar el informe local.'));
    });
    try {
      localStorage.setItem(LAST_REPORT_KEY, report.id);
    } catch {
      // Si localStorage está bloqueado, el enlace seguirá usando ?id=...
    }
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
      return null;
    }
  }
  if (!targetId) return null;

  const db = await openDatabase();
  try {
    await pruneExpired(db);
    const record = await new Promise<StoredRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(targetId);
      req.onsuccess = () => resolve(req.result as StoredRecord | undefined);
      req.onerror = () => reject(req.error ?? new Error('No se pudo leer el informe local.'));
    });
    if (!record) return null;
    if (Date.now() - record.storedAt > REPORT_TTL_MS) {
      await deleteLocalReport(record.id);
      return null;
    }
    return record.report;
  } finally {
    db.close();
  }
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
