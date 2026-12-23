import { expect, test } from "vitest";
import type { ScoredEntry } from "../types";
import { getActivityStats } from "./activityStats";
import { getMonthlyMood } from "./monthlyMood";
import { getScaleStats } from "./scales";
import { getYearOverYear } from "./yearOverYear";

function entry(fullDate: string, moodValue: number, extra: Partial<ScoredEntry> = {}): ScoredEntry {
  return {
    fullDate,
    date: new Date(`${fullDate}T00:00:00`),
    weekday: "",
    time: "20:00",
    mood: String(moodValue),
    moodValue,
    activities: [],
    scales: [],
    noteWords: [],
    ...extra,
  };
}

test("averages mood per month and over three months", () => {
  const points = getMonthlyMood([
    entry("2025-01-01", 1),
    entry("2025-01-02", 3),
    entry("2025-02-01", 4),
    entry("2025-03-01", 0),
    entry("2025-04-01", 2),
  ]);

  expect(points.map((p) => p.avgMood)).toEqual([2, 4, 0, 2]);
  expect(points.map((p) => p.movingAvg3)).toEqual([2, 3, 2, 2]);
});

test("summarises each year and flags the incomplete one", () => {
  const rows = getYearOverYear([
    entry("2024-01-01", 2),
    entry("2024-12-31", 4),
    entry("2025-01-01", 1),
  ]);

  expect(rows).toMatchObject([
    { year: 2024, avgMood: 3, entryCount: 2, isPartial: false },
    { year: 2025, avgMood: 1, entryCount: 1, isPartial: true },
  ]);
});

test("counts activities by day, not by entry", () => {
  const [gym] = getActivityStats([
    entry("2024-01-01", 2, { activities: ["gym"] }),
    entry("2024-01-01", 3, { activities: ["gym"] }),
    entry("2024-01-02", 3),
    entry("2025-01-01", 3, { activities: ["gym"] }),
  ]);

  expect(gym.byYear).toEqual([
    { year: 2024, pctDays: 50 },
    { year: 2025, pctDays: 100 },
  ]);
  expect(gym.trend).toBe(50);
});

test("correlates a scale with mood", () => {
  const readings = (moodFor: (level: number) => number) =>
    Array.from({ length: 20 }, (_, i) => {
      const value = (i % 5) + 1;
      return entry(`2025-01-${String(i + 1).padStart(2, "0")}`, moodFor(value), {
        scales: [{ name: "Sleep", value, levels: 5, label: null }],
      });
    });

  expect(getScaleStats(readings((v) => v - 1))[0].moodCorrelation).toBeCloseTo(1);
  expect(getScaleStats(readings((v) => 5 - v))[0].moodCorrelation).toBeCloseTo(-1);
});
