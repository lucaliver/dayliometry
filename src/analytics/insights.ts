import type {
  ActivityLink,
  Insight,
  RichTextPart,
  ScaleStat,
  ScoredEntry,
  TrackedDay,
  YearOverYearRow,
} from "../types";
import { MIN_STRENGTH } from "./activityLinks";
import { groupBy, mean } from "../lib/collections";
import { MS_PER_DAY } from "../lib/date";
import { rich, signedPct, strong } from "../lib/richText";

const MAX_INSIGHTS = 6;
const MAX_PER_KIND = 2;
/** Beyond this everything is simply certain, and long histories would crowd out the rest. */
const MAX_STRENGTH = 12;
const MIN_YEAR_DAYS = 60;
const MIN_SHARE_CHANGE = 8;
const MIN_ENTRY_CHANGE_PCT = 25;
const HABIT_MIN_PCT = 25;
const HABIT_MIN_YEARS = 3;
const HABIT_MAX_RANGE = 10;
const MIN_SCALE_CORRELATION = 0.3;
const ANNIVERSARY_DAYS = 30;

/** Higher strength means less likely to be chance. */
type Candidate = Insight & { strength: number };

/** Moods are stored from 0 but Daylio counts them from 1. */
function formatMood(value: number, moodOrder: string[]): string {
  return `${(value + 1).toFixed(2)}/${moodOrder.length}`;
}

function moodPoints(difference: number): RichTextPart {
  return {
    text: `${Math.abs(difference).toFixed(1)} ${difference > 0 ? "higher" : "lower"}`,
    tone: difference > 0 ? "positive" : "negative",
  };
}

function ordinal(n: number): string {
  const suffix = { one: "st", two: "nd", few: "rd" } as Record<string, string>;
  return `${n}${suffix[new Intl.PluralRules("en", { type: "ordinal" }).select(n)] ?? "th"}`;
}

function getLinkInsights(links: ActivityLink[]): Candidate[] {
  const candidates: Candidate[] = [];
  for (const { activity, sameDay, nextDay } of links) {
    const name = strong(`"${activity}"`);
    if (sameDay?.isClear) {
      candidates.push({
        kind: sameDay.difference > 0 ? "better" : "worse",
        activity,
        strength: sameDay.strength,
        text: rich`On the ${strong(sameDay.days)} days with ${name}, your mood was ${moodPoints(sameDay.difference)} than on other days of the same months.`,
      });
    }
    if (nextDay?.isClear) {
      candidates.push({
        kind: "nextDay",
        activity,
        strength: nextDay.strength,
        text: rich`The day after ${name}, your mood was ${moodPoints(nextDay.difference)} than usual, over ${strong(nextDay.days)} days.`,
      });
    }
  }
  return candidates;
}

function getHabitInsights(
  days: TrackedDay[],
  links: ActivityLink[],
  rows: YearOverYearRow[],
): Candidate[] {
  // Part of a year can miss a whole season, which would look like a change of habits.
  const fullYears = new Set(rows.filter((r) => !r.isPartial).map((r) => r.year));
  const years = Array.from(groupBy(days, (d) => d.date.getFullYear()))
    .filter(([year, list]) => fullYears.has(year) && list.length >= MIN_YEAR_DAYS)
    .sort(([a], [b]) => a - b);
  if (years.length < 2) return [];

  const candidates: Candidate[] = [];
  const [firstYear, firstDays] = years[0];
  const [lastYear, lastDays] = years[years.length - 1];

  for (const { activity } of links) {
    const name = strong(`"${activity}"`);
    const shareOf = (list: TrackedDay[]) =>
      list.filter((d) => d.activities.has(activity)).length / list.length;
    const shares = years.map(([, list]) => shareOf(list));
    const first = shares[0];
    const last = shares[shares.length - 1];

    const both =
      (first * firstDays.length + last * lastDays.length) / (firstDays.length + lastDays.length);
    const error = Math.sqrt(both * (1 - both) * (1 / firstDays.length + 1 / lastDays.length));
    const change = (last - first) * 100;
    const strength = error > 0 ? Math.abs(last - first) / error : 0;
    if (strength >= MIN_STRENGTH && Math.abs(change) >= MIN_SHARE_CHANGE) {
      candidates.push({
        kind: change > 0 ? "rising" : "fading",
        activity,
        strength,
        text: rich`${name} went from ${strong(`${Math.round(first * 100)}%`)} of your days in ${firstYear} to ${strong(`${Math.round(last * 100)}%`)} in ${lastYear}.`,
      });
    }

    const range = (Math.max(...shares) - Math.min(...shares)) * 100;
    const overall = mean(shares) * 100;
    if (years.length >= HABIT_MIN_YEARS && overall >= HABIT_MIN_PCT && range <= HABIT_MAX_RANGE) {
      candidates.push({
        kind: "habit",
        activity,
        strength: MIN_STRENGTH + (HABIT_MAX_RANGE - range) / 5,
        text: rich`${name} is your steadiest habit: around ${strong(`${Math.round(overall)}%`)} of your days, from ${firstYear} to ${lastYear}.`,
      });
    }
  }
  return candidates;
}

