export function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatMonthYear(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
  });
}

/** 0 is Monday. */
export function formatWeekday(dayIndex: number): string {
  // 1 January 2024 was a Monday.
  return new Date(2024, 0, 1 + dayIndex).toLocaleDateString(undefined, { weekday: "short" });
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatMonthShort(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  const label = new Date(year, month - 1, 1).toLocaleDateString(undefined, { month: "short" });
  return `${label} '${String(year).slice(-2)}`;
}
