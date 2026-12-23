import type {
  ScaleActivityLink,
  ScaleContrast,
  ScaleLevelStat,
  ScaleMonthPoint,
  ScaleStat,
  ScaleWeekdayStat,
  ScoredEntry,
} from "../types";
import { groupBy, mean } from "../lib/collections";
import { monthKey, monthRange } from "../lib/date";

/** Daylio puts every scale on the same five slots: a four-level scale uses 1, 2, 4 and 5, so its
 * top level exports as "5/4". The slot count, not the declared levels, is the denominator. */
const LADDER_SLOTS = 5;

/** Fewer entries than this make a correlation noise. */
const MIN_ENTRIES_FOR_CORRELATION = 20;

/** About three per weekday. */
const MIN_ENTRIES_FOR_WEEKDAY = 21;

const MIN_MONTHS_FOR_TREND = 3;

/** Keeps a single day from deciding the comparison between high and low days. */
const MIN_DAYS_PER_SIDE = 10;
const MIN_ACTIVITY_DAYS = 8;
const MAX_ACTIVITY_LINKS = 5;
/** Percentage points. */
const MIN_ACTIVITY_DIFF = 8;

/** JS weeks start on Sunday. */
function mondayFirstIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/** Ties share their average rank. */
function averageRanks(values: number[]): number[] {
  const order = values.map((_, i) => i).sort((a, b) => values[a] - values[b]);
  const ranks = new Array<number>(values.length);
  let i = 0;
  while (i < order.length) {
    let j = i;
    while (j + 1 < order.length && values[order[j + 1]] === values[order[i]]) j++;
    const shared = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) ranks[order[k]] = shared;
    i = j + 1;
  }
  return ranks;
}

/** Spearman correlation: ranks, because the slots are not evenly spaced. Null when either side
 * never varies. */
function spearman(xs: number[], ys: number[]): number | null {
  if (xs.length < 2) return null;
  const rx = averageRanks(xs);
  const ry = averageRanks(ys);
  const mx = mean(rx);
  const my = mean(ry);
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < rx.length; i++) {
    num += (rx[i] - mx) * (ry[i] - my);
    dx += (rx[i] - mx) ** 2;
    dy += (ry[i] - my) ** 2;
  }
  const den = Math.sqrt(dx * dy);
  return den > 0 ? num / den : null;
}

/** The first reading wins if a malformed row repeats a scale. */
function readingsFor(entries: ScoredEntry[], name: string) {
  const readings: { entry: ScoredEntry; value: number }[] = [];
  for (const entry of entries) {
    const scale = entry.scales.find((s) => s.name === name);
    if (scale) readings.push({ entry, value: scale.value });
  }
  return readings;
}

function buildLevelStats(
  readings: { entry: ScoredEntry; value: number }[],
  labels: Map<number, string>,
): ScaleLevelStat[] {
  const byValue = new Map<number, ScoredEntry[]>();
  for (const { entry, value } of readings) {
    if (!byValue.has(value)) byValue.set(value, []);
    byValue.get(value)!.push(entry);
  }

  return Array.from(byValue.entries())
    .sort((a, b) => a[0] - b[0]) // worst -> best, the app-wide convention
    .map(([value, group]) => ({
      value,
      label: labels.get(value) ?? String(value),
      count: group.length,
      pctDays: (group.length / readings.length) * 100,
      avgMood: mean(group.map((e) => e.moodValue)),
    }));
}

function buildByMonth(
  readings: { entry: ScoredEntry; value: number }[],
): ScaleMonthPoint[] {
  const byMonth = groupBy(readings, (r) => monthKey(r.entry.date));
  if (byMonth.size < MIN_MONTHS_FOR_TREND) return [];

  const first = readings[0].entry.date;
  const last = readings[readings.length - 1].entry.date;
  return monthRange(first, last).map((month) => {
    const logged = byMonth.get(month);
    return {
      month,
      avgValue: logged ? mean(logged.map((r) => r.value)) : null,
      avgMood: logged ? mean(logged.map((r) => r.entry.moodValue)) : null,
      count: logged?.length ?? 0,
    };
  });
}

function buildByWeekday(
  readings: { entry: ScoredEntry; value: number }[],
): ScaleWeekdayStat[] {
  if (readings.length < MIN_ENTRIES_FOR_WEEKDAY) return [];

  const buckets = Array.from({ length: 7 }, () => ({ values: [] as number[], label: "" }));
  for (const { entry, value } of readings) {
    const bucket = buckets[mondayFirstIndex(entry.date)];
    bucket.values.push(value);
    // The CSV's own weekday name keeps the export's language.
    if (!bucket.label && entry.weekday) bucket.label = entry.weekday;
  }

  const fallback = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return buckets.map((bucket, dayIndex) => ({
    dayIndex,
    weekday: bucket.label || fallback[dayIndex],
    avgValue: bucket.values.length > 0 ? mean(bucket.values) : null,
    count: bucket.values.length,
  }));
}

