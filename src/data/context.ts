import { createContext } from "react";
import type { DashboardData, Entry } from "../types";

export interface DataContextValue {
  rawEntries: Entry[] | null;
  distinctMoods: string[];
  moodOrder: string[] | null;
  previousOrder: string[] | null;
  dashboardData: DashboardData | null;
  isSample: boolean;
  loadEntries: (entries: Entry[]) => void;
  loadSample: (entries: Entry[]) => void;
  storageStatus: "off" | "saved" | "failed";
  confirmMoodOrder: (order: string[], remember: boolean) => void;
  saveInBrowser: () => void;
  forgetSavedData: () => void;
  reset: () => void;
}

export const DataContext = createContext<DataContextValue | null>(null);
