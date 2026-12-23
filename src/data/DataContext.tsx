import { useMemo, useState, type ReactNode } from "react";
import type { DashboardData, Entry } from "../types";
import { applyMoodOrder, suggestMoodOrder } from "../parser/moodInference";
import { getHistoryHeader } from "../analytics/historyHeader";
import { getMonthlyMood, getYearlyReferences } from "../analytics/monthlyMood";
import { getYearOverYear } from "../analytics/yearOverYear";
import { getActivityStats } from "../analytics/activityStats";
import { getMoodDistribution } from "../analytics/moodDistribution";
import { getStandoutDays } from "../analytics/standoutDays";
import { getScaleStats } from "../analytics/scales";
import { getAchievements } from "../analytics/achievements";
import { getNotesAnalysis } from "../analytics/notes";
import { buildNoteSearchIndex } from "../analytics/noteSearch";
import { getYearInReview } from "../analytics/yearInReview";
import { getActivityLinks } from "../analytics/activityLinks";
import { getTrackedDays } from "../analytics/days";
import { getInsights } from "../analytics/insights";
import { clearSavedData, loadSavedData, saveData } from "../lib/savedData";
import { DataContext, type DataContextValue } from "./context";

export function DataProvider({ children }: { children: ReactNode }) {
  const [saved] = useState(loadSavedData);
  const [rawEntries, setRawEntries] = useState<Entry[] | null>(saved?.entries ?? null);
  const [moodOrder, setMoodOrder] = useState<string[] | null>(saved?.moodOrder ?? null);
  // Kept after a new upload, so the same moods do not have to be ordered again.
  const [previousOrder, setPreviousOrder] = useState(moodOrder);
  const [isSample, setIsSample] = useState(false);
  const [storageStatus, setStorageStatus] = useState<DataContextValue["storageStatus"]>(
    saved ? "saved" : "off",
  );

  const distinctMoods = useMemo(
    () => (rawEntries ? Array.from(new Set(rawEntries.map((e) => e.mood))) : []),
    [rawEntries],
  );

  const dashboardData = useMemo<DashboardData | null>(() => {
    if (!rawEntries || !moodOrder) return null;
    const scored = applyMoodOrder(rawEntries, moodOrder);
    if (scored.length === 0) return null;

    const yearOverYear = getYearOverYear(scored);
    const activityStats = getActivityStats(scored);
    const historyHeader = getHistoryHeader(scored);
    const monthlyMood = getMonthlyMood(scored);
    const scales = getScaleStats(scored);
    const days = getTrackedDays(scored);
    const activityLinks = getActivityLinks(days);

    return {
      moodOrder,
      historyHeader,
      monthlyMood,
      yearlyReferences: getYearlyReferences(scored),
      yearOverYear,
      activityStats,
      moodDistribution: getMoodDistribution(scored, moodOrder),
      standoutDays: getStandoutDays(scored, monthlyMood),
      scales,
      achievements: getAchievements(scored, moodOrder),
      notesAnalysis: getNotesAnalysis(scored, moodOrder),
      noteSearch: buildNoteSearchIndex(scored, moodOrder),
      yearInReview: getYearInReview(scored, moodOrder),
      insights: getInsights({
        entries: scored,
        days,
        links: activityLinks,
        yearOverYear,
        scales,
        moodOrder,
      }),
      entries: scored,
      days,
      activityLinks,
    };
  }, [rawEntries, moodOrder]);

  function store(entries: Entry[], order: string[]) {
    setStorageStatus(saveData({ entries, moodOrder: order }) ? "saved" : "failed");
  }

  function forgetSavedData() {
    clearSavedData();
    setStorageStatus("off");
  }

  const value: DataContextValue = {
    rawEntries,
    distinctMoods,
    moodOrder,
    dashboardData,
    isSample,
    loadEntries: (entries) => {
      setRawEntries(entries);
      setMoodOrder(null);
      setIsSample(false);
    },
    loadSample: (entries) => {
      setRawEntries(entries);
      setMoodOrder(suggestMoodOrder(entries).order);
      setIsSample(true);
    },
    storageStatus,
    previousOrder,
    confirmMoodOrder: (order, remember) => {
      setPreviousOrder(order);
      setMoodOrder(order);
      if (remember && rawEntries) store(rawEntries, order);
      else forgetSavedData();
    },
    saveInBrowser: () => {
      if (rawEntries && moodOrder) store(rawEntries, moodOrder);
    },
    forgetSavedData,
    reset: () => {
      setRawEntries(null);
      setMoodOrder(null);
    },
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
