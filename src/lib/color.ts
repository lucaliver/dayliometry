/** Worst to best. Chosen by hand: blending Daylio's five colours gives dull greys between orange
 * and blue. */
const SHADES = [
  "#f31e3c", // awful in Daylio
  "#fa6432",
  "#f78b1c", // bad
  "#f9c22e",
  "#c98be6",
  "#8088f2",
  "#58a6d7", // meh
  "#56d3dc",
  "#cfe04a",
  "#8ecd27", // good
  "#3fbf4f",
  "#13b890", // rad
];

/** Which shades to use for a scale of 1 to 11 moods. Five moods get exactly Daylio's colours. */
const PICKS: number[][] = [
  [11],
  [0, 11],
  [0, 6, 11],
  [0, 2, 9, 11],
  [0, 2, 6, 9, 11],
  [0, 2, 4, 6, 9, 11],
  [0, 2, 4, 6, 7, 9, 11],
  [0, 2, 3, 4, 6, 7, 9, 11],
  [0, 2, 3, 4, 6, 7, 8, 9, 11],
  [0, 2, 3, 4, 5, 6, 7, 8, 9, 11],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11],
];

function blend(from: string, to: string, t: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) => Math.round(channel(from, i) + (channel(to, i) - channel(from, i)) * t))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Averages take the colour of the nearest mood, so a colour always means the same mood. */
export function moodColor(value: number, total: number): string {
  const index = Math.min(total - 1, Math.max(0, Math.round(value)));
  if (total <= PICKS.length) return SHADES[PICKS[total - 1][index]];

  const position = (index / (total - 1)) * (SHADES.length - 1);
  const lower = Math.floor(position);
  const upper = Math.min(lower + 1, SHADES.length - 1);
  return blend(SHADES[lower], SHADES[upper], position - lower);
}