/** Splits at the midpoint of the levels actually logged. */
function buildContrast(
  readings: { entry: ScoredEntry; value: number }[],
  levelStats: ScaleLevelStat[],
): ScaleContrast | null {
  if (levelStats.length < 2) return null;

  const lowest = levelStats[0].value;
  const highest = levelStats[levelStats.length - 1].value;
  const midpoint = (lowest + highest) / 2;
  const high = readings.filter((r) => r.value > midpoint);
  const low = readings.filter((r) => r.value < midpoint);
  if (high.length < MIN_DAYS_PER_SIDE || low.length < MIN_DAYS_PER_SIDE) return null;

  const sideLabel = (side: ScaleLevelStat[]) =>
    side.length === 1
      ? side[0].label
      : `${side[0].label}–${side[side.length - 1].label}`;
  const highLevels = levelStats.filter((l) => l.value > midpoint);
  const lowLevels = levelStats.filter((l) => l.value < midpoint);

  const daysWith = (side: typeof readings) => {
    const counts = new Map<string, number>();
    for (const { entry } of side) {
      for (const activity of new Set(entry.activities)) {
        counts.set(activity, (counts.get(activity) ?? 0) + 1);
      }
    }
    return counts;
  };
  const highCounts = daysWith(high);
  const lowCounts = daysWith(low);

  const links: ScaleActivityLink[] = [];
  for (const activity of new Set([...highCounts.keys(), ...lowCounts.keys()])) {
    const highDays = highCounts.get(activity) ?? 0;
    const lowDays = lowCounts.get(activity) ?? 0;
    if (highDays + lowDays < MIN_ACTIVITY_DAYS) continue;
    const highPct = (highDays / high.length) * 100;
    const lowPct = (lowDays / low.length) * 100;
    links.push({ activity, highPct, lowPct, diff: highPct - lowPct });
  }

  const moreOnHigh = links
    .filter((l) => l.diff >= MIN_ACTIVITY_DIFF)
    .sort((a, b) => b.diff - a.diff)
    .slice(0, MAX_ACTIVITY_LINKS);
  const moreOnLow = links
    .filter((l) => l.diff <= -MIN_ACTIVITY_DIFF)
    .sort((a, b) => a.diff - b.diff)
    .slice(0, MAX_ACTIVITY_LINKS);
  if (moreOnHigh.length === 0 && moreOnLow.length === 0) return null;

  return {
    highLabel: sideLabel(highLevels),
    lowLabel: sideLabel(lowLevels),
    highDays: high.length,
    lowDays: low.length,
    moreOnHigh,
    moreOnLow,
  };
}

export function getScaleStats(entries: ScoredEntry[]): ScaleStat[] {
  const declaredLevels = new Map<string, number>();
  const levelLabels = new Map<string, Map<number, string>>();
  for (const entry of entries) {
    for (const scale of entry.scales) {
      declaredLevels.set(
        scale.name,
        Math.max(declaredLevels.get(scale.name) ?? 0, scale.levels),
      );
      if (!levelLabels.has(scale.name)) levelLabels.set(scale.name, new Map());
      // A renamed level shows its latest name.
      if (scale.label) levelLabels.get(scale.name)!.set(scale.value, scale.label);
    }
  }

  const stats: ScaleStat[] = [];
  for (const [name, levels] of declaredLevels) {
    const readings = readingsFor(entries, name);
    if (readings.length === 0) continue;

    const values = readings.map((r) => r.value);
    const levelStats = buildLevelStats(readings, levelLabels.get(name) ?? new Map());
    const topLevel = [...levelStats].sort(
      (a, b) => b.count - a.count || b.value - a.value,
    )[0];

    stats.push({
      name,
      ladderMax: Math.max(LADDER_SLOTS, levels, ...values),
      levels,
      entriesLogged: readings.length,
      totalEntries: entries.length,
      firstDate: readings[0].entry.date,
      lastDate: readings[readings.length - 1].entry.date,
      avgValue: mean(values),
      topLevel,
      levelStats,
      baselineAvgMood: mean(readings.map((r) => r.entry.moodValue)),
      moodCorrelation:
        readings.length >= MIN_ENTRIES_FOR_CORRELATION
          ? spearman(values, readings.map((r) => r.entry.moodValue))
          : null,
      byMonth: buildByMonth(readings),
      byWeekday: buildByWeekday(readings),
      contrast: buildContrast(readings, levelStats),
    });
  }

  return stats.sort((a, b) => b.entriesLogged - a.entriesLogged);
}
