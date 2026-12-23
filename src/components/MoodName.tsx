import { moodColor } from "../lib/color";

export function MoodName({
  index,
  moodOrder,
  className = "",
}: {
  index: number;
  moodOrder: string[];
  className?: string;
}) {
  return (
    <span
      className={`font-bold wrap-anywhere ${className}`}
      style={{ color: moodColor(index, moodOrder.length) }}
    >
      {moodOrder[index]}
    </span>
  );
}

/** For charts. Wraps, because there can be many moods with long names. */
export function MoodLegend({
  moodOrder,
  extra = [],
}: {
  moodOrder: string[];
  extra?: { label: string; color: string }[];
}) {
  const moods = moodOrder.map((label, i) => ({ label, color: moodColor(i, moodOrder.length) }));
  return (
    <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-sm text-(--color-text-secondary)">
      {[...moods, ...extra].map(({ label, color }) => (
        <li key={label} className="flex max-w-40 items-center gap-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
          <span className="truncate" title={label}>
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}
