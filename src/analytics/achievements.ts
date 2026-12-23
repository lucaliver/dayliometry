import type { Achievement, ScoredEntry } from "../types";
import { formatDate } from "../lib/format";
import { rich, strong } from "../lib/richText";
import { minutesOfDay, MS_PER_DAY } from "../lib/date";

/** Set so a badge means a real pattern, not a one-off accident. */
const MIN_ODD_HOUR_ENTRIES = 10;
const MIN_ACTIVITY_STREAK = 7;
const MIN_ONE_HIT_ACTIVITIES = 5;
const MIN_SILENT_DAYS = 14;
const MIN_IDENTICAL_DAYS = 5;
const MIN_LONG_NOTE_WORDS = 150;
const MIN_COMPLETIONIST_ACTIVITIES = 10;
/** "Never mentioned again" and "across your whole history" mean nothing on a new account. */
const MIN_ENTRIES_FOR_HISTORY_BADGES = 30;

function parseHour(time: string): number | null {
  const minutes = minutesOfDay(time);
  return minutes === null ? null : Math.floor(minutes / 60);
}

function dayDiff(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00`);
  const db = new Date(`${b}T00:00:00`);
  return Math.round((db.getTime() - da.getTime()) / MS_PER_DAY);
}

function activitySetKey(activities: string[]): string {
  return [...activities].sort().join("|");
}

function findNightOwl(entries: ScoredEntry[]): Achievement | null {
  const count = entries.filter((e) => {
    const h = parseHour(e.time);
    return h !== null && h >= 0 && h < 4;
  }).length;
  if (count < MIN_ODD_HOUR_ENTRIES) return null;
  return {
    id: "night-owl",
    title: "Night Owl",
    description: rich`${strong(count)} ${count === 1 ? "entry" : "entries"} logged between midnight and 4 AM, when the sane world was asleep.`,
  };
}

function findEarlyBird(entries: ScoredEntry[]): Achievement | null {
  const count = entries.filter((e) => {
    const h = parseHour(e.time);
    return h !== null && h >= 5 && h < 7;
  }).length;
  if (count < MIN_ODD_HOUR_ENTRIES) return null;
  return {
    id: "early-bird",
    title: "Early Bird",
    description: rich`${strong(count)} ${count === 1 ? "entry" : "entries"} logged before 7 AM. Rise and shine.`,
  };
}

function findTheRegular(entries: ScoredEntry[]): Achievement | null {
  const byActivity = new Map<string, Set<string>>();
  for (const e of entries) {
    for (const a of e.activities) {
      if (!byActivity.has(a)) byActivity.set(a, new Set());
      byActivity.get(a)!.add(e.fullDate);
    }
  }

  let best: { activity: string; streak: number } | null = null;
  for (const [activity, daySet] of byActivity) {
    const days = Array.from(daySet).sort();
    let streak = 1;
    let maxStreak = 1;
    for (let i = 1; i < days.length; i++) {
      streak = dayDiff(days[i - 1], days[i]) === 1 ? streak + 1 : 1;
      maxStreak = Math.max(maxStreak, streak);
    }
    if (!best || maxStreak > best.streak) best = { activity, streak: maxStreak };
  }

  if (!best || best.streak < MIN_ACTIVITY_STREAK) return null;
  return {
    id: "the-regular",
    title: "The Regular",
    description: rich`${strong(`"${best.activity}"`)} showed up ${strong(best.streak)} days in a row at one point. That's not a phase, that's a lifestyle.`,
  };
}

function findOneHitWonders(entries: ScoredEntry[]): Achievement | null {
  if (entries.length < MIN_ENTRIES_FOR_HISTORY_BADGES) return null;
  const daysByActivity = new Map<string, Set<string>>();
  for (const e of entries) {
    for (const a of e.activities) {
      if (!daysByActivity.has(a)) daysByActivity.set(a, new Set());
      daysByActivity.get(a)!.add(e.fullDate);
    }
  }
  const oneHit = Array.from(daysByActivity.entries()).filter(([, days]) => days.size === 1);
  if (oneHit.length < MIN_ONE_HIT_ACTIVITIES) return null;
  return {
    id: "one-hit-wonders",
    title: "One-Hit Wonders",
    description: rich`${strong(oneHit.length)} activities you logged exactly once and never mentioned again, including ${strong(`"${oneHit[0][0]}."`)}`,
  };
}

function findGreatDisappearance(entries: ScoredEntry[]): Achievement | null {
  const days = Array.from(new Set(entries.map((e) => e.fullDate))).sort();
  let maxGap = 0;
  let start = "";
  let end = "";
  for (let i = 1; i < days.length; i++) {
    const gap = dayDiff(days[i - 1], days[i]);
    if (gap > maxGap) {
      maxGap = gap;
      start = days[i - 1];
      end = days[i];
    }
  }
  if (maxGap < MIN_SILENT_DAYS) return null;
  return {
    id: "great-disappearance",
    title: "The Great Disappearance",
    description: rich`Your longest break from logging lasted ${strong(maxGap)} days, between ${strong(formatDate(new Date(`${start}T00:00:00`)))} and ${strong(formatDate(new Date(`${end}T00:00:00`)))}.`,
  };
}

function findGroundhogDay(entries: ScoredEntry[]): Achievement | null {
  const byCombo = new Map<string, { activities: string[]; days: Set<string> }>();
  for (const e of entries) {
    if (e.activities.length < 2) continue;
    const key = activitySetKey(e.activities);
    if (!byCombo.has(key)) byCombo.set(key, { activities: e.activities, days: new Set() });
    byCombo.get(key)!.days.add(e.fullDate);
  }

  let best: { activities: string[]; days: number } | null = null;
  for (const { activities, days } of byCombo.values()) {
    if (!best || days.size > best.days) best = { activities, days: days.size };
  }

  if (!best || best.days < MIN_IDENTICAL_DAYS) return null;
  return {
    id: "groundhog-day",
    title: "Groundhog Day",
    description: rich`You logged this exact same set of activities on ${strong(best.days)} different days: ${strong(`"${best.activities.join(", ")}."`)}`,
  };
}

function findWarAndPeace(entries: ScoredEntry[]): Achievement | null {
  const wordiest = [...entries].sort((a, b) => b.noteWords.length - a.noteWords.length)[0];
  if (!wordiest || wordiest.noteWords.length < MIN_LONG_NOTE_WORDS) return null;
  return {
    id: "war-and-peace",
    title: "War and Peace",
    description: rich`Your longest note ran ${strong(wordiest.noteWords.length)} words, on ${strong(formatDate(wordiest.date))}.`,
  };
}

function findMoodRollercoaster(entries: ScoredEntry[], moodOrder: string[]): Achievement | null {
  let biggest: { swing: number; a: ScoredEntry; b: ScoredEntry } | null = null;
  for (let i = 1; i < entries.length; i++) {
    // Neighbouring entries can be weeks apart if logging stopped in between.
    if (dayDiff(entries[i - 1].fullDate, entries[i].fullDate) > 1) continue;
    const swing = Math.abs(entries[i].moodValue - entries[i - 1].moodValue);
    if (!biggest || swing > biggest.swing) biggest = { swing, a: entries[i - 1], b: entries[i] };
  }
  const threshold = Math.max(2, moodOrder.length - 1);
  if (!biggest || biggest.swing < threshold) return null;
  return {
    id: "mood-rollercoaster",
    title: "Mood Rollercoaster",
    description: rich`Biggest back-to-back swing: ${strong(`"${biggest.a.mood}"`)} on ${strong(formatDate(biggest.a.date))}, then ${strong(`"${biggest.b.mood}"`)} on ${strong(formatDate(biggest.b.date))}.`,
  };
}

export function getAchievements(entries: ScoredEntry[], moodOrder: string[]): Achievement[] {
  if (entries.length === 0) return [];

  const first = entries[0];
  const originStory: Achievement = {
    id: "origin-story",
    title: "The Origin Story",
    description: rich`Your very first entry was on ${strong(formatDate(first.date))}, feeling ${strong(`"${first.mood}."`)}`,
  };

  const totalActivities = new Set(entries.flatMap((e) => e.activities)).size;
  const completionist: Achievement | null =
    totalActivities >= MIN_COMPLETIONIST_ACTIVITIES &&
    entries.length >= MIN_ENTRIES_FOR_HISTORY_BADGES
      ? {
          id: "completionist",
          title: "The Completionist",
          description: rich`${strong(totalActivities)} different activities logged across your whole history.`,
        }
      : null;

  const conditional = [
    findNightOwl(entries),
    findEarlyBird(entries),
    findTheRegular(entries),
    findOneHitWonders(entries),
    findGreatDisappearance(entries),
    findGroundhogDay(entries),
    findWarAndPeace(entries),
    findMoodRollercoaster(entries, moodOrder),
  ].filter((a): a is Achievement => a !== null);

  return [originStory, ...conditional.slice(0, 6), ...(completionist ? [completionist] : [])];
}
