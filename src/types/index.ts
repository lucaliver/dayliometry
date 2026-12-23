/** "5/4" is a valid reading: see LADDER_SLOTS in analytics/scales.ts. */
export interface EntryScale {
  name: string;
  value: number; // slot on the ladder, 1 = lowest
  levels: number;
  label: string | null;
}

/** Note text is deliberately not kept, only its words. */
export interface Entry {
  fullDate: string; // ISO yyyy-mm-dd
  date: Date;
  weekday: string;
  time: string;
  mood: string;
  activities: string[];
  scales: EntryScale[];
  noteWords: string[];
}

export interface ScoredEntry extends Entry {
  moodValue: number; // 0 = worst mood, moodOrder.length - 1 = best mood
}

/** All the entries of a day together. */
export interface TrackedDay {
  date: Date;
  number: number; // consecutive days have consecutive numbers
  month: string; // YYYY-MM
  avgMood: number;
  activities: Set<string>;
}

export interface MoodDifference {
  difference: number; // in moods, against the other tracked days of the same months
  days: number;
  strength: number; // standard errors from zero
  isClear: boolean; // unlikely to be chance
}

/** Null with too few days to compare. */
export interface ActivityLink {
  activity: string;
  sameDay: MoodDifference | null;
  nextDay: MoodDifference | null;
}

export interface ActivityDetail {
  activity: string;
  daysWithIt: number;
  pctDays: number;
  firstDate: Date;
  lastDate: Date;
  trend: {
    unit: "year" | "month";
    periods: { period: string; pctDays: number | null }[]; // null = nothing tracked
  };
  moods: { mood: string; pct: number; pctOthers: number | null }[]; // worst -> best
  companions: { activity: string; pctDays: number; pctOthers: number; strength: number }[];
}

export interface Insight {
  kind:
    | "better"
    | "worse"
    | "nextDay"
    | "rising"
    | "fading"
    | "habit"
    | "bestYear"
    | "logging"
    | "scale"
    | "anniversary";
  text: RichText;
  activity?: string;
}

export interface HistoryHeaderData {
  startDate: Date;
  endDate: Date;
  totalDaySpan: number;
  daysTracked: number;
  entriesPerWeek: number;
}

export interface MonthlyMoodPoint {
  month: string; // YYYY-MM
  avgMood: number | null; // null = no entries that month
  movingAvg3: number | null;
  count: number;
  totalWords: number;
}

export interface YearlyMoodReference {
  year: number;
  avgMood: number;
}

export interface ComparedPeriod {
  from: Date;
  to: Date;
}

export interface YearOverYearRow {
  year: number;
  isPartial: boolean;
  avgMood: number;
  entryCount: number;
  activityDiversity: number;
  avgMoodDeltaPct: number | null;
  entryCountDeltaPct: number | null;
  activityDiversityDeltaPct: number | null;
  comparedPeriod: ComparedPeriod | null; // part of the previous year used, null when all of it
}

export interface ActivityYearStat {
  activity: string;
  byYear: { year: number; pctDays: number }[];
  trend: number; // percentage-point change from first to last year present
  overallPctDays: number;
}

export interface MoodDistributionRow {
  year: number;
  counts: Record<string, number>;
  percentages: Record<string, number>;
}

export interface StandoutDaysResult {
  best: ScoredEntry[];
  bestMonth: { month: string; avgMood: number; count: number } | null;
}

export interface RichTextPart {
  text: string;
  tone?: "strong" | "positive" | "negative";
}

export type RichText = RichTextPart[];

export interface Achievement {
  id: string;
  title: string;
  description: RichText;
}

export interface WordFrequency {
  word: string;
  count: number;
}

export interface NotesAnalysisScope {
  label: string;
  topWords: WordFrequency[];
  wordsByMood: { mood: string; words: string[] }[]; // worst -> best, same order as moodOrder
  avgLengthByMood: { mood: string; avgWords: number }[]; // worst -> best
  entriesWithNotes: number;
  totalEntries: number;
}

export interface VocabularyWord {
  word: string;
  mentions: number;
}

export interface WordPosting {
  note: number;
  mentions: number;
}

/** Inverted index over the words of every note. Postings point into `notes`, which is sorted by
 * date. */
export interface NoteSearchIndex {
  notes: ScoredEntry[]; // entries that actually have a note, oldest first
  moodOrder: string[]; // worst -> best
  vocabulary: VocabularyWord[]; // most-written first
  postings: Map<string, WordPosting[]>;
  notesByMood: Map<string, number>; // mood label -> notes written in it
  /** Continuous: periods without notes are included. */
  trendGranularity: "year" | "month";
  trendPeriods: string[]; // "2024" or "2024-03", chronological
  notesByPeriod: Map<string, number>;
  baselineAvgMood: number;
}

