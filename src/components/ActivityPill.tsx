import type { ReactNode } from "react";
import { activityIcon } from "../lib/activityIcons";
import { useOpenActivity } from "./activityContext";
import { Icon } from "./Icon";

export function ActivityIcon({ activity, size = 18 }: { activity: string; size?: number }) {
  const path = activityIcon(activity);
  return path && <Icon path={path} size={size} className="shrink-0 text-(--color-accent)" />;
}

export function ActivityPill({ activity, detail }: { activity: string; detail?: ReactNode }) {
  const openActivity = useOpenActivity();
  return (
    <button
      type="button"
      onClick={() => openActivity(activity)}
      className="flex min-h-9 max-w-full items-center gap-1.5 rounded-full border border-(--color-border) px-3 py-1 text-left text-sm transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2)"
    >
      <ActivityIcon activity={activity} />
      <span className="min-w-0 truncate">{activity}</span>
      {detail && <span className="shrink-0 font-semibold">{detail}</span>}
    </button>
  );
}
