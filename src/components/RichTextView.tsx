import type { RichText, RichTextPart } from "../types";

const TONE_CLASSES: Record<NonNullable<RichTextPart["tone"]>, string> = {
  strong: "font-semibold text-(--color-text-primary)",
  positive: "font-semibold text-(--color-accent)",
  negative: "font-semibold text-(--color-negative)",
};

export function RichTextView({ parts }: { parts: RichText }) {
  return parts.map((part, i) =>
    part.tone ? (
      <strong key={i} className={TONE_CLASSES[part.tone]}>
        {part.text}
      </strong>
    ) : (
      <span key={i}>{part.text}</span>
    ),
  );
}
