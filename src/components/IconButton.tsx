import { Icon } from "./Icon";

/** Round and outlined, as in Daylio's header. The label shows only on wide screens. */
export function IconButton({
  icon,
  label,
  onClick,
  expanded,
}: {
  icon: string;
  label: string;
  onClick: () => void;
  expanded?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-expanded={expanded}
      className="flex h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-(--color-border) text-sm font-medium transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2) lg:px-4"
    >
      <Icon path={icon} />
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}
