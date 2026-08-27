import type { Entry } from "../types";
import type { RawDaylioRow } from "./csvParser";

/** Two, not three: plenty of real words are two letters ("yt", "tv", "ok"),
 * and the search box is where someone asks for one by name. What gets shown
 * unprompted applies its own, higher bar — see analytics/notes.ts. */
export const MIN_WORD_LENGTH = 2;

/** How long the stem after an apostrophe has to be before it counts as the
 * real word. Three letters is enough to tell a Romance elision from an
 * English contraction, where the fragment *after* the apostrophe is the
 * clitic and stripping would leave nonsense — "we'll" -> "ll", "it's" ->
 * "s". Those stay whole. */
const MIN_ELIDED_STEM = 3;

/** The determiners that elide in French, Italian and Catalan. A closed set
 * rather than "any one or two letters", so English keeps "y'all" and
 * "o'clock" whole instead of folding them into "all" and "clock". "d'you"
 * and "s'more" do still fold — d' and s' carry real elisions ("d'accord",
 * "s'il") and nothing short of a dictionary separates them — but those
 * spellings are rare enough to be worth the trade. */
const ELIDING_DETERMINERS = new Set(["l", "d", "j", "n", "c", "m", "t", "s", "qu", "un"]);

/** "l'art" and "art" are the same word. Romance languages glue a short
 * determiner to the front of a word with an apostrophe, so without this
 * they count separately and a search for "art" misses every "l'art". Only
 * the determiner goes; the stem is still matched whole afterwards, so this
 * never turns "art" into a match for "artiste". */
function stripElidedPrefix(token: string): string {
  const match = /^(\p{L}{1,2})'(\p{L}.*)$/u.exec(token);
  if (!match) return token;
  const [, determiner, stem] = match;
  return ELIDING_DETERMINERS.has(determiner) && stem.length >= MIN_ELIDED_STEM ? stem : token;
}

/** Splits text into lowercase word tokens, independent of language: strip
 * Daylio's literal `<br>` line breaks, lowercase, split on anything that
 * isn't a Unicode letter/number/apostrophe (so accented and non-Latin
 * scripts split correctly too — not just ASCII), normalize typographic
 * apostrophes, drop apostrophes left
 * hanging at either end, and fold away elided determiners. Exported because
 * the notes search box has to put what the user typed through the exact
 * same rules, or a query could never match what was indexed. */
export function splitWords(text: string): string[] {
  return text
    .replace(/<br\s*\/?>/gi, " ")
    // Phone keyboards autocorrect ' into the typographic ’, which the split
    // below would treat as a separator rather than part of the word. Folded
    // first, so a note typed on a phone and one typed on a laptop tokenize
    // to the same words instead of "we'll" one place and "we" + "ll" the other.
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .toLowerCase()
    .split(/[^\p{L}\p{N}']+/u)
    .map((token) => stripElidedPrefix(token.replace(/^'+|'+$/g, "")))
    .filter(Boolean);
}

/** Note text as indexable words: `splitWords`, minus very short tokens and
 * anything with no letters at all (bare numbers). No NLP, no stopword list
 * beyond that — stays correct regardless of what language the note is
 * written in (Plan.md §3, Tier 1 "Notes word analysis"). */
function tokenizeNote(text: string): string[] {
  return splitWords(text).filter(
    (w) => w.length >= MIN_WORD_LENGTH && /\p{L}/u.test(w),
  );
}

/** Converts raw CSV rows into normalized Entry objects. Scale and note text
 * are dropped here on purpose (Plan.md Part A §3) — parsing them fully is
 * future work — but the note's tokenized words are cheap to keep. */
export function normalizeRows(rows: RawDaylioRow[]): Entry[] {
  const entries: Entry[] = [];

  for (const row of rows) {
    const fullDate = (row.full_date ?? "").trim();
    const mood = (row.mood ?? "").trim();
    if (!fullDate || !mood) continue;

    const date = new Date(`${fullDate}T00:00:00`);
    if (Number.isNaN(date.getTime())) continue;

    const activities = (row.activities ?? "")
      .split("|")
      .map((a) => a.trim())
      .filter(Boolean);

    const noteWords = tokenizeNote(`${row.note_title ?? ""} ${row.note ?? ""}`);

    entries.push({
      fullDate,
      date,
      weekday: (row.weekday ?? "").trim(),
      time: (row.time ?? "").trim(),
      mood,
      activities,
      noteWords,
    });
  }

  entries.sort((a, b) => a.date.getTime() - b.date.getTime());
  return entries;
}
