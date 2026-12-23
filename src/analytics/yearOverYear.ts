import type { ScoredEntry, YearOverYearRow } from "../types";
import { groupBy, mean } from "../lib/collections";
import { getComparablePeriods, moodPctDelta, pctDelta } from "./yearComparison";

function countActivities(entries: ScoredEntry[]): number {
  return new Set(entries.flatMap((e) => e.activities)).size;
}

export function getYearOverYear(entries: ScoredEntry[]): YearOverYearRow[] {
  const overallStart = entries[0].date;
  const overallEnd = entries[entries.length - 1].date;
  const firstYear = overallStart.getFullYear();
  const lastYear = overallEnd.getFullYear();

  const byYear = groupBy(entries, (e) => e.date.getFullYear());
  const years = Array.from(byYear.keys()).sort((a, b) => a - b);

  return years.map((year) => {
    const yearEntries = byYear.get(year)!;
    const isPartial =
      (year === firstYear && overallStart.getMonth() !== 0) ||
      (year === firstYear && overallStart.getDate() !== 1) ||
      (year === lastYear &&
        !(overallEnd.getMonth() === 11 && overallEnd.getDate() === 31));

    const comparable = getComparablePeriods(entries, year);
    return {
      year,
      isPartial,
      avgMood: mean(yearEntries.map((e) => e.moodValue)),
      entryCount: yearEntries.length,
      activityDiversity: countActivities(yearEntries),
      avgMoodDeltaPct: comparable && moodPctDelta(comparable.current, comparable.previous),
      entryCountDeltaPct:
        comparable && pctDelta(comparable.current.length, comparable.previous.length),
      activityDiversityDeltaPct:
        comparable &&
        pctDelta(countActivities(comparable.current), countActivities(comparable.previous)),
      comparedPeriod: comparable && comparable.period,
    };
  });
}
