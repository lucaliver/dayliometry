import type {
  ScaleActivityLink,
  ScaleContrast,
  ScaleLevelStat,
  ScaleMonthPoint,
  ScaleStat,
  ScaleWeekdayStat,
  ScoredEntry,
} from "../types";

/** Daylio hangs every scale off the same five-slot ladder, whatever number
 * of levels the scale itself defines: a four-level scale lands on slots 1,
 * 2, 4 and 5, so its top level exports as the otherwise impossible "5/4".
 * That's why the ladder, not the declared level count, is the denominator —
 * reading "4/4" as full marks would put a four-level scale's third level at
 * 100%. Only raised past 5 if an export ever carries a bigger slot, so an
 * unfamiliar scale still charts against a range that contains it. */
const LADDER_SLOTS = 5;

/** A rank correlation over a dozen days is noise with a decimal point on
 * it. Below this the tile says so instead of printing a number. */
const MIN_ENTRIES_FOR_CORRELATION = 20;

/** Three per weekday, on average — under that, a weekday's "average" rests
 * on one or two days and the bars compare accidents. */
const MIN_ENTRIES_FOR_WEEKDAY = 21;

/** Two months make a line segment, not a trend. */
const MIN_MONTHS_FOR_TREND = 3;

/** Both sides of the high/low split need enough days to be worth comparing,
 * and an activity needs to turn up often enough that its rate isn't set by
 * a single day either way. */
const MIN_DAYS_PER_SIDE = 10;
const MIN_ACTIVITY_DAYS = 8;
const MAX_ACTIVITY_LINKS = 5;
/** Percentage points. Under this the gap is too small to call a difference. */
const MIN_ACTIVITY_DIFF = 8;

function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** JS weeks start on Sunday; the chart reads Monday-first. */
function mondayFirstIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/** Average ranks, so the heavy ties a mood scale produces (half a year of
 * "Medio") are shared out rather than ordered arbitrarily. */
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

/** Spearman's rho: Pearson over the ranks. Ranks rather than raw values
 * because the ladder's slots aren't evenly spaced (a four-level scale skips
 * slot 3), so the gaps between levels carry no meaning worth measuring.
 * Null when either side never varies — a scale always logged at the same
 * level has no relationship to report, not a zero one. */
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

/** Every entry that logged this scale, paired with the slot it logged. An
 * entry can carry the same scale twice only if the export is malformed; the
 * first reading wins so one row can't count twice in the distribution. */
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
  const byMonth = new Map<string, { values: number[]; moods: number[] }>();
  for (const { entry, value } of readings) {
    const key = monthKey(entry.date);
    if (!byMonth.has(key)) byMonth.set(key, { values: [], moods: [] });
    const bucket = byMonth.get(key)!;
    bucket.values.push(value);
    bucket.moods.push(entry.moodValue);
  }
  if (byMonth.size < MIN_MONTHS_FOR_TREND) return [];

  // Walk the calendar rather than the keys, so a month the scale went
  // unlogged shows up as a break in the line instead of vanishing.
  const first = readings[0].entry.date;
  const last = readings[readings.length - 1].entry.date;
  const points: ScaleMonthPoint[] = [];
  const cursor = new Date(first.getFullYear(), first.getMonth(), 1);
  const end = new Date(last.getFullYear(), last.getMonth(), 1);
  while (cursor <= end) {
    const key = monthKey(cursor);
    const bucket = byMonth.get(key);
    points.push({
      month: key,
      avgValue: bucket ? mean(bucket.values) : null,
      avgMood: bucket ? mean(bucket.moods) : null,
      count: bucket?.values.length ?? 0,
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return points;
}

function buildByWeekday(
  readings: { entry: ScoredEntry; value: number }[],
): ScaleWeekdayStat[] {
  if (readings.length < MIN_ENTRIES_FOR_WEEKDAY) return [];

  const buckets = Array.from({ length: 7 }, () => ({ values: [] as number[], label: "" }));
  for (const { entry, value } of readings) {
    const bucket = buckets[mondayFirstIndex(entry.date)];
    bucket.values.push(value);
    // The CSV's own weekday name, so the labels stay in whatever language
    // the export was written in rather than switching to the browser's.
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

/** Which activities separate the scale's good days from its bad ones. Split
 * at the midpoint of the levels actually logged, so a scale never rated
 * above the middle still splits somewhere meaningful. */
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

  // Days, not entries: an activity logged twice in one day is still one day
  // of it, the same denominator analytics/activityStats.ts counts in.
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

/** Per-scale stats for the Scales section: how often each level was logged,
 * how the day felt at each, where the scale drifted over time, and which
 * activities sit alongside its good and bad days.
 *
 * Everything here is a count, an average, or a rank correlation — nothing
 * claims the scale moved the mood, or the reverse (Plan.md principle 6).
 * Blocks that the history can't yet support come back empty rather than
 * estimated from a handful of days (Plan.md principle 5). */
export function getScaleStats(entries: ScoredEntry[]): ScaleStat[] {
  // Names in first-logged order, then re-sorted by usage below — a Map keeps
  // the pass over entries single and the ordering deterministic.
  const declaredLevels = new Map<string, number>();
  const levelLabels = new Map<string, Map<number, string>>();
  for (const entry of entries) {
    for (const scale of entry.scales) {
      declaredLevels.set(
        scale.name,
        Math.max(declaredLevels.get(scale.name) ?? 0, scale.levels),
      );
      if (!levelLabels.has(scale.name)) levelLabels.set(scale.name, new Map());
      // Last write wins: a level renamed part-way through a history reads
      // under the name it carries today, which is the one the user knows.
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
