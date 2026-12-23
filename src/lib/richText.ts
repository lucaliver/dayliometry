import type { RichText, RichTextPart } from "../types";

/** Builds a sentence from a template. Plain values stay plain text. */
export function rich(
  strings: TemplateStringsArray,
  ...values: (RichTextPart | string | number)[]
): RichText {
  const parts: RichText = [];
  strings.forEach((text, i) => {
    if (text) parts.push({ text });
    if (i < values.length) {
      const value = values[i];
      parts.push(typeof value === "object" ? value : { text: String(value) });
    }
  });
  return parts;
}

export function strong(value: string | number): RichTextPart {
  return { text: String(value), tone: "strong" };
}

/** A signed whole percentage, coloured by direction. */
export function signedPct(value: number): RichTextPart {
  const rounded = Math.round(value);
  return {
    text: `${rounded > 0 ? "+" : ""}${rounded}%`,
    tone: rounded < 0 ? "negative" : "positive",
  };
}