export interface WordMoodStat {
  mood: string;
  mentions: number;
  notes: number;
  notesInMood: number;
  share: number;
}

export interface WordPeriodStat {
  period: string; // "2024" or "2024-03"
  mentions: number;
  mentionsByMood: Record<string, number>;
  notes: number;
  notesInPeriod: number;
  /** 0-100, null when no notes at all were written in the period. */
  share: number | null;
}

export interface WordSearchResult {
  word: string;
  mentions: number;
  notes: number;
  totalNotes: number;
  share: number; // 0-100 of all notes
  firstSeen: Date;
  lastSeen: Date;
  avgMood: number; // avg moodValue of notes containing the word
  baselineAvgMood: number;
  byMood: WordMoodStat[];
  byPeriod: WordPeriodStat[];
  companions: { word: string; notes: number; lift: number }[];
}

/** Users may post this publicly, so nothing from the notes belongs here. */
export interface YearInReviewData {
  label: string;
  year: number | null; // null for "All time"
  isPartial: boolean;
  avgMood: number; // 0 = worst mood, moodOrder.length - 1 = best mood
  avgMoodDeltaPct: number | null; // vs. the same period of the previous calendar year; null when not comparable
  comparesPartOfYear: boolean;
  entryCount: number;
  daysTracked: number;
  spanDays: number;
  activityDiversity: number;
  moodPercentages: Record<string, number>;
  topActivities: { activity: string; pctDays: number }[];
  bestDay: { date: Date; moodValue: number } | null;
  monthlySparkline: (number | null)[]; // null = no entries that month
}

export interface ScaleLevelStat {
  value: number;
  label: string; // the level's name, or its slot number when unnamed
  count: number;
  pctDays: number; // 0-100 of the entries that logged this scale
  avgMood: number; // 0 = worst mood, same units as ScoredEntry.moodValue
}

export interface ScaleWeekdayStat {
  dayIndex: number; // 0 = Monday
  weekday: string;
  avgValue: number | null; // null = never logged on this weekday
  count: number;
}

/** Continuous: months without readings carry nulls. */
export interface ScaleMonthPoint {
  month: string; // YYYY-MM
  avgValue: number | null;
  avgMood: number | null;
  count: number;
}

export interface ScaleActivityLink {
  activity: string;
  highPct: number; // 0-100 of high-level days
  lowPct: number; // 0-100 of low-level days
  diff: number; // percentage points, highPct - lowPct
}

export interface ScaleContrast {
  highLabel: string; // e.g. "Good-Great", built from the level names
  lowLabel: string;
  highDays: number;
  lowDays: number;
  moreOnHigh: ScaleActivityLink[]; // biggest positive diff first
  moreOnLow: ScaleActivityLink[]; // biggest negative diff first
}

export interface ScaleStat {
  name: string;
  ladderMax: number;
  levels: number;
  entriesLogged: number;
  totalEntries: number;
  firstDate: Date;
  lastDate: Date;
  avgValue: number;
  topLevel: ScaleLevelStat;
  levelStats: ScaleLevelStat[]; // worst -> best, matching moodOrder's direction
  baselineAvgMood: number;
  /** Spearman, -1 to 1. Null with too few entries or a single level. */
  moodCorrelation: number | null;
  byMonth: ScaleMonthPoint[]; // empty when the scale is too young to trend
  byWeekday: ScaleWeekdayStat[]; // empty when too thin to split seven ways
  contrast: ScaleContrast | null;
}

export interface DashboardData {
  moodOrder: string[]; // worst -> best
  historyHeader: HistoryHeaderData;
  monthlyMood: MonthlyMoodPoint[];
  yearlyReferences: YearlyMoodReference[];
  yearOverYear: YearOverYearRow[];
  activityStats: ActivityYearStat[];
  moodDistribution: MoodDistributionRow[];
  standoutDays: StandoutDaysResult;
  scales: ScaleStat[]; // empty when the export tracks no scales at all
  achievements: Achievement[];
  notesAnalysis: NotesAnalysisScope[];
  noteSearch: NoteSearchIndex;
  yearInReview: YearInReviewData[];
  insights: Insight[];
  entries: ScoredEntry[];
  days: TrackedDay[];
  activityLinks: ActivityLink[];
}
