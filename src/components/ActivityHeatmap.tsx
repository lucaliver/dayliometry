import { mdiSortVariant } from "@mdi/js";
import { useMemo, useState } from "react";
import type { ActivityYearStat } from "../types";
import { Card } from "./Card";
import { useScrollToEnd } from "../lib/useScrollToEnd";
import { ShowMoreButton } from "./ShowMoreButton";
import { ActivityIcon } from "./ActivityPill";
import { useOpenActivity } from "./activityContext";
import { Icon } from "./Icon";

type SortMode = "frequency" | "increase" | "decrease" | "alphabetical";

const COLLAPSED_ROWS = 6;

const SORTERS: Record<SortMode, (a: ActivityYearStat, b: ActivityYearStat) => number> = {
  frequency: (a, b) => b.overallPctDays - a.overallPctDays,
  increase: (a, b) => b.trend - a.trend,
  decrease: (a, b) => a.trend - b.trend,
  alphabetical: (a, b) => a.activity.localeCompare(b.activity),
};

const HEATMAP_LOW = [24, 61, 53];
const HEATMAP_HIGH = [19, 184, 144]; // --color-accent

function cellStyle(pct: number): { background: string; color: string } {
  if (pct <= 0) return { background: "transparent", color: "var(--color-text-tertiary)" };
  const t = Math.min(pct, 100) / 100;
  const [r, g, b] = HEATMAP_LOW.map((c, i) => Math.round(c + (HEATMAP_HIGH[i] - c) * t));
  return {
    background: `rgb(${r}, ${g}, ${b})`,
    color: t < 0.53 ? "var(--color-text-primary)" : "#000",
  };
}

export function ActivityHeatmap({ stats }: { stats: ActivityYearStat[] }) {
  const openActivity = useOpenActivity();
  const scrollRef = useScrollToEnd<HTMLDivElement>();
  const [sortMode, setSortMode] = useState<SortMode>("frequency");
  const [expanded, setExpanded] = useState(false);
  const years = stats[0]?.byYear.map((y) => y.year) ?? [];

  const sorted = useMemo(() => [...stats].sort(SORTERS[sortMode]), [stats, sortMode]);
  const visible = expanded ? sorted : sorted.slice(0, COLLAPSED_ROWS);

  return (
    <Card
      section="activityHeatmap"
      subtitle="% of tracked days each activity appears on, per year"
      action={
        <div className="flex items-center gap-1.5 rounded-full bg-(--color-button) pl-3 pr-1">
          <Icon
            path={mdiSortVariant}
            size={18}
            className="shrink-0 text-(--color-text-secondary)"
          />
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sort activities by"
            className="rounded-full bg-transparent py-2 pr-2 text-sm text-(--color-text-primary)"
          >
            <option className="bg-(--color-surface-2)" value="frequency">
              Frequency
            </option>
            <option className="bg-(--color-surface-2)" value="increase">
              Increasing
            </option>
            <option className="bg-(--color-surface-2)" value="decrease">
              Decreasing
            </option>
            <option className="bg-(--color-surface-2)" value="alphabetical">
              A to Z
            </option>
          </select>
        </div>
      }
    >
      {/* Sticky cells paint past the rounded corners of a scrolling parent in Chromium and
          WebKit, so the clipping sits one level up. */}
      <div className="overflow-hidden rounded-xl">
        <div
          ref={scrollRef}
          className={`thin-scrollbar overflow-x-auto ${
            expanded ? "max-h-[28rem] overflow-y-auto" : ""
          }`}
        >
          <div
            className="grid min-w-fit gap-y-1"
            style={{ gridTemplateColumns: `minmax(9.5rem, 1fr) repeat(${years.length}, 3.25rem)` }}
          >
            <div className="sticky top-0 left-0 z-20 bg-(--color-surface) py-1 text-sm font-medium text-(--color-text-secondary)">
              Activity
            </div>
            {years.map((year) => (
              <div
                key={year}
                className="sticky top-0 z-10 bg-(--color-surface) py-1 text-center text-sm font-medium text-(--color-text-secondary)"
              >
                {year}
              </div>
            ))}

            {visible.map((activity) => (
              <div key={activity.activity} className="contents">
                <button
                  type="button"
                  onClick={() => openActivity(activity.activity)}
                  className="sticky left-0 z-10 flex min-w-0 items-center gap-2 bg-(--color-surface) py-1 pr-2 text-left text-sm hover:text-(--color-accent)"
                >
                  <ActivityIcon activity={activity.activity} />
                  <span className="truncate">{activity.activity}</span>
                </button>
                {activity.byYear.map(({ year, pctDays }) => {
                  const style = cellStyle(pctDays);
                  return (
                    <div
                      key={year}
                      title={`${pctDays.toFixed(0)}%`}
                      className="m-0.5 flex items-center justify-center rounded-lg text-sm font-medium"
                      style={{ ...style, height: "2.1rem" }}
                    >
                      {pctDays > 0 ? `${pctDays.toFixed(0)}` : ""}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {sorted.length > COLLAPSED_ROWS && (
        <ShowMoreButton
          expanded={expanded}
          hiddenCount={sorted.length - COLLAPSED_ROWS}
          onToggle={() => setExpanded((v) => !v)}
        />
      )}
    </Card>
  );
}
