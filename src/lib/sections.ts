import {
  mdiCalendarStar,
  mdiChartBoxOutline,
  mdiChartDonut,
  mdiChartLine,
  mdiCompareHorizontal,
  mdiEmoticonHappyOutline,
  mdiGrid,
  mdiLightbulbOnOutline,
  mdiLinkVariant,
  mdiNoteTextOutline,
  mdiShareVariant,
  mdiSwapVertical,
  mdiTrophyOutline,
  mdiTuneVariant,
  mdiViewDashboardOutline,
  mdiViewGridOutline,
} from "@mdi/js";

export const SECTIONS = {
  history: { label: "History", icon: mdiChartBoxOutline, color: "#13b890" },
  insights: { label: "Key insights", icon: mdiLightbulbOnOutline, color: "#f9c22e" },
  timeline: { label: "Mood over time", icon: mdiChartLine, color: "#13b890" },
  yearOverYear: { label: "Year over year", icon: mdiCompareHorizontal, color: "#58a6d7" },
  distribution: { label: "Mood composition", icon: mdiChartDonut, color: "#f78b1c" },
  standoutDays: { label: "Best days", icon: mdiCalendarStar, color: "#8ecd27" },
  scales: { label: "Scales", icon: mdiTuneVariant, color: "#c98be6" },
  activityMood: { label: "Activities and mood", icon: mdiLinkVariant, color: "#13b890" },
  activityChanges: { label: "Activity changes", icon: mdiSwapVertical, color: "#58a6d7" },
  activityHeatmap: { label: "Activity heatmap", icon: mdiGrid, color: "#8ecd27" },
  notes: { label: "Notes", icon: mdiNoteTextOutline, color: "#f9c22e" },
  achievements: { label: "Special achievements", icon: mdiTrophyOutline, color: "#f9c22e" },
  share: { label: "Share", icon: mdiShareVariant, color: "#58a6d7" },
} as const;

export type SectionId = keyof typeof SECTIONS;

export interface Area {
  id: string;
  label: string;
  icon: string;
  sections: SectionId[];
}

export const AREAS: Area[] = [
  {
    id: "overview",
    label: "Overview",
    icon: mdiViewDashboardOutline,
    sections: ["history", "insights", "timeline", "yearOverYear"],
  },
  {
    id: "moods",
    label: "Moods",
    icon: mdiEmoticonHappyOutline,
    sections: ["distribution", "standoutDays", "scales"],
  },
  {
    id: "activities",
    label: "Activities",
    icon: mdiViewGridOutline,
    sections: ["activityMood", "activityChanges", "activityHeatmap"],
  },
  { id: "notes", label: "Notes", icon: mdiNoteTextOutline, sections: ["notes"] },
  {
    id: "highlights",
    label: "Highlights",
    icon: mdiTrophyOutline,
    sections: ["achievements", "share"],
  },
];
