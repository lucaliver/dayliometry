import type { ComparedPeriod, ScoredEntry } from "../types";
import { mean } from "../lib/collections";

export function pctDelta(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

/** Percentage change in average mood. Moods are stored from 0 but shown from
 * 1, so the change is measured on the shown value. */
export function moodPctDelta(current: ScoredEntry[], previous: ScoredEntry[]): number | null {
  const shownAverage = (entries: ScoredEntry[]) => mean(entries.map((e) => e.moodValue)) + 1;
  return pctDelta(shownAverage(current), shownAverage(previous));
}

/** The entries of `year` and of the year before, both cut to the part of the
 * calendar that the history covers in each. Null when nothing is comparable.
 * Expects entries sorted by date. */
export function getComparablePeriods(
  entries: ScoredEntry[],
  year: number,
): {
  current: ScoredEntry[];
  previous: ScoredEntry[];
  period: ComparedPeriod | null;
} | null {
  const first = entries[0];
  const last = entries[entries.length - 1];
  const monthDay = (e: ScoredEntry) => e.fullDate.slice(5);
  const from = first.date.getFullYear() === year - 1 ? monthDay(first) : "01-01";
  const to = last.date.getFullYear() === year ? monthDay(last) : "12-31";

  const inPeriod = (target: number) =>
    entries.filter(
      (e) => e.date.getFullYear() === target && monthDay(e) >= from && monthDay(e) <= to,
    );
  const current = inPeriod(year);
  const previous = inPeriod(year - 1);
  if (current.length === 0 || previous.length === 0) return null;

  const isWholeYear = from === "01-01" && to === "12-31";
  const dayOfPreviousYear = (day: string) => new Date(`${year - 1}-${day}T00:00:00`);
  const period = isWholeYear ? null : { from: dayOfPreviousYear(from), to: dayOfPreviousYear(to) };
  return { current, previous, period };
}
