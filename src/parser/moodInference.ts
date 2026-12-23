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

const normalize = (mood: string) => mood.trim().toLowerCase();

/** A starting order for the user to check, worst to best. `isKnown` is false when some moods are
 * neither Daylio's own nor in `previousOrder`: those come first, in no meaningful order. */
export function suggestMoodOrder(
  entries: Entry[],
  previousOrder: string[] | null = null,
): { order: string[]; isKnown: boolean } {
  const moods = Array.from(new Set(entries.map((e) => e.mood))).sort((a, b) => a.localeCompare(b));
  const candidates = [previousOrder ?? [], ...KNOWN_ORDERS].map((known) => {
    const ranks = new Map(known.map((mood, i) => [normalize(mood), i]));
    const rankOf = (mood: string) => ranks.get(normalize(mood)) ?? -1;
    return { rankOf, missing: moods.filter((mood) => rankOf(mood) === -1).length };
  });
  const best = candidates.reduce((a, b) => (b.missing < a.missing ? b : a));

  return {
    order: moods.sort((a, b) => best.rankOf(a) - best.rankOf(b)),
    isKnown: best.missing === 0,
  };
}

export function applyMoodOrder(entries: Entry[], moodOrder: string[]): ScoredEntry[] {
  const index = new Map(moodOrder.map((mood, i) => [mood, i]));
  return entries
    .filter((e) => index.has(e.mood))
    .map((e) => ({ ...e, moodValue: index.get(e.mood)! }));
}
