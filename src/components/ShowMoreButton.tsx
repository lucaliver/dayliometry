import { ChevronDownIcon } from "./icons";

/** The expand/collapse toggle used by cards that open showing only their
 * first few rows. Shared so the two never drift apart visually, and so
 * "how many are hidden" is always spelled out rather than left to a bare
 * chevron. */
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
      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium text-(--color-text-secondary) transition-colors active:bg-(--color-surface-2)"
    >
      {expanded ? "Show less" : `Show ${hiddenCount} more`}
      <ChevronDownIcon
        size={14}
        className={`transition-transform ${expanded ? "rotate-180" : ""}`}
      />
    </button>
  );
}
