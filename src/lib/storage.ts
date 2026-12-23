export const DATA_KEY = "dayliometry:data";

const OLD_DATA_KEY = "daylytics:data";

/** Left by a menu that hid sections, since removed. */
const UNUSED_KEYS = ["daylytics:hiddenSections", "dayliometry:hiddenSections"];

/** The app used to be called Daylytics: keeps what people saved under that name. */
export function migrateOldKeys(): void {
  try {
    for (const key of UNUSED_KEYS) localStorage.removeItem(key);
    const value = localStorage.getItem(OLD_DATA_KEY);
    if (value === null) return;
    // Removed first: two copies of a long history may not fit in the quota.
    localStorage.removeItem(OLD_DATA_KEY);
    if (localStorage.getItem(DATA_KEY) === null) localStorage.setItem(DATA_KEY, value);
  } catch {
    // Storage is blocked, so there is nothing to move.
  }
}
