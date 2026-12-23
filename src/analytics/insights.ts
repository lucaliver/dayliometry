import type { ActivityYearStat, RichText, YearOverYearRow } from "../types";
import { rich, signedPct, strong } from "../lib/richText";

/** Moods are stored from 0 but Daylio counts them from 1. */
function formatMood(value: number, moodOrder: string[]): string {
  return (value + 1).toFixed(2) + `/${moodOrder.length}`;
}

function ordinal(n: number): string {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

function formatOrdinalDate(date: Date): string {
  const month = date.toLocaleDateString(undefined, { month: "long" });
  return `${ordinal(date.getDate())} ${month} ${date.getFullYear()}`;
}

function getAnniversaryInsight(startDate: Date): RichText | null {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const next = new Date(startDate);
  next.setFullYear(now.getFullYear());
  if (next.getTime() < today.getTime()) next.setFullYear(now.getFullYear() + 1);

  const years = next.getFullYear() - startDate.getFullYear();
  if (years < 1) return null;

  return rich`On ${strong(formatOrdinalDate(next))}, it'll be your ${strong(`${ordinal(years)} Daylio anniversary`)}!`;
}

export function getInsights(
  yearOverYear: YearOverYearRow[],
  activityStats: ActivityYearStat[],
  moodOrder: string[],
  startDate: Date,
): RichText[] {
  const insights: RichText[] = [];

  const fullYears = yearOverYear.filter((y) => !y.isPartial);
  const candidateYears = fullYears.length > 0 ? fullYears : yearOverYear;
  const bestYear = [...candidateYears].sort((a, b) => b.avgMood - a.avgMood)[0];
  if (bestYear) {
    insights.push(
      rich`${strong(bestYear.year)} was your best-tracked year for mood, averaging ${formatMood(bestYear.avgMood, moodOrder)}${bestYear.isPartial ? " (partial year)" : ""}.`,
    );
  }

  // A year in progress always looks "down" against a complete one.
  let biggestEntryChange: YearOverYearRow | null = null;
  for (let i = 0; i < yearOverYear.length; i++) {
    const row = yearOverYear[i];
    if (row.entryCountDeltaPct === null || row.isPartial || yearOverYear[i - 1]?.isPartial) {
      continue;
    }
    if (!biggestEntryChange || Math.abs(row.entryCountDeltaPct!) > Math.abs(biggestEntryChange.entryCountDeltaPct!)) {
      biggestEntryChange = row;
    }
  }
  if (biggestEntryChange) {
    if (Math.round(biggestEntryChange.entryCountDeltaPct!) !== 0) {
      insights.push(
        rich`Logging activity in ${strong(biggestEntryChange.year)} changed ${signedPct(biggestEntryChange.entryCountDeltaPct!)} vs. the year before.`,
      );
    }
  }

  const meaningfulActivities = activityStats.filter((a) => a.byYear.length > 1);
  const mostImproved = [...meaningfulActivities].sort((a, b) => b.trend - a.trend)[0];
  if (mostImproved && mostImproved.trend > 1) {
    insights.push(
      rich`${strong(`"${mostImproved.activity}"`)} climbed the most: ${signedPct(mostImproved.trend)} of tracked days from first year to last.`,
    );
  }

  const mostDeclined = [...meaningfulActivities].sort((a, b) => a.trend - b.trend)[0];
  if (mostDeclined && mostDeclined.trend < -1) {
    insights.push(
      rich`${strong(`"${mostDeclined.activity}"`)} faded the most: ${signedPct(mostDeclined.trend)} of tracked days from first year to last.`,
    );
  }

  const stableCandidates = meaningfulActivities.filter((a) => a.overallPctDays > 5);
  const mostStable = [...stableCandidates].sort(
    (a, b) => Math.abs(a.trend) - Math.abs(b.trend),
  )[0];
  if (mostStable) {
    insights.push(
      rich`${strong(`"${mostStable.activity}"`)} has been the most consistent habit, holding steady at around ${strong(`${mostStable.overallPctDays.toFixed(0)}%`)} of tracked days.`,
    );
  }

  const anniversary = getAnniversaryInsight(startDate);
  if (anniversary) insights.push(anniversary);

  return insights.slice(0, 6);
}
