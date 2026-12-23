import type { NotesAnalysisScope, ScoredEntry, WordFrequency } from "../types";
import { UNSPACED_SCRIPTS } from "../parser/normalizer";
import { COMMON_WORDS } from "./commonWords";

const MAX_TOP_WORDS = 60;
const MAX_WORDS_PER_MOOD = 4;
// Rare words look distinctive for a mood purely from small samples.
const MIN_MOOD_WORD_COUNT = 5;
/** Shorter words are mostly grammar. Search still finds them. In scripts like Japanese or Chinese
 * most words are two characters long. */
function isWorthShowing(word: string): boolean {
  return word.length >= (UNSPACED_SCRIPTS.test(word) ? 2 : 3) && !COMMON_WORDS.has(word);
}

function countWords(entries: ScoredEntry[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const e of entries) {
    for (const w of e.noteWords) {
      if (isWorthShowing(w)) counts.set(w, (counts.get(w) ?? 0) + 1);
    }
  }
  return counts;
}

function topWords(counts: Map<string, number>, limit: number): WordFrequency[] {
  return Array.from(counts.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function analyzeScope(
  entries: ScoredEntry[],
  label: string,
  moodOrder: string[],
): NotesAnalysisScope {
  const overallCounts = countWords(entries);
  const totalWordsOverall = entries.reduce((a, e) => a + e.noteWords.length, 0);

  const wordsByMood: NotesAnalysisScope["wordsByMood"] = [];
  const avgLengthByMood: NotesAnalysisScope["avgLengthByMood"] = [];

  for (const mood of moodOrder) {
    const moodEntries = entries.filter((e) => e.mood === mood);
    const moodCounts = countWords(moodEntries);
    const totalWordsInMood = moodEntries.reduce((a, e) => a + e.noteWords.length, 0);
    const notesInMood = moodEntries.filter((e) => e.noteWords.length > 0).length;

    // Lift: how much more often a word appears in this mood than overall.
    const words = Array.from(moodCounts.entries())
      .filter(([, count]) => count >= MIN_MOOD_WORD_COUNT)
      .map(([word, count]) => {
        const freqInMood = count / totalWordsInMood;
        const freqOverall = (overallCounts.get(word) ?? 0) / totalWordsOverall;
        return { word, lift: freqOverall > 0 ? freqInMood / freqOverall : 0 };
      })
      .sort((a, b) => b.lift - a.lift)
      .slice(0, MAX_WORDS_PER_MOOD)
      .map((c) => c.word);

    wordsByMood.push({ mood, words });
    avgLengthByMood.push({
      mood,
      avgWords: notesInMood > 0 ? totalWordsInMood / notesInMood : 0,
    });
  }

  return {
    label,
    topWords: topWords(overallCounts, MAX_TOP_WORDS),
    wordsByMood,
    avgLengthByMood,
    entriesWithNotes: entries.filter((e) => e.noteWords.length > 0).length,
    totalEntries: entries.length,
  };
}

export function getNotesAnalysis(
  entries: ScoredEntry[],
  moodOrder: string[],
): NotesAnalysisScope[] {
  const years = Array.from(new Set(entries.map((e) => e.date.getFullYear()))).sort(
    (a, b) => a - b,
  );
  const scopes = years.map((year) =>
    analyzeScope(
      entries.filter((e) => e.date.getFullYear() === year),
      String(year),
      moodOrder,
    ),
  );
  scopes.push(analyzeScope(entries, "All time", moodOrder));
  return scopes;
}
