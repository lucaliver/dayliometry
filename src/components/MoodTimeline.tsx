import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthlyMoodPoint, YearlyMoodReference } from "../types";
import { Card } from "./Card";
import { MoodFace } from "./MoodFace";
import { TOOLTIP_STYLE } from "../lib/chart";
import { formatMonthShort } from "../lib/format";

function MoodAxisTick({
  x,
  y,
  payload,
  moodOrder,
}: {
  x?: number;
  y?: number;
  payload?: { value: number };
  moodOrder: string[];
}) {
  if (x === undefined || y === undefined || !payload) return null;
  const index = Math.round(payload.value);
  if (index < 0 || index >= moodOrder.length) return null;
  // The axis is about 240 px tall, whatever the number of moods.
  const size = Math.min(22, Math.max(14, Math.floor(240 / moodOrder.length)));
  return (
    <g transform={`translate(${Math.max(0, x - size)}, ${y - size / 2})`}>
      <MoodFace index={index} total={moodOrder.length} size={size} />
    </g>
  );
}

export function MoodTimeline({
  monthlyMood,
  yearlyReferences,
  moodOrder,
}: {
  monthlyMood: MonthlyMoodPoint[];
  yearlyReferences: YearlyMoodReference[];
  moodOrder: string[];
}) {
  const bestColor = "var(--color-accent)";
  const wordsColor = "var(--color-info)";

  // A line needs two neighbouring points, so a month between empty ones would be invisible.
  const hasMood = (i: number) => (monthlyMood[i]?.avgMood ?? null) !== null;
  const isIsolated = (i: number) => hasMood(i) && !hasMood(i - 1) && !hasMood(i + 1);

  return (
    <Card section="timeline" subtitle="Monthly mood and words written">
      <div className="h-80 w-full">
        <ResponsiveContainer>
          <ComposedChart data={monthlyMood} margin={{ left: 8, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="moodAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={bestColor} stopOpacity={0.35} />
                <stop offset="100%" stopColor={bestColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: "var(--color-text-secondary)", fontSize: 11 }}
              tickFormatter={formatMonthShort}
              axisLine={{ stroke: "var(--color-border)" }}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              yAxisId="mood"
              domain={[0, moodOrder.length - 1]}
              ticks={moodOrder.map((_, i) => i)}
              interval="preserveStartEnd"
              tick={<MoodAxisTick moodOrder={moodOrder} />}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <YAxis
              yAxisId="words"
              orientation="right"
              domain={[0, (max: number) => Math.ceil(max * 1.25) || 1]}
              tick={{ fill: wordsColor, fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={34}
            />
            <Tooltip
              itemSorter={() => 0}
              wrapperStyle={{ zIndex: 1 }}
              contentStyle={TOOLTIP_STYLE}
              labelStyle={{ color: "var(--color-text-primary)" }}
              labelFormatter={(month) => formatMonthShort(String(month))}
              formatter={(value, name) =>
                name === "Words written"
                  ? [value, name]
                  : [moodOrder[Math.round(Number(value))] ?? value, name]
              }
            />
            <Legend
              itemSorter={null}
              wrapperStyle={{ fontSize: 12, color: "var(--color-text-secondary)" }}
              iconType="circle"
              iconSize={8}
            />
            {/* Only as wide as its year: full lines overlap after a few years. */}
            {yearlyReferences.map((ref) => {
              const months = monthlyMood.filter((m) => m.month.startsWith(String(ref.year)));
              return (
                <ReferenceLine
                  key={ref.year}
                  yAxisId="mood"
                  segment={[
                    { x: months[0].month, y: ref.avgMood },
                    { x: months[months.length - 1].month, y: ref.avgMood },
                  ]}
                  stroke="var(--color-text-tertiary)"
                  strokeDasharray="4 4"
                  label={{
                    value: String(ref.year),
                    position: "insideTopLeft",
                    fill: "var(--color-text-tertiary)",
                    fontSize: 11,
                  }}
                />
              );
            })}
            <Bar
              yAxisId="words"
              dataKey="totalWords"
              name="Words written"
              fill={wordsColor}
              fillOpacity={0.28}
              radius={[3, 3, 0, 0]}
              maxBarSize={10}
              isAnimationActive={false}
            />
            <Line
              yAxisId="mood"
              type="monotone"
              dataKey="avgMood"
              name="Monthly average"
              stroke="var(--color-text-tertiary)"
              strokeWidth={1.25}
              dot={false}
              isAnimationActive={false}
            />
            <Area
              yAxisId="mood"
              type="monotone"
              dataKey="movingAvg3"
              name="3-month moving average"
              stroke={bestColor}
              strokeWidth={2.5}
              fill="url(#moodAreaFill)"
              isAnimationActive={false}
              dot={({ cx, cy, index }) => (
                <g key={index}>
                  {isIsolated(index) && <circle cx={cx} cy={cy} r={3.5} fill={bestColor} />}
                </g>
              )}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
