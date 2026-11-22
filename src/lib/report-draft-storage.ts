export type StoredReportDraft = {
  rawReport: string;
  building: string;
  floor: string;
  photoName?: string;
  photoDataUrl?: string;
  locationCoords?: string;
  savedAt: string;
};

const key = (userId: string) => `campus360:report-draft:${userId || "anonymous"}`;

export function loadReportDraft(userId: string): StoredReportDraft | null {
  try {
    const raw = window.localStorage.getItem(key(userId));
    return raw ? (JSON.parse(raw) as StoredReportDraft) : null;
  } catch {
    return null;
  }
}

export function saveReportDraft(userId: string, draft: StoredReportDraft) {
  try {
    window.localStorage.setItem(key(userId), JSON.stringify(draft));
  } catch {
    // Autosave is best-effort; the report still works in memory.
  }
}

export function clearReportDraft(userId: string) {
  try {
    window.localStorage.removeItem(key(userId));
  } catch {
    // Nothing to do if storage is unavailable.
  }
}
