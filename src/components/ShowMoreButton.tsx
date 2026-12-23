import { mdiChevronDown } from "@mdi/js";
import { Icon } from "./Icon";

export function ShowMoreButton({
  expanded,
  hiddenCount,
  onToggle,
}: {
  expanded: boolean;
  hiddenCount: number;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-medium text-(--color-accent) transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2)"
    >
      {expanded ? "Show less" : `Show ${hiddenCount} more`}
      <Icon
        path={mdiChevronDown}
        size={18}
        className={`transition-transform ${expanded ? "rotate-180" : ""}`}
      />
    </button>
  );
}
