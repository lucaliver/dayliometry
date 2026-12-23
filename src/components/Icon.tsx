/** `path` comes from @mdi/js (Material Design Icons, Apache 2.0). */
export function Icon({
  path,
  size = 20,
  className = "shrink-0",
}: {
  path: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d={path} fill="currentColor" />
    </svg>
  );
}

/** Dark symbol on a coloured disc, as in Daylio's "More" screen. */
export function IconDisc({
  path,
  color,
  size = 40,
}: {
  path: string;
  color: string;
  size?: number;
}) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full text-black"
      style={{ background: color, width: size, height: size }}
    >
      <Icon path={path} size={size * 0.6} />
    </span>
  );
}