function getYearInsights(
  entries: ScoredEntry[],
  rows: YearOverYearRow[],
  moodOrder: string[],
): Candidate[] {
  const candidates: Candidate[] = [];

  const fullYears = rows.filter((r) => !r.isPartial).sort((a, b) => b.avgMood - a.avgMood);
  if (fullYears.length >= 2) {
    const [best, second] = fullYears;
    const moodsOf = (year: number) =>
      entries.filter((e) => e.date.getFullYear() === year).map((e) => e.moodValue);
    const variance = (values: number[], average: number) =>
      mean(values.map((v) => (v - average) ** 2)) / values.length;
    const error = Math.sqrt(
      variance(moodsOf(best.year), best.avgMood) + variance(moodsOf(second.year), second.avgMood),
    );
    const strength = error > 0 ? (best.avgMood - second.avgMood) / error : 0;
    if (strength >= MIN_STRENGTH) {
      candidates.push({
        kind: "bestYear",
        strength,
        text: rich`${strong(best.year)} was clearly your best year for mood, averaging ${strong(formatMood(best.avgMood, moodOrder))}.`,
      });
    }
  }

  // A year in progress always looks "down" against a complete one.
  rows.forEach((row, i) => {
    const change = row.entryCountDeltaPct;
    if (change === null || row.isPartial || rows[i - 1]?.isPartial) return;
    if (Math.abs(change) < MIN_ENTRY_CHANGE_PCT) return;
    candidates.push({
      kind: "logging",
      strength: MIN_STRENGTH + Math.abs(change) / 50,
      text: rich`You logged ${signedPct(change)} entries in ${strong(row.year)} compared with the year before.`,
    });
  });
  return candidates;
}

function getScaleInsights(scales: ScaleStat[]): Candidate[] {
  return scales.flatMap((scale) => {
    const r = scale.moodCorrelation;
    if (r === null || Math.abs(r) < MIN_SCALE_CORRELATION) return [];
    const direction = r > 0 ? "higher" : "lower";
    return [
      {
        kind: "scale" as const,
        strength: Math.abs(r) * Math.sqrt(scale.entriesLogged),
        text: rich`When ${strong(`"${scale.name}"`)} is higher, your mood tends to be ${{ text: direction, tone: r > 0 ? "positive" : "negative" }}, over ${strong(scale.entriesLogged)} entries.`,
      },
    ];
  });
}

function getAnniversary(startDate: Date): Insight | null {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const next = new Date(startDate);
  next.setFullYear(now.getFullYear());
  if (next < today) next.setFullYear(now.getFullYear() + 1);

  const years = next.getFullYear() - startDate.getFullYear();
  const daysAway = Math.round((next.getTime() - today.getTime()) / MS_PER_DAY);
  if (years < 1 || daysAway > ANNIVERSARY_DAYS) return null;

  const when = next.toLocaleDateString(undefined, { month: "long", day: "numeric" });
  return {
    kind: "anniversary",
    text: rich`Your ${strong(`${ordinal(years)} Daylio anniversary`)} is ${daysAway === 0 ? "today" : `on ${when}`}!`,
  };
}

/** The clearest patterns first, without repeating an activity or a kind too often. */
export function getInsights({
  entries,
  days,
  links,
  yearOverYear,
  scales,
  moodOrder,
}: {
  entries: ScoredEntry[];
  days: TrackedDay[];
  links: ActivityLink[];
  yearOverYear: YearOverYearRow[];
  scales: ScaleStat[];
  moodOrder: string[];
}): Insight[] {
  const candidates = [
    ...getLinkInsights(links),
    ...getHabitInsights(days, links, yearOverYear),
    ...getYearInsights(entries, yearOverYear, moodOrder),
    ...getScaleInsights(scales),
  ]
    .map((c) => ({ ...c, strength: Math.min(c.strength, MAX_STRENGTH) }))
    .sort((a, b) => b.strength - a.strength);

  const anniversary = getAnniversary(days[0].date);
  const limit = anniversary ? MAX_INSIGHTS - 1 : MAX_INSIGHTS;
  const picked: Insight[] = [];
  for (const candidate of candidates) {
    if (picked.length === limit) break;
    if (candidate.activity && picked.some((p) => p.activity === candidate.activity)) continue;
    if (picked.filter((p) => p.kind === candidate.kind).length === MAX_PER_KIND) continue;
    picked.push(candidate);
  }
  return anniversary ? [...picked, anniversary] : picked;
}
