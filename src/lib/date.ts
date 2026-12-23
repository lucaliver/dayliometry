export const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** "YYYY-MM" */
export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** Every month key from `first` to `last` inclusive. */
export function monthRange(first: Date, last: Date): string[] {
  const months: string[] = [];
  const cursor = new Date(first.getFullYear(), first.getMonth(), 1);
  while (cursor <= last) {
    months.push(monthKey(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return months;
}

/** Minutes since midnight for "19:30" or "7:30 PM", null if unreadable. */
export function minutesOfDay(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})(?:\s*([ap])\.?m\.?)?$/i.exec(time.trim());
  if (!match) return null;
  const [, hour, minute, meridiem] = match;
  const hours = meridiem
    ? (Number(hour) % 12) + (meridiem.toLowerCase() === "p" ? 12 : 0)
    : Number(hour);
  return hours * 60 + Number(minute);
}
