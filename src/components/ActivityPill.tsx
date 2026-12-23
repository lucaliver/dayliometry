import type { ReactNode } from "react";
import { useOpenActivity } from "./activityContext";

export function ActivityPill({ activity, detail }: { activity: string; detail?: ReactNode }) {
  const openActivity = useOpenActivity();
  return (
    <button
      type="button"
      onClick={() => openActivity(activity)}
      className="flex min-h-10 max-w-full items-center gap-1.5 rounded-full border border-(--color-border) px-3.5 py-1 text-left text-sm transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2)"
    >
      <span className="min-w-0 truncate">{activity}</span>
      {detail && <span className="shrink-0 font-semibold">{detail}</span>}
    </button>
  );
}
