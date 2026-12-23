/** Writes invented exports of very different users to test-data/: npm run test-data */
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../test-data/", import.meta.url);

// Seeded, so every run writes the same files.
function randomFrom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COMMON = [
  "work",
  "gym",
  "reading",
  "family",
  "friends",
  "good sleep",
  "bad sleep",
  "cooking",
  "walk",
  "gaming",
  "music",
  "movies",
  "cleaning",
  "shopping",
  "headache",
  "travel",
  "yoga",
  "date",
];
const WORDS =
  "today tired happy project deadline walk rain sunshine coffee dinner friend sleep long quiet argument music train beach book relaxed worried proud slow busy".split(
    " ",
  );

const pad = (n) => String(n).padStart(2, "0");
const quote = (s) => (/[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);

function formatTime(hour, minute, twelveHours) {
  if (!twelveHours) return `${pad(hour)}:${pad(minute)}`;
  return `${hour % 12 || 12}:${pad(minute)} ${hour < 12 ? "AM" : "PM"}`;
}

/** `moods` go from worst to best. `effects` shifts the mood on the same day or the day after. */
function makeCsv({
  seed,
  from,
  to,
  moods,
  activities = [],
  scales = [],
  effects = {},
  nextDay = {},
  perDay = 1.2,
  skip = 0.08,
  notes = 0.4,
  twelveHours = false,
}) {
  const random = randomFrom(seed);
  const rows = [];
  let carried = 0;

  for (
    const day = new Date(`${from}T12:00:00`);
    day <= new Date(`${to}T12:00:00`);
    day.setDate(day.getDate() + 1)
  ) {
    if (random() < skip) {
      carried = 0;
      continue;
    }
    const season = Math.sin((day.getMonth() / 12) * 2 * Math.PI) * 0.08;
    let tomorrow = 0;
    const count = random() < perDay - 1 ? 2 : 1;

    for (let i = 0; i < count; i++) {
      const done = activities.filter((_, rank) => random() < 0.5 / (1 + rank * 0.18));
      let level = 0.6 + season + carried + (random() + random() + random() - 1.5) * 0.35;
      for (const activity of done) {
        level += effects[activity] ?? 0;
        tomorrow += nextDay[activity] ?? 0;
      }
      const clamped = Math.min(0.999, Math.max(0, level));
      const readings = scales
        .filter(() => random() < 0.8)
        .map(({ name, levels, labels }) => {
          const value =
            1 + Math.min(levels - 1, Math.floor((clamped * 0.6 + random() * 0.4) * levels));
          return labels
            ? `${name}: ${labels[value - 1]} (${value}/${levels})`
            : `${name}: ${value}/${levels}`;
        });
      const note =
        random() < notes
          ? Array.from(
              { length: 4 + Math.floor(random() * 25) },
              () => WORDS[Math.floor(random() * WORDS.length)],
            ).join(" ")
          : "";
      const hour = i === 0 ? 18 + Math.floor(random() * 6) : 7 + Math.floor(random() * 9);
      rows.push([
        `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`,
        day.toLocaleDateString("en-US", { month: "long", day: "numeric" }),
        day.toLocaleDateString("en-US", { weekday: "long" }),
        formatTime(hour, Math.floor(random() * 60), twelveHours),
        moods[Math.floor(clamped * moods.length)],
        done.join(" | "),
        readings.join(" | "),
        "",
        note,
      ]);
    }
    carried = tomorrow;
  }

  const header = "full_date,date,weekday,time,mood,activities,scales,note_title,note";
  return `\uFEFF${header}\n${rows
    .reverse()
    .map((r) => r.map(quote).join(","))
    .join("\n")}\n`;
}

const FIVE_MOODS = ["awful", "bad", "meh", "good", "rad"];
const EFFECTS = { friends: 0.15, headache: -0.3, "bad sleep": -0.15, gym: 0.08 };

const files = {
  "two-moods.csv": {
    seed: 1,
    from: "2025-03-01",
    to: "2026-11-30",
    moods: ["down", "up"],
    activities: COMMON.slice(0, 4),
    effects: { gym: 0.2 },
  },
  "twelve-moods.csv": {
    seed: 2,
    from: "2023-05-10",
    to: "2026-12-10",
    moods: [
      "💀 completely destroyed",
      "furious",
      "sad 😢",
      "anxious and overwhelmed by everything",
      "tired",
      "bored",
      "okay-ish",
      "calm",
      "content",
      "happy 😊",
      "excited",
      "🚀 on top of the world today",
    ],
    activities: [
      "🏋️ palestra",
      "lavoro",
      "studio",
      "famiglia",
      "passeggiata lunghissima con il cane al parco",
      "🎸",
      "caffè",
      "mal di testa",
    ],
    scales: [{ name: "Energy", levels: 5 }],
    effects: { "🎸": 0.2, "mal di testa": -0.3 },
    twelveHours: true,
  },
  "minimal.csv": { seed: 3, from: "2026-09-01", to: "2026-12-05", moods: FIVE_MOODS, notes: 0 },
  "many-activities.csv": {
    seed: 4,
    from: "2022-02-01",
    to: "2026-12-15",
    moods: FIVE_MOODS,
    activities: [...COMMON, ...Array.from({ length: 102 }, (_, i) => `custom activity ${i + 1}`)],
    scales: [
      { name: "Sleep quality", levels: 5, labels: ["Awful", "Poor", "OK", "Good", "Great"] },
      { name: "Energy", levels: 4, labels: ["None", "Low", "Fine", "High"] },
      { name: "Pain", levels: 2, labels: ["Yes", "No"] },
      ...Array.from({ length: 7 }, (_, i) => ({
        name: `Custom scale number ${i + 1}`,
        levels: 3 + (i % 3),
      })),
    ],
    effects: EFFECTS,
    nextDay: { "bad sleep": -0.12 },
  },
  "ten-years.csv": {
    seed: 5,
    from: "2016-06-01",
    to: "2026-12-20",
    moods: FIVE_MOODS,
    activities: [...COMMON, ...Array.from({ length: 30 }, (_, i) => `habit ${i + 1}`)],
    scales: [
      { name: "Sleep quality", levels: 5 },
      { name: "Stress", levels: 5 },
    ],
    effects: EFFECTS,
    nextDay: { gym: 0.1, "bad sleep": -0.12 },
    perDay: 1.6,
    notes: 0.6,
  },
};

mkdirSync(OUT, { recursive: true });
for (const [name, options] of Object.entries(files)) {
  const csv = makeCsv(options);
  writeFileSync(new URL(name, OUT), csv);
  console.log(`${name}: ${csv.split("\n").length - 2} entries`);
}
