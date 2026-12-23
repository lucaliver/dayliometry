import type { MonthlyMoodPoint, ScoredEntry, StandoutDaysResult, YearlyMoodReference } from "../types";
import { groupBy, mean } from "../lib/collections";
import { monthKey, monthRange } from "../lib/date";

/** One point per calendar month. Months without entries carry nulls, so they
 * show as gaps, and are left out of the three-month average. */
export function getMonthlyMood(entries: ScoredEntry[]): MonthlyMoodPoint[] {
  if (entries.length === 0) return [];
  const byMonth = groupBy(entries, (e) => monthKey(e.date));

  const points = monthRange(entries[0].date, entries[entries.length - 1].date).map((month) => {
    const monthEntries = byMonth.get(month) ?? [];
    return {
      month,
      avgMood: monthEntries.length > 0 ? mean(monthEntries.map((e) => e.moodValue)) : null,
      count: monthEntries.length,
      totalWords: monthEntries.reduce((a, e) => a + e.noteWords.length, 0),
    };
  });

  return points.map((point, i) => {
    const recent = points
      .slice(Math.max(0, i - 2), i + 1)
      .flatMap((p) => (p.avgMood === null ? [] : [p.avgMood]));
    return { ...point, movingAvg3: point.avgMood === null ? null : mean(recent) };
  });
}

/** The single best month by average mood. Months with very few entries are
 * excluded when possible so a month with one lucky day can't win outright. */
export function getBestMonth(points: MonthlyMoodPoint[]): StandoutDaysResult["bestMonth"] {
  const MIN_COUNT = 10;
  const tracked = points.flatMap(({ month, avgMood, count }) =>
    avgMood === null ? [] : [{ month, avgMood, count }],
  );
  const eligible = tracked.filter((p) => p.count >= MIN_COUNT);
  const candidates = eligible.length > 0 ? eligible : tracked;
  if (candidates.length === 0) return null;
  return [...candidates].sort((a, b) => b.avgMood - a.avgMood)[0];
}

export function getYearlyReferences(entries: ScoredEntry[]): YearlyMoodReference[] {
  return Array.from(groupBy(entries, (e) => e.date.getFullYear()))
    .map(([year, yearEntries]) => ({ year, avgMood: mean(yearEntries.map((e) => e.moodValue)) }))
    .sort((a, b) => a.year - b.year);
}
