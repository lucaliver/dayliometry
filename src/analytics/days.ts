import type { ScoredEntry, TrackedDay } from "../types";
import { groupBy, mean } from "../lib/collections";
import { monthKey, MS_PER_DAY } from "../lib/date";

/** One item per tracked day, oldest first, with the entries of the day merged. */
export function getTrackedDays(entries: ScoredEntry[]): TrackedDay[] {
  return Array.from(groupBy(entries, (e) => e.fullDate))
    .map(([, group]) => {
      const { date } = group[0];
      return {
        date,
        // Counted in UTC, so a change to summer time cannot make a day shorter.
        number: Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY,
        month: monthKey(date),
        avgMood: mean(group.map((e) => e.moodValue)),
        activities: new Set(group.flatMap((e) => e.activities)),
      };
    })
    .sort((a, b) => a.number - b.number);
}
