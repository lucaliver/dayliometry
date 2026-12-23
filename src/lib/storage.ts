export const DATA_KEY = "dayliometry:data";
export const HIDDEN_SECTIONS_KEY = "dayliometry:hiddenSections";

const OLD_KEYS = {
  "daylytics:data": DATA_KEY,
  "daylytics:hiddenSections": HIDDEN_SECTIONS_KEY,
};

/** The app used to be called Daylytics: keeps what people saved under that name. */
export function migrateOldKeys(): void {
  try {
    for (const [oldKey, newKey] of Object.entries(OLD_KEYS)) {
      const value = localStorage.getItem(oldKey);
      if (value === null) continue;
      // Removed first: two copies of a long history may not fit in the quota.
      localStorage.removeItem(oldKey);
      if (localStorage.getItem(newKey) === null) localStorage.setItem(newKey, value);
    }
  } catch {
    // Storage is blocked, so there is nothing to move.
  }
}
