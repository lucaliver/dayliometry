import { moodColor } from "../lib/color";

const INK = "#16191b";
const line = {
  stroke: INK,
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  fill: "none",
} as const;

const DOT_EYES = (
  <>
    <circle cx="8.2" cy="10.2" r="1.35" fill={INK} />
    <circle cx="15.8" cy="10.2" r="1.35" fill={INK} />
  </>
);

/** Worst to best. */
const EXPRESSIONS = [
  <>
    <path d="M6.6 8.2 9.6 10 6.6 11.8M17.4 8.2 14.4 10 17.4 11.8" {...line} />
    <path d="M7.8 17Q12 12.8 16.2 17" {...line} />
  </>,
  <>
    <path d="M6.2 8.3 9.4 7M17.8 8.3 14.6 7" {...line} strokeWidth={1.2} />
    <circle cx="8.2" cy="10.9" r="1.3" fill={INK} />
    <circle cx="15.8" cy="10.9" r="1.3" fill={INK} />
    <path d="M8.2 16.6Q12 13.6 15.8 16.6" {...line} />
  </>,
  <>
    {DOT_EYES}
    <path d="M8.2 15.4H15.8" {...line} />
  </>,
  <>
    {DOT_EYES}
    <path d="M7.6 14.4Q12 18.2 16.4 14.4" {...line} />
  </>,
  <>
    <path d="M6.4 10.6Q8.2 7.8 10 10.6M14 10.6Q15.8 7.8 17.6 10.6" {...line} />
    <path d="M6.8 13.6H17.2Q16.6 18.9 12 18.9T6.8 13.6Z" fill={INK} />
  </>,
];

/** Five expressions and as many colours as there are moods, so scales of any length work. */
export function MoodFace({
  index,
  total,
  size = 22,
  className = "shrink-0",
}: {
  index: number;
  total: number;
  size?: number;
  className?: string;
}) {
  const position = total > 1 ? Math.min(1, Math.max(0, index / (total - 1))) : 1;

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r="11.5" fill={moodColor(index, total)} />
      {EXPRESSIONS[Math.round(position * (EXPRESSIONS.length - 1))]}
    </svg>
  );
}
