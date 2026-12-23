import { useState } from "react";
import type { ScoredEntry, StandoutDaysResult } from "../types";
import { Card } from "./Card";
import { MoodFace } from "./MoodFace";
import { MoodName } from "./MoodName";
import { EntryDetailDialog } from "./EntryDetailDialog";
import { monthKey } from "../lib/date";
import { formatDate, formatMonthYear } from "../lib/format";

export function StandoutDays({
  standoutDays,
  moodOrder,
}: {
  standoutDays: StandoutDaysResult;
  moodOrder: string[];
}) {
  const [selected, setSelected] = useState<ScoredEntry | null>(null);
  const { best, bestMonth } = standoutDays;
  const isCurrentMonth = bestMonth?.month === monthKey(new Date());

  return (
    <Card section="standoutDays" subtitle="Your highest-mood days. Tap one for details.">
      {bestMonth && (
        <div className="mb-3 flex items-center gap-4 rounded-2xl bg-(--color-accent-dim) px-4 py-3.5">
          <MoodFace index={Math.round(bestMonth.avgMood)} total={moodOrder.length} size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium uppercase tracking-wide text-white/85">
              Best month ever
            </p>
            <p className="text-lg leading-tight font-bold tracking-tight">
              {formatMonthYear(bestMonth.month)}
              {isCurrentMonth && (
                <span className="ml-1.5 text-sm font-normal text-white/85">(still going)</span>
              )}
            </p>
          </div>
          <p className="shrink-0 text-sm text-white/85">
            avg {(bestMonth.avgMood + 1).toFixed(2)}/{moodOrder.length}
          </p>
        </div>
      )}
      <ul>
        {best.map((entry, i) => (
          <li key={`${entry.fullDate}-${i}`} className="group">
            <button
              type="button"
              onClick={() => setSelected(entry)}
              className="flex w-full items-center gap-4 rounded-2xl px-2 text-left transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2)"
            >
              <MoodFace index={entry.moodValue} total={moodOrder.length} size={44} />
              {/* The line starts after the face, as in Daylio's lists. */}
              <span className="min-w-0 flex-1 border-b border-(--color-border)/60 py-3 group-last:border-transparent">
                <span className="flex items-baseline justify-between gap-3 text-sm text-(--color-text-secondary)">
                  <span className="uppercase tracking-wide">{formatDate(entry.date)}</span>
                  <span className="shrink-0">{entry.time}</span>
                </span>
                <MoodName
                  index={entry.moodValue}
                  moodOrder={moodOrder}
                  className="block truncate"
                />
                <span className="block truncate text-sm text-(--color-text-secondary)">
                  {entry.activities.length > 0
                    ? entry.activities.join(", ")
                    : "No activities logged"}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <EntryDetailDialog
          entry={selected}
          moodOrder={moodOrder}
          onClose={() => setSelected(null)}
        />
      )}
    </Card>
  );
}
