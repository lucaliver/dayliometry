import type { YearOverYearRow } from "../types";
import { Card } from "./Card";
import { MoodFace } from "./MoodFace";
import { useScrollToEnd } from "../lib/useScrollToEnd";
import { formatShortDate } from "../lib/format";

function Delta({ value }: { value: number | null }) {
  if (value === null) return null;
  // Rounded first to avoid "-0%".
  const rounded = Math.round(value);
  const sign = rounded > 0 ? "+" : "";
  return (
    <span
      className="text-sm font-medium"
      style={{ color: rounded >= 0 ? "var(--color-accent)" : "var(--color-negative)" }}
    >
      {sign}
      {rounded}%
    </span>
  );
}

const rowLabelClass =
  "sticky left-0 z-10 w-24 min-w-24 bg-(--color-surface) py-2.5 pr-3 leading-tight text-(--color-text-secondary)";
const cellClass = "px-3 py-3 whitespace-nowrap";

export function YearOverYear({
  rows,
  moodOrder,
}: {
  rows: YearOverYearRow[];
  moodOrder: string[];
}) {
  const scrollRef = useScrollToEnd<HTMLDivElement>();
  return (
    <Card
      section="yearOverYear"
      subtitle="Each year compared to the one before it, or to the same part of it when a year is partial"
    >
      {/* Clipped one level up: see ActivityHeatmap.tsx. */}
      <div className="overflow-hidden rounded-xl">
        <div ref={scrollRef} className="thin-scrollbar overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th
                  className={`${rowLabelClass} text-left text-sm font-medium uppercase tracking-wide`}
                >
                  Year
                </th>
                {rows.map((row) => (
                  <th key={row.year} className={`${cellClass} text-left align-top`}>
                    <div className="flex items-center gap-1.5">
                      <span className="text-base font-bold tracking-tight">{row.year}</span>
                      {row.isPartial && (
                        <span className="rounded-full bg-(--color-button) px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-(--color-text-secondary)">
                          Partial
                        </span>
                      )}
                    </div>
                    {row.comparedPeriod && (
                      <p className="mt-0.5 max-w-24 text-xs font-normal whitespace-normal text-(--color-text-secondary)">
                        vs. {formatShortDate(row.comparedPeriod.from)} –{" "}
                        {formatShortDate(row.comparedPeriod.to)}, {row.year - 1}
                      </p>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="*:border-t *:border-(--color-border)/60">
                <td className={rowLabelClass}>Avg mood</td>
                {rows.map((row) => {
                  const moodIndex = Math.round(row.avgMood);
                  return (
                    <td key={row.year} className={cellClass}>
                      <div className="flex items-center gap-1.5">
                        <MoodFace index={moodIndex} total={moodOrder.length} size={20} />
                        <span className="font-semibold">
                          {(row.avgMood + 1).toFixed(2)}/{moodOrder.length}
                        </span>
                        <Delta value={row.avgMoodDeltaPct} />
                      </div>
                    </td>
                  );
                })}
              </tr>
              <tr className="*:border-t *:border-(--color-border)/60">
                <td className={rowLabelClass}>Entries</td>
                {rows.map((row) => (
                  <td key={row.year} className={cellClass}>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold">{row.entryCount}</span>
                      <Delta value={row.entryCountDeltaPct} />
                    </div>
                  </td>
                ))}
              </tr>
              <tr className="*:border-t *:border-(--color-border)/60">
                <td className={rowLabelClass}>Activity diversity</td>
                {rows.map((row) => (
                  <td key={row.year} className={cellClass}>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold">{row.activityDiversity}</span>
                      <Delta value={row.activityDiversityDeltaPct} />
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}
