import { ChevronDownIcon } from "./icons";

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
