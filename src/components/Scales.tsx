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
import { Card } from "./Card";
import { MoodFace } from "./MoodFace";
import { ShowMoreButton } from "./ShowMoreButton";
import { moodColor } from "../lib/color";
import { formatDate, formatMonthShort } from "../lib/format";

/** Daylio counts moods from 1, so a stored moodValue of 3 reads "4.00" —
 * the same +1 the rest of the app applies before showing one. */
function displayMood(moodValue: number): string {
  return (moodValue + 1).toFixed(2);
}

/** Plain words for a rank correlation, because "ρ = 0.31" tells almost
 * nobody anything. Deliberately hedged: this describes how the two moved
 * together, never that one moved the other. */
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
      {/* Wrapping, not truncating: a level called "Sud generico" is the
          whole point of the tile, and three of these sit side by side on a
          phone. Non-breaking spaces keep "2.9 / 5" on one line regardless. */}
      <p className="mt-0.5 text-base font-bold leading-snug tracking-tight sm:text-lg">{value}</p>
      <p className="text-sm leading-snug text-(--color-text-tertiary)">{hint}</p>
    </div>
  );
}

function SubHeading({ title, note }: { title: string; note: string }) {
  return (
    <>
      <h3 className="text-sm font-semibold text-(--color-text-secondary)">{title}</h3>
      <p className="mb-3 text-sm text-(--color-text-tertiary)">{note}</p>
    </>
  );
}

/** Activities that separate one side of a scale from the other, as chips.
 * The number is the gap between the two sides, shown unsigned and with a %
 * the way ActivityChanges.tsx shows its own trend — which side it leans to
 * is what the heading above says. The tooltip carries both rates it came
 * from, for anyone who wants to see the subtraction. */
function ActivityChips({ links, color }: { links: ScaleActivityLink[]; color: string }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {links.map((link) => (
        <span
          key={link.activity}
          className="rounded-full bg-(--color-surface-2) px-2.5 py-1 text-sm"
          title={`${Math.round(link.highPct)}% of high days vs ${Math.round(link.lowPct)}% of low days`}
        >
          {link.activity}{" "}
          <span className="font-semibold" style={{ color }}>
            +{Math.round(Math.abs(link.diff))}%
          </span>
        </span>
      ))}
    </div>
  );
}

function ScalePanel({ scale, moodOrder }: { scale: ScaleStat; moodOrder: string[] }) {
  // Opens on the scale's identity — coverage, the three tiles, and the
  // level breakdown — with the three deeper blocks folded away. This is by
  // far the longest card in the app once all four are out, and a scale with
  // a short history has nothing behind the toggle at all.
  const [expanded, setExpanded] = useState(false);
  const collapsedBlocks = [
    scale.byMonth.length > 0,
    scale.byWeekday.length > 0,
    scale.contrast !== null,
  ].filter(Boolean).length;

  const coverage = (scale.entriesLogged / scale.totalEntries) * 100;
  const maxLevelCount = Math.max(...scale.levelStats.map((l) => l.count));
  // Best -> worst on screen, same direction the mood lists elsewhere read.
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

      <div className="mt-6 border-t border-(--color-border) pt-4">
        <SubHeading
          title="Mood by level"
          note={`Bar length is how often you logged the level, colour is the average mood on those days (${displayMood(scale.baselineAvgMood)} across all of them)`}
        />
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
                  <MoodFace
                    index={Math.round(level.avgMood)}
                    total={moodOrder.length}
                    size={18}
                  />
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
      </div>

      {expanded && scale.byMonth.length > 0 && (
        <div className="mt-6 border-t border-(--color-border) pt-4">
          <SubHeading
            title="Over time"
            note="Monthly average, next to the mood logged on those same entries"
          />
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
                  tickFormatter={(v: number) => String(v + 1)}
                  tick={{ fill: "var(--color-text-tertiary)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={24}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-surface-2)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                  }}
                  labelStyle={{ color: "var(--color-text-primary)" }}
                  labelFormatter={formatMonthShort}
                  formatter={(value: number, name: string) =>
                    name === "Mood"
                      ? [moodOrder[Math.round(value)] ?? displayMood(value), name]
                      : [value.toFixed(2), name]
                  }
                />
                <Legend
                  wrapperStyle={{ fontSize: 12, color: "var(--color-text-secondary)" }}
                  iconType="circle"
                  iconSize={8}
                />
                {/* connectNulls stays off on both: a month the scale went
                    unlogged should read as a gap, not a line drawn over it. */}
                <Line
                  yAxisId="mood"
                  type="monotone"
                  dataKey="avgMood"
                  name="Mood"
                  stroke="var(--color-text-tertiary)"
                  strokeWidth={1.25}
                  strokeDasharray="4 3"
                  dot={false}
                />
                <Line
                  yAxisId="scale"
                  type="monotone"
                  dataKey="avgValue"
                  name={scale.name}
                  stroke="var(--color-accent)"
                  strokeWidth={2.5}
                  dot={{ r: 2.5, strokeWidth: 0, fill: "var(--color-accent)" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {expanded && scale.byWeekday.length > 0 && (
        <div className="mt-6 border-t border-(--color-border) pt-4">
          <SubHeading title="By weekday" note={`Average out of ${scale.ladderMax}`} />
          <ul className="space-y-2">
            {scale.byWeekday.map((day) => (
              <li key={day.dayIndex} className="flex items-center gap-2.5">
                <span className="w-10 shrink-0 truncate text-sm text-(--color-text-secondary)">
                  {day.weekday.slice(0, 3)}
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
        </div>
      )}

      {expanded && scale.contrast && (
        <div className="mt-6 border-t border-(--color-border) pt-4">
          <SubHeading
            title="High days vs low days"
            note="Activities you logged more often on one side of the scale than the other"
          />
          <div className="space-y-4">
            {scale.contrast.moreOnHigh.length > 0 && (
              <div>
                <p className="mb-2 text-sm">
                  More on <span className="font-medium">{scale.contrast.highLabel}</span> days
                  <span className="ml-2 text-(--color-text-tertiary)">
                    {scale.contrast.highDays} days
                  </span>
                </p>
                <ActivityChips
                  links={scale.contrast.moreOnHigh}
                  color="var(--color-accent)"
                />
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
                <ActivityChips
                  links={scale.contrast.moreOnLow}
                  color="var(--color-negative)"
                />
              </div>
            )}
          </div>
        </div>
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

  return (
    <Card
      title="Scales"
      subtitle="Your scales and how their value correlates to moods and activities"
    >
      {scales.length > 1 && (
        <div
          role="tablist"
          aria-label="Scale"
          className="thin-scrollbar mb-4 flex gap-1.5 overflow-x-auto pb-1"
        >
          {scales.map((scale, i) => (
            <button
              key={scale.name}
              type="button"
              role="tab"
              aria-selected={i === tabIndex}
              onClick={() => setTabIndex(i)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                i === tabIndex
                  ? "bg-(--color-accent) text-black"
                  : "bg-(--color-surface-2) text-(--color-text-secondary) active:bg-(--color-border)"
              }`}
            >
              {scale.name}
            </button>
          ))}
        </div>
      )}

      {/* Keyed so switching scales remounts rather than animating one
          scale's bars into another's — the numbers aren't comparable. */}
      <ScalePanel key={active.name} scale={active} moodOrder={moodOrder} />
    </Card>
  );
}
