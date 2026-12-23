import type { Entry } from "../types";

const STORAGE_KEY = "daylytics:data";
const VERSION = 1;

export interface SavedData {
  entries: Entry[];
  moodOrder: string[];
}

export function loadSavedData(): SavedData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (saved.version !== VERSION || !Array.isArray(saved.moodOrder)) throw new Error("Unreadable");

    const entries: Entry[] = saved.entries.map((e: Entry) => ({ ...e, date: new Date(e.date) }));
    if (entries.length === 0 || entries.some((e) => Number.isNaN(e.date.getTime()))) {
      throw new Error("Unreadable");
    }
    return { entries, moodOrder: saved.moodOrder };
  } catch {
    clearSavedData();
    return null;
  }
}

/** Returns false when the browser refuses, usually because the data is too large. */
export function saveData({ entries, moodOrder }: SavedData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, entries, moodOrder }));
    return true;
  } catch {
    // A failed write keeps the previous value, which would come back on the next visit.
    clearSavedData();
    return false;
  }
}

export function clearSavedData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage is blocked, so nothing was saved.
  }
}
