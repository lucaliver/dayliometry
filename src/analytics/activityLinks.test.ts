import { expect, test } from "vitest";
import type { ScoredEntry } from "../types";
import { getActivityLinks } from "./activityLinks";
import { getTrackedDays } from "./days";

/** One entry per value, from 1 January 2025. Null leaves the day untracked. */
function history(
  length: number,
  dayAt: (i: number) => { mood: number; activities?: string[] } | null,
): ScoredEntry[] {
  return Array.from({ length }, (_, i) => {
    const day = dayAt(i);
    if (!day) return [];
    const date = new Date(2025, 0, 1 + i);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return [
      {
        fullDate: `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`,
        date,
        weekday: "",
        time: "20:00",
        mood: String(day.mood),
        moodValue: day.mood,
        activities: day.activities ?? [],
        scales: [],
        noteWords: [],
      },
    ];
  }).flat();
}

const linkOf = (entries: ScoredEntry[], activity: string) =>
  getActivityLinks(getTrackedDays(entries)).find((l) => l.activity === activity)!;

test("finds the difference on the day of an activity and on the day after", () => {
  // Sport every fourth day: that day is ordinary, the day after is one mood better.
  const entries = history(120, (i) => ({
    mood: (i % 4 === 1 ? 3 : 2) + (i % 8 < 4 ? 0 : 1),
    activities: i % 4 === 0 ? ["sport"] : [],
  }));
  const { sameDay, nextDay } = linkOf(entries, "sport");

  expect(nextDay!.difference).toBeCloseTo(1, 0);
  expect(nextDay!.isClear).toBe(true);
  expect(sameDay!.difference).toBeLessThan(0);
});

test("counts a next day only when it was tracked", () => {
  // Every sport day is followed by an untracked one.
  const entries = history(120, (i) =>
    i % 4 === 1 ? null : { mood: i % 3, activities: i % 4 === 0 ? ["sport"] : [] },
  );
  const { sameDay, nextDay } = linkOf(entries, "sport");

  expect(sameDay!.days).toBe(30);
  expect(nextDay).toBeNull();
});

test("does not credit an activity for a good season", () => {
  // Swimming only from June to August, the better months, on days no better than the others there.
  const entries = history(360, (i) => {
    const summer = i >= 151 && i < 243;
    return {
      mood: (summer ? 3 : 1) + (Math.floor(i / 2) % 2),
      activities: summer && i % 2 === 0 ? ["swimming"] : [],
    };
  });
  const { sameDay } = linkOf(entries, "swimming");

  expect(sameDay!.difference).toBeCloseTo(0, 1);
  expect(sameDay!.isClear).toBe(false);
});

test("stays silent with too few days", () => {
  const entries = history(60, (i) => ({ mood: i < 9 ? 4 : 1, activities: i < 9 ? ["party"] : [] }));
  expect(linkOf(entries, "party").sameDay).toBeNull();
});
