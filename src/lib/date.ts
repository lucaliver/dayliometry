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

const markerKey = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{M}]/gu, "");

let pmByMarker: Map<string, boolean> | null = null;

/** Every language's words for AM and PM, taken from the browser. Built only for 12-hour exports. */
function getMarkers(): Map<string, boolean> {
  if (pmByMarker) return pmByMarker;
  // Some exports shorten them to "a" and "p".
  pmByMarker = new Map([
    ["a", false],
    ["p", true],
  ]);
  const letters = "abcdefghijklmnopqrstuvwxyz".split("");
  const codes = letters.flatMap((first) => letters.map((second) => first + second));
  for (const code of Intl.DateTimeFormat.supportedLocalesOf(codes)) {
    const format = new Intl.DateTimeFormat(code, { hour: "numeric", hour12: true });
    // Some languages use more than two words, one for each part of the day.
    for (const hour of [1, 5, 9, 11, 12, 14, 17, 20, 23]) {
      const parts = format.formatToParts(new Date(2024, 0, 1, hour));
      const marker = parts.find((p) => p.type === "dayPeriod");
      if (marker) pmByMarker.set(markerKey(marker.value), hour >= 12);
    }
  }
  return pmByMarker;
}

/** Minutes since midnight for "19:30", "7:30 PM" or "下午7:30", null if unreadable. */
export function minutesOfDay(time: string): number | null {
  const match = /(\d{1,2})\D{1,3}(\d{2})/.exec(time);
  if (!match) return null;
  const hour = Number(match[1]);
  const marker = markerKey(time);
  const isPm = marker && hour <= 12 ? getMarkers().get(marker) : undefined;
  const hours = isPm === undefined ? hour : (hour % 12) + (isPm ? 12 : 0);
  return hours * 60 + Number(match[2]);
}
