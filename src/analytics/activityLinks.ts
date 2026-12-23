import type { ActivityLink, MoodDifference, TrackedDay } from "../types";
import { groupBy } from "../lib/collections";

/** On each side of a comparison. */
export const MIN_DAYS = 10;

/** How many standard errors from zero a difference must be. Strict, because with 100 activities a
 * looser limit would let chance findings through. */
export const MIN_STRENGTH = 3;

/** Differences shown as "0.0" are not worth showing. */
const MIN_SHOWN_DIFFERENCE = 0.05;

interface Totals {
  count: number;
  sum: number;
  squares: number;
}

function sumMoods(days: TrackedDay[]): Totals {
  const totals = { count: 0, sum: 0, squares: 0 };
  for (const { avgMood } of days) {
    totals.count += 1;
    totals.sum += avgMood;
    totals.squares += avgMood * avgMood;
  }
  return totals;
}

function sumMoodsByMonth(days: TrackedDay[]): Map<string, Totals> {
  return new Map(
    Array.from(
      groupBy(days, (d) => d.month),
      ([month, group]) => [month, sumMoods(group)],
    ),
  );
}

const spread = (t: Totals) => (t.count > 0 ? t.squares - (t.sum * t.sum) / t.count : 0);

/** Average mood of some days against all the others. Days are only compared within the same month:
 * otherwise a summer activity would get the credit for summer. */
function compareMood(some: Map<string, Totals>, all: Map<string, Totals>): MoodDifference | null {
  let days = 0;
  let otherDays = 0;
  let weights = 0;
  let weighted = 0;
  let squares = 0;
  let groups = 0;

  for (const [month, a] of some) {
    const total = all.get(month)!;
    const b = {
      count: total.count - a.count,
      sum: total.sum - a.sum,
      squares: total.squares - a.squares,
    };
    if (b.count === 0) continue;

    const weight = (a.count * b.count) / (a.count + b.count);
    days += a.count;
    otherDays += b.count;
    weights += weight;
    weighted += weight * (a.sum / a.count - b.sum / b.count);
    squares += spread(a) + spread(b);
    groups += 2;
  }

  if (days < MIN_DAYS || otherDays < MIN_DAYS || days + otherDays <= groups) return null;

  const difference = weighted / weights;
  const variance = Math.max(squares / (days + otherDays - groups), 1e-6);
  const strength = Math.abs(difference) / Math.sqrt(variance / weights);
  return {
    difference,
    days,
    strength,
    isClear: strength >= MIN_STRENGTH && Math.abs(difference) >= MIN_SHOWN_DIFFERENCE,
  };
}

/** How mood differs on the days with each activity, and on the days right after them. */
export function getActivityLinks(days: TrackedDay[]): ActivityLink[] {
  const allByMonth = sumMoodsByMonth(days);
  const following = days.filter((day, i) => i > 0 && days[i - 1].number === day.number - 1);
  const followingByMonth = sumMoodsByMonth(following);

  const daysWith = new Map<string, TrackedDay[]>();
  const daysAfter = new Map<string, TrackedDay[]>();
  const add = (map: Map<string, TrackedDay[]>, activity: string, day: TrackedDay) => {
    const list = map.get(activity);
    if (list) list.push(day);
    else map.set(activity, [day]);
  };
  days.forEach((day, i) => {
    const next = days[i + 1];
    for (const activity of day.activities) {
      add(daysWith, activity, day);
      if (next && next.number === day.number + 1) add(daysAfter, activity, next);
    }
  });

  return Array.from(daysWith, ([activity, list]) => ({
    activity,
    sameDay: compareMood(sumMoodsByMonth(list), allByMonth),
    nextDay: compareMood(sumMoodsByMonth(daysAfter.get(activity) ?? []), followingByMonth),
  }));
}
