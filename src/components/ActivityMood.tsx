import { useState } from "react";
import type { ActivityLink, MoodDifference } from "../types";
import { MIN_DAYS } from "../analytics/activityLinks";
import { useOpenActivity } from "./activityContext";
import { Card } from "./Card";
import { ShowMoreButton } from "./ShowMoreButton";
import { Tabs } from "./Tabs";

const COLLAPSED_ROWS = 5;

interface Row extends MoodDifference {
  activity: string;
}

function DifferenceList({ title, rows, max }: { title: string; rows: Row[]; max: number }) {
  const openActivity = useOpenActivity();
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? rows : rows.slice(0, COLLAPSED_ROWS);

  return (
    <div className="min-w-0">
      <h3 className="mb-1 font-semibold">{title}</h3>
      {rows.length === 0 && (
        <p className="py-2 text-sm text-(--color-text-tertiary)">No clear pattern here.</p>
      )}
      <ul>
        {visible.map(({ activity, difference, days }) => {
          const color = difference > 0 ? "var(--color-accent)" : "var(--color-negative)";
          return (
            <li
              key={activity}
              className="border-b border-(--color-border)/60 last:border-transparent"
            >
              <button
                type="button"
                onClick={() => openActivity(activity)}
                className="flex w-full items-center gap-3 rounded-xl px-1 py-2.5 text-left transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2)"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate">{activity}</span>
                    <span className="shrink-0 font-semibold" style={{ color }}>
                      {difference > 0 ? "+" : "−"}
                      {Math.abs(difference).toFixed(1)}
                    </span>
                  </span>
                  <span className="mt-1 flex items-center gap-3">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-(--color-surface-2)">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${(Math.abs(difference) / max) * 100}%`,
                          background: color,
                        }}
                      />
                    </span>
                    <span className="shrink-0 text-sm text-(--color-text-tertiary)">
                      {days} days
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {rows.length > COLLAPSED_ROWS && (
        <ShowMoreButton
          expanded={expanded}
          hiddenCount={rows.length - COLLAPSED_ROWS}
          onToggle={() => setExpanded((v) => !v)}
        />
      )}
    </div>
  );
}

const TABS = [
  {
    label: "Same day",
    key: "sameDay",
    note: "Mood on days with it, compared with other days of the same months.",
  },
  {
    label: "Next day",
    key: "nextDay",
    note: "Mood the day after, compared with other days of the same months.",
  },
] as const;

export function ActivityMood({ links }: { links: ActivityLink[] }) {
  const [tabIndex, setTabIndex] = useState(0);
  const { key, note } = TABS[tabIndex];

  const rows: Row[] = links
    .flatMap((link) => (link[key]?.isClear ? [{ activity: link.activity, ...link[key] }] : []))
    .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));
  const max = Math.max(...rows.map((r) => Math.abs(r.difference)));

  return (
    <Card section="activityMood" subtitle="Your better and worse days">
      <Tabs
        label="Day compared"
        tabs={TABS.map((t) => t.label)}
        selected={tabIndex}
        onSelect={setTabIndex}
      >
        <p className="mb-5 text-sm text-(--color-text-secondary)">{note} +1.0 is one mood up.</p>
        {rows.length > 0 ? (
          <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            <DifferenceList
              key={`${key}-better`}
              title="Better days"
              rows={rows.filter((r) => r.difference > 0)}
              max={max}
            />
            <DifferenceList
              key={`${key}-worse`}
              title="Worse days"
              rows={rows.filter((r) => r.difference < 0)}
              max={max}
            />
          </div>
        ) : (
          <p className="text-(--color-text-secondary)">
            Nothing stands out yet. An activity needs at least {MIN_DAYS} days with it and{" "}
            {MIN_DAYS} without.
          </p>
        )}
        <p className="mt-4 text-sm text-(--color-text-tertiary)">This doesn't prove a cause.</p>
      </Tabs>
    </Card>
  );
}
