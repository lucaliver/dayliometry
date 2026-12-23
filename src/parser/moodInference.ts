import type { Entry, ScoredEntry } from "../types";

/** Daylio's default moods, worst to best, per language. */
const KNOWN_ORDERS: string[][] = [
  ["awful", "bad", "meh", "good", "rad"],
  ["orribile", "male", "così così", "bene", "alla grande"],
  ["horrible", "mal", "regular", "bien", "genial"],
  ["horrible", "mauvais", "moyen", "bien", "super"],
  ["schrecklich", "schlecht", "geht so", "gut", "super"],
  ["péssimo", "mau", "mais ou menos", "bom", "ótimo"],
];

export function inferMoodOrder(entries: Entry[]): string[] {
  const distinct = Array.from(new Set(entries.map((e) => e.mood)));
  const normalize = (s: string) => s.trim().toLowerCase();
  const distinctNormalized = new Set(distinct.map(normalize));

  for (const known of KNOWN_ORDERS) {
    if (
      known.length === distinct.length &&
      known.every((label) => distinctNormalized.has(label))
    ) {
      return known.map(
        (label) => distinct.find((d) => normalize(d) === label) ?? label,
      );
    }
  }

  return [...distinct].sort((a, b) => a.localeCompare(b));
}

export function applyMoodOrder(entries: Entry[], moodOrder: string[]): ScoredEntry[] {
  const index = new Map(moodOrder.map((mood, i) => [mood, i]));
  return entries
    .filter((e) => index.has(e.mood))
    .map((e) => ({ ...e, moodValue: index.get(e.mood)! }));
}
