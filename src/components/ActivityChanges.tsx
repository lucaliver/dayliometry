import { useState } from "react";
import type { ActivityYearStat } from "../types";
import { ActivityIcon } from "./ActivityPill";
import { useOpenActivity } from "./activityContext";
import { Card } from "./Card";
import { Sparkline } from "./Sparkline";
import { Tabs } from "./Tabs";

function ActivityList({ items, color }: { items: ActivityYearStat[]; color: string }) {
  const openActivity = useOpenActivity();
  if (items.length === 0) {
    return <p className="text-sm text-(--color-text-secondary)">Not enough data yet.</p>;
  }
  return (
    <ul>
      {items.map((a) => (
        <li
          key={a.activity}
          className="border-b border-(--color-border)/60 last:border-transparent"
        >
          <button
            type="button"
            onClick={() => openActivity(a.activity)}
            className="flex w-full items-center gap-3 rounded-xl px-1 py-3 text-left transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2)"
          >
            <ActivityIcon activity={a.activity} size={22} />
            <span className="min-w-0 flex-1 truncate">{a.activity}</span>
            <Sparkline values={a.byYear.map((y) => y.pctDays)} color={color} width={64} />
            <span className="w-12 shrink-0 text-right text-sm font-semibold" style={{ color }}>
              {/* Rounded first to avoid "-0%". */}
              {Math.round(a.trend) > 0 ? "+" : ""}
              {Math.round(a.trend)}%
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ActivityChanges({ stats }: { stats: ActivityYearStat[] }) {
  const [tabIndex, setTabIndex] = useState(0);

  const eligible = stats.filter((a) => a.byYear.length > 1);
  const risers = [...eligible].sort((a, b) => b.trend - a.trend).slice(0, 5);
  const fallers = [...eligible].sort((a, b) => a.trend - b.trend).slice(0, 5);
  const stable = [...eligible.filter((a) => a.overallPctDays > 5)]
    .sort((a, b) => Math.abs(a.trend) - Math.abs(b.trend))
    .slice(0, 5);

  const tabs: { label: string; items: ActivityYearStat[]; color: string }[] = [
    { label: "Rising", items: risers, color: "var(--color-accent)" },
    { label: "Falling", items: fallers, color: "var(--color-negative)" },
    { label: "Most consistent", items: stable, color: "var(--color-text-secondary)" },
  ];
  const active = tabs[tabIndex];

  return (
    <Card
      section="activityChanges"
      subtitle="Biggest movers by % of tracked days, first year vs. last year"
    >
      <Tabs
        label="Activity change category"
        tabs={tabs.map((t) => t.label)}
        selected={tabIndex}
        onSelect={setTabIndex}
      >
        <ActivityList items={active.items} color={active.color} />
      </Tabs>
    </Card>
  );
}
