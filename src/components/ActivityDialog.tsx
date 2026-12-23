import { useMemo, type ReactNode } from "react";
import type { ActivityLink, DashboardData, MoodDifference } from "../types";
import { getActivityDetail } from "../analytics/activityDetail";
import { activityIcon } from "../lib/activityIcons";
import { formatDate, formatMonthShort } from "../lib/format";
import { moodColor } from "../lib/color";
import { ActivityPill } from "./ActivityPill";
import { CardPart } from "./Card";
import { Dialog } from "./Dialog";
import { IconDisc } from "./Icon";
import { MoodFace } from "./MoodFace";

function DifferenceTile({ label, value }: { label: string; value: MoodDifference | null }) {
  let shown: ReactNode = "—";
  let hint = "Too few days to tell";
  if (value) {
    const { difference, isClear, days } = value;
    hint = `over ${days} days`;
    shown = isClear ? (
      <span style={{ color: difference > 0 ? "var(--color-accent)" : "var(--color-negative)" }}>
        {Math.abs(difference).toFixed(1)} {difference > 0 ? "better" : "worse"}
      </span>
    ) : (
      "About the same"
    );
  }
  return (
    <div className="rounded-2xl bg-(--color-surface-2) px-4 py-3">
      <p className="text-sm text-(--color-text-secondary)">{label}</p>
      <p className="mt-0.5 font-bold">{shown}</p>
      <p className="text-sm text-(--color-text-tertiary)">{hint}</p>
    </div>
  );
}

export function ActivityDialog({
  activity,
  data,
  onClose,
}: {
  activity: string;
  data: DashboardData;
  onClose: () => void;
}) {
  const { entries, days, moodOrder, activityLinks } = data;
  const detail = useMemo(
    () => getActivityDetail(entries, days, moodOrder, activity),
    [entries, days, moodOrder, activity],
  );
  if (!detail) return null;

  const link: ActivityLink | undefined = activityLinks.find((l) => l.activity === activity);
  const icon = activityIcon(activity);
  const { unit, periods } = detail.trend;
  const maxPeriod = Math.max(...periods.map((p) => p.pctDays ?? 0), 1);
  const maxMood = Math.max(...detail.moods.flatMap((m) => [m.pct, m.pctOthers ?? 0]), 1);
  // Labels of 24 months do not fit next to each other.
  const labelStep = Math.ceil(periods.length / (unit === "year" ? 12 : 6));

  return (
    <Dialog label={activity} onClose={onClose}>
      <div className="mb-5 flex items-center gap-4 pr-12">
        {icon && <IconDisc path={icon} color="var(--color-accent)" size={52} />}
        <div className="min-w-0">
          <h2 className="text-2xl leading-tight font-bold tracking-tight wrap-anywhere">
            {activity}
          </h2>
          <p className="text-sm text-(--color-text-secondary)">
            {detail.daysWithIt} {detail.daysWithIt === 1 ? "day" : "days"},{" "}
            {detail.pctDays < 1 ? "less than 1" : Math.round(detail.pctDays)}% of those you tracked
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <DifferenceTile label="Mood that day" value={link?.sameDay ?? null} />
        <DifferenceTile label="Mood the day after" value={link?.nextDay ?? null} />
      </div>
      <p className="mt-2 text-sm text-(--color-text-tertiary)">
        Compared with your other days in the same months. It does not mean one causes the other.
      </p>

      <CardPart
        title={unit === "year" ? "Over the years" : "Month by month"}
        note={`% of tracked days, from ${formatDate(detail.firstDate)} to ${formatDate(detail.lastDate)}`}
      >
        <ul className="flex h-32 items-stretch gap-1">
          {periods.map(({ period, pctDays }, i) => {
            const label = unit === "year" ? period : formatMonthShort(period);
            const value = pctDays === null ? "nothing tracked" : `${Math.round(pctDays)}%`;
            return (
              <li
                key={period}
                title={`${label}: ${value}`}
                className="flex min-w-0 flex-1 flex-col"
              >
                <span className="sr-only">{`${label}: ${value}`}</span>
                <span className="flex min-h-0 flex-1 flex-col justify-end" aria-hidden>
                  {unit === "year" && pctDays !== null && (
                    <span className="text-center text-xs text-(--color-text-secondary)">
                      {Math.round(pctDays)}
                    </span>
                  )}
                  <span
                    className="w-full rounded-t-md bg-(--color-accent)"
                    style={{
                      height: `${((pctDays ?? 0) / maxPeriod) * 80}%`,
                      minHeight: pctDays ? 2 : 0,
                    }}
                  />
                </span>
                <span
                  className="h-5 overflow-visible border-t border-(--color-border) pt-0.5 text-center text-xs whitespace-nowrap text-(--color-text-tertiary)"
                  aria-hidden
                >
                  {i % labelStep === 0 && (unit === "year" ? `'${period.slice(2)}` : label)}
                </span>
              </li>
            );
          })}
        </ul>
      </CardPart>

      <CardPart title="Moods" note="Share of entries with it. The mark shows your other entries.">
        <ul className="space-y-2">
          {[...detail.moods].reverse().map(({ mood, pct, pctOthers }, i) => {
            const index = moodOrder.length - 1 - i;
            return (
              <li key={mood} className="flex items-center gap-2.5 text-sm">
                <MoodFace index={index} total={moodOrder.length} size={24} />
                <span className="w-20 shrink-0 truncate" title={mood}>
                  {mood}
                </span>
                <span className="relative h-2.5 flex-1 rounded-full bg-(--color-surface-2)">
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width: `${(pct / maxMood) * 100}%`,
                      background: moodColor(index, moodOrder.length),
                    }}
                  />
                  {pctOthers !== null && (
                    <span
                      className="absolute -top-0.5 -bottom-0.5 w-0.5 rounded bg-white"
                      style={{ left: `calc(${(pctOthers / maxMood) * 100}% - 1px)` }}
                    />
                  )}
                </span>
                <span className="w-10 shrink-0 text-right font-semibold">{Math.round(pct)}%</span>
                {pctOthers !== null && (
                  <span className="sr-only">{`${Math.round(pctOthers)}% of your other entries`}</span>
                )}
              </li>
            );
          })}
        </ul>
      </CardPart>

      {detail.companions.length > 0 && (
        <CardPart title="Often goes with" note="More common on these days than on your other ones">
          <div className="flex flex-wrap gap-2">
            {detail.companions.map((c) => (
              <ActivityPill
                key={c.activity}
                activity={c.activity}
                detail={`${Math.round(c.pctDays)}%`}
              />
            ))}
          </div>
        </CardPart>
      )}
    </Dialog>
  );
}
