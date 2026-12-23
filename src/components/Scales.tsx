import { useState } from "react";
import {
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ScaleActivityLink, ScaleStat } from "../types";
import { ActivityPill } from "./ActivityPill";
import { Card, CardPart } from "./Card";
import { MoodFace } from "./MoodFace";
import { ShowMoreButton } from "./ShowMoreButton";
import { Tabs } from "./Tabs";
import { TOOLTIP_STYLE } from "../lib/chart";
import { moodColor } from "../lib/color";
import { formatDate, formatMonthShort, formatWeekday } from "../lib/format";

/** Moods are stored from 0 but Daylio counts them from 1. */
function displayMood(moodValue: number): string {
  return (moodValue + 1).toFixed(2);
}

/** Worded as a relation, never as a cause. */
function correlationWording(r: number): string {
  const strength = Math.abs(r);
  const direction = r > 0 ? "" : "inverse ";
  if (strength < 0.1) return "barely related";
  if (strength < 0.3) return `a slight ${direction}link`;
  if (strength < 0.5) return `a moderate ${direction}link`;
  return `a strong ${direction}link`;
}

function StatTile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl bg-(--color-surface-2) px-3 py-2.5">
      <p className="text-sm text-(--color-text-secondary)">{label}</p>
      <p className="mt-0.5 text-base font-bold leading-snug tracking-tight sm:text-lg">{value}</p>
      <p className="text-sm leading-snug text-(--color-text-tertiary)">{hint}</p>
    </div>
  );
}

function ActivityChips({ links, color }: { links: ScaleActivityLink[]; color: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((link) => (
        <ActivityPill
          key={link.activity}
          activity={link.activity}
          detail={<span style={{ color }}>+{Math.round(Math.abs(link.diff))}%</span>}
        />
      ))}
    </div>
  );
}

