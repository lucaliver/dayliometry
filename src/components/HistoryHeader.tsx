import { mdiCalendarCheck, mdiCalendarStart, mdiCounter, mdiPencil } from "@mdi/js";
import type { HistoryHeaderData } from "../types";
import { formatDate } from "../lib/format";
import { IconDisc } from "./Icon";

export function HistoryHeader({ data }: { data: HistoryHeaderData }) {
  const stats = [
    {
      icon: mdiCalendarStart,
      color: "#13b890",
      label: "Tracking since",
      value: formatDate(data.startDate),
    },
    { icon: mdiPencil, color: "#58a6d7", label: "Latest entry", value: formatDate(data.endDate) },
    {
      icon: mdiCalendarCheck,
      color: "#8ecd27",
      label: "Days tracked",
      value: `${data.daysTracked} / ${data.totalDaySpan}`,
    },
    {
      icon: mdiCounter,
      color: "#f78b1c",
      label: "Entries / week",
      value: data.entriesPerWeek.toFixed(1),
    },
  ];

  return (
    <section
      aria-label="History"
      className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-3xl bg-(--color-surface) p-5 sm:grid-cols-4 sm:px-7"
    >
      {stats.map((s) => (
        <div key={s.label} className="flex items-center gap-2.5">
          <IconDisc path={s.icon} color={s.color} size={36} />
          <div className="min-w-0">
            <p className="text-sm text-(--color-text-secondary)">{s.label}</p>
            <p
              className="leading-tight font-bold tracking-tight sm:text-lg"
              style={{ color: s.color }}
            >
              {s.value}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}
