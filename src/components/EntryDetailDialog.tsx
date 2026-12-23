import type { ScoredEntry } from "../types";
import { ActivityPill } from "./ActivityPill";
import { Dialog } from "./Dialog";
import { MoodFace } from "./MoodFace";
import { MoodName } from "./MoodName";
import { formatDate, formatWeekday } from "../lib/format";

export function EntryDetailDialog({
  entry,
  moodOrder,
  onClose,
}: {
  entry: ScoredEntry;
  moodOrder: string[];
  onClose: () => void;
}) {
  return (
    <Dialog label={`Entry of ${formatDate(entry.date)}`} onClose={onClose}>
      <div className="mb-6 flex items-center gap-4 pr-12">
        <MoodFace index={entry.moodValue} total={moodOrder.length} size={60} />
        <div className="min-w-0">
          <p className="text-sm font-medium uppercase tracking-wide text-(--color-text-secondary)">
            {formatWeekday((entry.date.getDay() + 6) % 7)}, {formatDate(entry.date)}
          </p>
          <p className="flex flex-wrap items-baseline gap-x-2.5 leading-tight">
            <MoodName index={entry.moodValue} moodOrder={moodOrder} className="text-2xl" />
            <span className="text-sm text-(--color-text-secondary)">{entry.time}</span>
          </p>
        </div>
      </div>

      {entry.activities.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {entry.activities.map((activity) => (
            <ActivityPill key={activity} activity={activity} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-(--color-text-tertiary)">No activities logged.</p>
      )}

      {entry.scales.length > 0 && (
        <ul className="mt-5 space-y-1.5 border-t border-(--color-border)/60 pt-4 text-sm">
          {entry.scales.map((scale) => (
            <li key={scale.name} className="flex justify-between gap-4">
              <span className="min-w-0 text-(--color-text-secondary) wrap-anywhere">
                {scale.name}
              </span>
              <span className="shrink-0 font-semibold">
                {scale.label ?? `${scale.value}/${scale.levels}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