function ScalePanel({ scale, moodOrder }: { scale: ScaleStat; moodOrder: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const collapsedBlocks = [
    scale.byMonth.length > 0,
    scale.byWeekday.length > 0,
    scale.contrast !== null,
  ].filter(Boolean).length;

  const coverage = (scale.entriesLogged / scale.totalEntries) * 100;
  const maxLevelCount = Math.max(...scale.levelStats.map((l) => l.count));
  const levelsDesc = [...scale.levelStats].reverse();
  const nearestLevel = scale.levelStats.reduce((closest, level) =>
    Math.abs(level.value - scale.avgValue) < Math.abs(closest.value - scale.avgValue)
      ? level
      : closest,
  );

  return (
    <>
      <p className="mb-4 text-sm text-(--color-text-tertiary)">
        Logged on {scale.entriesLogged} of {scale.totalEntries} entries ({coverage.toFixed(0)}%)
        {" · "}
        {formatDate(scale.firstDate)} – {formatDate(scale.lastDate)}
      </p>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatTile
          label="Average"
          value={`${scale.avgValue.toFixed(1)}\u00a0/\u00a0${scale.ladderMax}`}
          hint={`nearest: ${nearestLevel.label}`}
        />
        <StatTile
          label="Most often"
          value={scale.topLevel.label}
          hint={`${scale.topLevel.pctDays.toFixed(0)}% of logged days`}
        />
        <StatTile
          label="With mood"
          value={
            scale.moodCorrelation === null
              ? "—"
              : `${scale.moodCorrelation >= 0 ? "+" : "-"}${Math.abs(scale.moodCorrelation).toFixed(2)}`
          }
          hint={
            scale.moodCorrelation === null
              ? "needs more logged days"
              : correlationWording(scale.moodCorrelation)
          }
        />
      </div>

      <CardPart
        title="Mood by level"
        note={`Bar length is how often you logged the level, colour is the average mood on those days (${displayMood(scale.baselineAvgMood)} across all of them)`}
      >
        <ul className="space-y-3">
          {levelsDesc.map((level) => (
            <li key={level.value} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate text-sm">
                  <span className="font-medium">{level.label}</span>
                  <span className="ml-2 text-(--color-text-tertiary)">
                    {level.count} {level.count === 1 ? "day" : "days"}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  <MoodFace index={Math.round(level.avgMood)} total={moodOrder.length} size={18} />
                  <span className="text-sm font-semibold">{displayMood(level.avgMood)}</span>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-(--color-surface-2)">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(level.count / maxLevelCount) * 100}%`,
                      background: moodColor(level.avgMood, moodOrder.length),
                    }}
                  />
                </div>
                <span className="w-9 shrink-0 text-right text-sm text-(--color-text-tertiary)">
                  {level.pctDays.toFixed(0)}%
                </span>
              </div>
            </li>
          ))}
        </ul>
      </CardPart>

      {expanded && scale.byMonth.length > 0 && (
        <CardPart
          title="Over time"
          note="Monthly average, next to the mood logged on those same entries"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer>
              <ComposedChart data={scale.byMonth} margin={{ left: 0, right: 0, top: 4 }}>
                <CartesianGrid
                  stroke="var(--color-border)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "var(--color-text-secondary)", fontSize: 11 }}
                  tickFormatter={formatMonthShort}
                  axisLine={{ stroke: "var(--color-border)" }}
                  tickLine={false}
                  minTickGap={24}
                />
                <YAxis
                  yAxisId="scale"
                  domain={[1, scale.ladderMax]}
                  ticks={Array.from({ length: scale.ladderMax }, (_, i) => i + 1)}
                  tick={{ fill: "var(--color-accent)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={26}
                />
                <YAxis
                  yAxisId="mood"
                  orientation="right"
                  domain={[0, moodOrder.length - 1]}
                  ticks={moodOrder.map((_, i) => i)}
                  interval="preserveStartEnd"
                  tickFormatter={(v: number) => String(v + 1)}
                  tick={{ fill: "var(--color-text-tertiary)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={24}
                />
                <Tooltip
                  itemSorter={() => 0}
                  wrapperStyle={{ zIndex: 1 }}
                  contentStyle={TOOLTIP_STYLE}
                  labelStyle={{ color: "var(--color-text-primary)" }}
                  labelFormatter={(month) => formatMonthShort(String(month))}
                  formatter={(value, name) =>
                    name === "Mood"
                      ? [moodOrder[Math.round(Number(value))] ?? displayMood(Number(value)), name]
                      : [Number(value).toFixed(2), name]
                  }
                />
                <Legend
                  itemSorter={null}
                  wrapperStyle={{ fontSize: 12, color: "var(--color-text-secondary)" }}
                  iconType="circle"
                  iconSize={8}
                />
                {/* No connectNulls: unlogged months must stay gaps. */}
                <Line
                  yAxisId="mood"
                  type="monotone"
                  dataKey="avgMood"
                  name="Mood"
                  stroke="var(--color-text-tertiary)"
                  strokeWidth={1.25}
                  strokeDasharray="4 3"
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="scale"
                  type="monotone"
                  dataKey="avgValue"
                  name={scale.name}
                  stroke="var(--color-accent)"
                  strokeWidth={2.5}
                  dot={{ r: 2.5, strokeWidth: 0, fill: "var(--color-accent)" }}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardPart>
      )}

      {expanded && scale.byWeekday.length > 0 && (
        <CardPart title="By weekday" note={`Average out of ${scale.ladderMax}`}>
          <ul className="space-y-2">
            {scale.byWeekday.map((day) => (
              <li key={day.dayIndex} className="flex items-center gap-2.5">
                <span className="w-10 shrink-0 truncate text-sm text-(--color-text-secondary)">
                  {formatWeekday(day.dayIndex)}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-(--color-surface-2)">
                  {day.avgValue !== null && (
                    <div
                      className="h-full rounded-full bg-(--color-accent)"
                      style={{
                        width: `${((day.avgValue - 1) / (scale.ladderMax - 1)) * 100}%`,
                      }}
                    />
                  )}
                </div>
                <span className="w-8 shrink-0 text-right text-sm font-semibold">
                  {day.avgValue === null ? (
                    <span className="text-(--color-text-tertiary)">—</span>
                  ) : (
                    day.avgValue.toFixed(1)
                  )}
                </span>
              </li>
            ))}
          </ul>
        </CardPart>
      )}

      {expanded && scale.contrast && (
        <CardPart
          title="High days vs low days"
          note="Activities you logged more often on one side of the scale than the other"
        >
          <div className="space-y-4">
            {scale.contrast.moreOnHigh.length > 0 && (
              <div>
                <p className="mb-2 text-sm">
                  More on <span className="font-medium">{scale.contrast.highLabel}</span> days
                  <span className="ml-2 text-(--color-text-tertiary)">
                    {scale.contrast.highDays} days
                  </span>
                </p>
                <ActivityChips links={scale.contrast.moreOnHigh} color="var(--color-accent)" />
              </div>
            )}
            {scale.contrast.moreOnLow.length > 0 && (
              <div>
                <p className="mb-2 text-sm">
                  More on <span className="font-medium">{scale.contrast.lowLabel}</span> days
                  <span className="ml-2 text-(--color-text-tertiary)">
                    {scale.contrast.lowDays} days
                  </span>
                </p>
                <ActivityChips links={scale.contrast.moreOnLow} color="var(--color-negative)" />
              </div>
            )}
          </div>
        </CardPart>
      )}

      {collapsedBlocks > 0 && (
        <ShowMoreButton
          expanded={expanded}
          hiddenCount={collapsedBlocks}
          onToggle={() => setExpanded((v) => !v)}
        />
      )}
    </>
  );
}

export function Scales({ scales, moodOrder }: { scales: ScaleStat[]; moodOrder: string[] }) {
  const [tabIndex, setTabIndex] = useState(0);
  if (scales.length === 0) return null;

  const active = scales[Math.min(tabIndex, scales.length - 1)];
  // Keyed so switching scale remounts instead of animating between unrelated values.
  const panel = <ScalePanel key={active.name} scale={active} moodOrder={moodOrder} />;

  return (
    <Card
      section="scales"
      subtitle="Your scales and how their value correlates to moods and activities"
    >
      {scales.length > 1 ? (
        <Tabs
          label="Scale"
          tabs={scales.map((scale) => scale.name)}
          selected={tabIndex}
          onSelect={setTabIndex}
        >
          {panel}
        </Tabs>
      ) : (
        panel
      )}
    </Card>
  );
}
