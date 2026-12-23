import type { Entry, EntryScale } from "../types";
import type { RawDaylioRow } from "./csvParser";
import { minutesOfDay } from "../lib/date";

/** Two letters, so search can find words like "tv" and "yt". */
export const MIN_WORD_LENGTH = 2;

/** Scripts written without spaces between words. */
export const UNSPACED_SCRIPTS =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

const segmenter =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "word" })
    : null;

/** "l'art" counts as "art". Going by length alone works in any language and keeps "it's" and
 * "we'll" whole. */
function stripShortPrefix(token: string): string {
  return token.replace(/^\p{L}{1,2}'(?=\p{L}{3})/u, "");
}

/** Works in any language and script. Also used on search queries, which must follow the same
 * rules. */
export function splitWords(text: string): string[] {
  return (
    text
      .replace(/<br\s*\/?>/gi, " ")
      // Phone keyboards turn ' into a typographic apostrophe.
      .replace(/[\u2018\u2019\u02bc]/g, "'")
      .normalize("NFC")
      .toLowerCase()
      // Many scripts write vowels as separate marks.
      .split(/[^\p{L}\p{M}\p{N}']+/u)
      .flatMap((token) =>
        segmenter && UNSPACED_SCRIPTS.test(token)
          ? Array.from(segmenter.segment(token), (s) => s.segment)
          : stripShortPrefix(token.replace(/^'+|'+$/g, "")),
      )
      .filter(Boolean)
  );
}

function tokenizeNote(text: string): string[] {
  return splitWords(text).filter(
    (w) => /\p{L}/u.test(w) && (w.length >= MIN_WORD_LENGTH || /\p{Script=Han}/u.test(w)),
  );
}

/** "Sleep quality: Good (4/5)". Daylio separates the parts with non-breaking spaces, which \s
 * matches. */
const SCALE_WITH_LABEL = /^(.+?):\s*(.+?)\s*\((\d+)\s*\/\s*(\d+)\)$/;

/** "Sleep quality: 4/5", when the levels have no names. */
const SCALE_BARE = /^(.+?):\s*(\d+)\s*\/\s*(\d+)$/;

/** The number is a slot out of five, not a fraction: see LADDER_SLOTS in analytics/scales.ts. */
export function parseScales(raw: string): EntryScale[] {
  const scales: EntryScale[] = [];

  for (const part of raw.split("|")) {
    const text = part.trim();
    if (!text) continue;

    const labelled = SCALE_WITH_LABEL.exec(text);
    const bare = labelled ? null : SCALE_BARE.exec(text);
    if (!labelled && !bare) continue;

    const name = (labelled ?? bare!)[1].trim();
    const label = labelled ? labelled[2].trim() : null;
    const value = Number(labelled ? labelled[3] : bare![2]);
    const levels = Number(labelled ? labelled[4] : bare![3]);
    if (!name || value < 1 || levels < 1) continue;

    scales.push({ name, value, levels, label: label || null });
  }

  return scales;
}

/** Note text is dropped on purpose: only its words are kept. */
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

    const scales = parseScales(row.scales ?? "");

    const noteWords = tokenizeNote(`${row.note_title ?? ""} ${row.note ?? ""}`);

    entries.push({
      fullDate,
      date,
      time: (row.time ?? "").trim(),
      mood,
      activities,
      scales,
      noteWords,
    });
  }

  entries.sort(
    (a, b) =>
      a.date.getTime() - b.date.getTime() ||
      (minutesOfDay(a.time) ?? 0) - (minutesOfDay(b.time) ?? 0),
  );
  return entries;
}
