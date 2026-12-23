import { mdiUpload } from "@mdi/js";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useData } from "../data/useData";
import { ActivityChanges } from "../components/ActivityChanges";
import { ActivityDialog } from "../components/ActivityDialog";
import { ActivityHeatmap } from "../components/ActivityHeatmap";
import { ActivityMood } from "../components/ActivityMood";
import { Achievements } from "../components/Achievements";
import { AreaNav } from "../components/AreaNav";
import { Card } from "../components/Card";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { HistoryHeader } from "../components/HistoryHeader";
import { IconButton } from "../components/IconButton";
import { KeyInsights } from "../components/KeyInsights";
import { Logo } from "../components/Logo";
import { MoodDistribution } from "../components/MoodDistribution";
import { MoodTimeline } from "../components/MoodTimeline";
import { NotesAnalysis } from "../components/NotesAnalysis";
import { Reveal } from "../components/Reveal";
import { SavedDataBar } from "../components/SavedDataBar";
import { Scales } from "../components/Scales";
import { StandoutDays } from "../components/StandoutDays";
import { YearInReview } from "../components/YearInReview";
import { YearOverYear } from "../components/YearOverYear";
import { ActivityContext } from "../components/activityContext";
import { AREAS, type SectionId } from "../lib/sections";
import type { DashboardData } from "../types";
import { useHash } from "./useHash";

/** Sections without data for this user are left out. */
function getSections(data: DashboardData): Partial<Record<SectionId, ReactNode>> {
  const { moodOrder } = data;
  const hasActivities = data.activityStats.length > 0;
  return {
    history: <HistoryHeader data={data.historyHeader} />,
    ...(data.insights.length > 0 && { insights: <KeyInsights insights={data.insights} /> }),
    timeline: (
      <MoodTimeline
        monthlyMood={data.monthlyMood}
        yearlyReferences={data.yearlyReferences}
        moodOrder={moodOrder}
      />
    ),
    yearOverYear: <YearOverYear rows={data.yearOverYear} moodOrder={moodOrder} />,
    distribution: <MoodDistribution rows={data.moodDistribution} moodOrder={moodOrder} />,
    standoutDays: <StandoutDays standoutDays={data.standoutDays} moodOrder={moodOrder} />,
    ...(data.scales.length > 0 && {
      scales: <Scales scales={data.scales} moodOrder={moodOrder} />,
    }),
    ...(hasActivities && {
      activityMood: <ActivityMood links={data.activityLinks} />,
      activityHeatmap: <ActivityHeatmap stats={data.activityStats} />,
    }),
    ...(hasActivities &&
      data.yearOverYear.length > 1 && {
        activityChanges: <ActivityChanges stats={data.activityStats} />,
      }),
    ...(data.noteSearch.notes.length > 0 && {
      notes: (
        <NotesAnalysis
          scopes={data.notesAnalysis}
          searchIndex={data.noteSearch}
          moodOrder={moodOrder}
        />
      ),
    }),
    achievements: <Achievements achievements={data.achievements} />,
    share: <YearInReview scopes={data.yearInReview} moodOrder={moodOrder} />,
  };
}

export function Dashboard() {
  const { dashboardData, reset } = useData();
  const [activity, setActivity] = useState<string | null>(null);
  const hash = useHash();

  const sections = dashboardData ? getSections(dashboardData) : {};
  const areas = AREAS.map((area) => ({
    ...area,
    sections: area.sections.filter((id) => id in sections),
  })).filter((area) => area.sections.length > 0);
  const area = areas.find((a) => a.id === hash) ?? areas[0];

  const shownArea = useRef(area?.id);
  useLayoutEffect(() => {
    if (shownArea.current !== area?.id) window.scrollTo(0, 0);
    shownArea.current = area?.id;
  }, [area?.id]);

  if (!dashboardData) return null;

  function startNewUpload() {
    window.history.replaceState(null, "", window.location.pathname);
    reset();
  }

  return (
    <ActivityContext value={setActivity}>
      <div className="flex min-h-dvh flex-col pb-[calc(env(safe-area-inset-bottom)+5.5rem)] md:pb-10">
        <header className="sticky top-0 z-30 bg-(--color-bg) pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Logo className="text-[min(1.5rem,6.5vw)]" />
            {areas.length > 1 && <AreaNav areas={areas} current={area.id} />}
            <IconButton icon={mdiUpload} label="New upload" onClick={startNewUpload} />
          </div>
        </header>

        <main
          key={area?.id}
          className="mx-auto w-full max-w-5xl flex-1 space-y-4 px-3 pt-2 sm:space-y-6 sm:px-6"
        >
          {area?.id === areas[0]?.id && <SavedDataBar />}
          {area.sections.map((id, i) => (
            <Reveal key={id} index={i}>
              <ErrorBoundary
                fallback={
                  <Card section={id}>
                    <p className="text-sm text-(--color-text-secondary)">
                      Couldn't show this section.
                    </p>
                  </Card>
                }
              >
                {sections[id]}
              </ErrorBoundary>
            </Reveal>
          ))}
        </main>

        <footer className="mx-auto w-full max-w-5xl px-6 pt-8 text-center text-sm text-(--color-text-tertiary)">
          Your data stays in your browser. Not affiliated with Daylio.
        </footer>
      </div>

      {activity !== null && (
        <ErrorBoundary key={activity} fallback={null}>
          <ActivityDialog
            activity={activity}
            data={dashboardData}
            onClose={() => setActivity(null)}
          />
        </ErrorBoundary>
      )}
    </ActivityContext>
  );
}
