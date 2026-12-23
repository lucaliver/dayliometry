import type { HistoryHeaderData } from "../types";
import { formatDate } from "../lib/format";

export function HistoryHeader({ data }: { data: HistoryHeaderData }) {
  const stats = [
    { label: "Tracking since", value: formatDate(data.startDate) },
    { label: "Latest entry", value: formatDate(data.endDate) },
    { label: "Days tracked", value: `${data.daysTracked} / ${data.totalDaySpan}` },
    { label: "Entries / week", value: data.entriesPerWeek.toFixed(1) },
  ];

  return (
    <section
      aria-label="History"
      className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-3xl bg-(--color-surface) p-5 sm:grid-cols-4 sm:px-7"
    >
      {stats.map((s) => (
        <div key={s.label}>
          <p className="text-sm text-(--color-text-secondary)">{s.label}</p>
          <p className="text-lg font-bold tracking-tight">{s.value}</p>
        </div>
      ))}
    </section>
  );
}
