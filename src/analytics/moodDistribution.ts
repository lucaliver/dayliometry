import type { MoodDistributionRow, ScoredEntry } from "../types";
import { groupBy } from "../lib/collections";

export function getMoodDistribution(
  entries: ScoredEntry[],
  moodOrder: string[],
): MoodDistributionRow[] {
  const byYear = groupBy(entries, (e) => e.date.getFullYear());

  return Array.from(byYear.entries())
    .map(([year, yearEntries]) => {
      const counts: Record<string, number> = Object.fromEntries(
        moodOrder.map((m) => [m, 0]),
      );
      for (const e of yearEntries) counts[e.mood] = (counts[e.mood] ?? 0) + 1;

      const percentages: Record<string, number> = {};
      for (const mood of moodOrder) {
        percentages[mood] = (counts[mood] / yearEntries.length) * 100;
      }

      return { year, counts, percentages };
    })
    .sort((a, b) => a.year - b.year);
}
