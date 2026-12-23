import { EXPORT_FONT_SANS } from "./theme";

let sharedCtx: CanvasRenderingContext2D | null = null;

function getCtx(): CanvasRenderingContext2D {
  if (!sharedCtx) {
    sharedCtx = document.createElement("canvas").getContext("2d");
  }
  return sharedCtx!;
}

export function measureWidth(text: string, fontSizePx: number, fontWeight = 400): number {
  const ctx = getCtx();
  ctx.font = `${fontWeight} ${fontSizePx}px ${EXPORT_FONT_SANS}`;
  return ctx.measureText(text).width;
}

export function fitFontSize(
  text: string,
  maxWidth: number,
  maxFontSize: number,
  fontWeight = 800,
): number {
  const widthAtMax = measureWidth(text, maxFontSize, fontWeight);
  return widthAtMax > maxWidth ? maxFontSize * (maxWidth / widthAtMax) * 0.98 : maxFontSize;
}

/** SVG <text> has no text-overflow. */
export function truncateToWidth(
  text: string,
  maxWidth: number,
  fontSizePx: number,
  fontWeight = 400,
): string {
  const ctx = getCtx();
  ctx.font = `${fontWeight} ${fontSizePx}px ${EXPORT_FONT_SANS}`;
  if (ctx.measureText(text).width <= maxWidth) return text;

  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = `${text.slice(0, mid).trimEnd()}…`;
    if (ctx.measureText(candidate).width <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return lo === 0 ? "…" : `${text.slice(0, lo).trimEnd()}…`;
}
