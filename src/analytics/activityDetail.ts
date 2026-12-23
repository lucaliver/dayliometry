import type { ActivityDetail, ScoredEntry, TrackedDay } from "../types";
import { monthKey, monthRange } from "../lib/date";
import { MIN_DAYS, MIN_STRENGTH } from "./activityLinks";

const MAX_COMPANIONS = 6;
const MIN_SHARED_DAYS = 5;
/** Percentage points more than on the other days. */
const MIN_EXTRA_SHARE = 5;
/** Below this span the trend goes month by month, which caps it at 24 bars. */
const MIN_YEARS_FOR_YEAR_TREND = 3;

function getTrend(days: TrackedDay[], activity: string): ActivityDetail["trend"] {
  const first = days[0].date;
  const last = days[days.length - 1].date;
  const byYear = last.getFullYear() - first.getFullYear() + 1 >= MIN_YEARS_FOR_YEAR_TREND;
  const periodOf = (date: Date) => (byYear ? String(date.getFullYear()) : monthKey(date));
  const periods = byYear
    ? Array.from({ length: last.getFullYear() - first.getFullYear() + 1 }, (_, i) =>
        String(first.getFullYear() + i),
      )
    : monthRange(first, last);

  const counts = new Map(periods.map((p) => [p, { tracked: 0, withIt: 0 }]));
  for (const day of days) {
    const count = counts.get(periodOf(day.date))!;
    count.tracked += 1;
    if (day.activities.has(activity)) count.withIt += 1;
  }
  return {
    unit: byYear ? "year" : "month",
    periods: Array.from(counts, ([period, { tracked, withIt }]) => ({
      period,
      pctDays: tracked > 0 ? (withIt / tracked) * 100 : null,
    })),
  };
}

function getCompanions(
  withIt: TrackedDay[],
  others: TrackedDay[],
  activity: string,
): ActivityDetail["companions"] {
  if (withIt.length < MIN_DAYS || others.length < MIN_DAYS) return [];
  const count = (days: TrackedDay[]) => {
    const counts = new Map<string, number>();
    for (const day of days) for (const a of day.activities) counts.set(a, (counts.get(a) ?? 0) + 1);
    return counts;
  };
  const onOthers = count(others);

  return Array.from(count(withIt))
    .filter(([name, shared]) => name !== activity && shared >= MIN_SHARED_DAYS)
    .map(([name, shared]) => {
      const pctDays = (shared / withIt.length) * 100;
      const pctOthers = ((onOthers.get(name) ?? 0) / others.length) * 100;
      const all = (shared + (onOthers.get(name) ?? 0)) / (withIt.length + others.length);
      const error = Math.sqrt(all * (1 - all) * (1 / withIt.length + 1 / others.length)) * 100;
      return { activity: name, pctDays, pctOthers, strength: (pctDays - pctOthers) / error };
    })
    .filter((c) => c.pctDays - c.pctOthers >= MIN_EXTRA_SHARE && c.strength >= MIN_STRENGTH)
    .sort((a, b) => b.strength - a.strength)
    .slice(0, MAX_COMPANIONS);
}

export function getActivityDetail(
  entries: ScoredEntry[],
  days: TrackedDay[],
  moodOrder: string[],
  activity: string,
): ActivityDetail | null {
  const withIt = days.filter((d) => d.activities.has(activity));
  if (withIt.length === 0) return null;
  const others = days.filter((d) => !d.activities.has(activity));

  const moodCounts = moodOrder.map(() => ({ withIt: 0, others: 0 }));
  let entriesWithIt = 0;
  for (const entry of entries) {
    const has = entry.activities.includes(activity);
    if (has) entriesWithIt += 1;
    moodCounts[entry.moodValue][has ? "withIt" : "others"] += 1;
  }
  const otherEntries = entries.length - entriesWithIt;

  return {
    activity,
    daysWithIt: withIt.length,
    pctDays: (withIt.length / days.length) * 100,
    firstDate: withIt[0].date,
    lastDate: withIt[withIt.length - 1].date,
    trend: getTrend(days, activity),
    moods: moodOrder.map((mood, i) => ({
      mood,
      pct: (moodCounts[i].withIt / entriesWithIt) * 100,
      pctOthers: otherEntries > 0 ? (moodCounts[i].others / otherEntries) * 100 : null,
    })),
    companions: getCompanions(withIt, others, activity),
  };
}
