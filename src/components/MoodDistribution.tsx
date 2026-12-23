import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useMemo } from "react";
import type { MoodDistributionRow } from "../types";
import { Card } from "./Card";
import { MoodLegend } from "./MoodName";
import { TOOLTIP_STYLE } from "../lib/chart";
import { moodColor } from "../lib/color";

export function MoodDistribution({
  rows,
  moodOrder,
}: {
  rows: MoodDistributionRow[];
  moodOrder: string[];
}) {
  // Mood names come from the user, so as plain keys they could collide with "year" or contain a
  // dot, which recharts reads as a path.
  const accessors = useMemo(
    () => moodOrder.map((mood) => (row: MoodDistributionRow) => row.percentages[mood] ?? 0),
    [moodOrder],
  );

  return (
    <Card section="distribution" subtitle="How the mix of mood states shifted year to year">
      <div className="h-72 w-full">
        <ResponsiveContainer>
          <BarChart data={rows} margin={{ left: 8, right: 10 }}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="year"
              tick={{ fill: "var(--color-text-secondary)", fontSize: 12 }}
              axisLine={{ stroke: "var(--color-border)" }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fill: "var(--color-text-secondary)", fontSize: 11 }}
              tickFormatter={(v: number) => `${v}%`}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <Tooltip
              itemSorter={() => 0}
              wrapperStyle={{ zIndex: 1 }}
              contentStyle={TOOLTIP_STYLE}
              formatter={(value, name) => [`${Number(value).toFixed(0)}%`, name]}
              labelStyle={{ color: "var(--color-text-primary)" }}
            />
            {moodOrder.map((mood, i) => (
              <Bar
                key={mood}
                dataKey={accessors[i]}
                name={mood}
                isAnimationActive={false}
                stackId="mood"
                fill={moodColor(i, moodOrder.length)}
                radius={i === moodOrder.length - 1 ? [6, 6, 0, 0] : 0}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <MoodLegend moodOrder={moodOrder} />
    </Card>
  );
}
