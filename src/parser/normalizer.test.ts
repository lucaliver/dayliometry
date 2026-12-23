import { expect, test } from "vitest";
import type { RawDaylioRow } from "./csvParser";
import { normalizeRows, parseScales } from "./normalizer";

function row(overrides: Partial<RawDaylioRow>): RawDaylioRow {
  return {
    full_date: "2025-03-01",
    date: "March 1",
    weekday: "Saturday",
    time: "20:00",
    mood: "good",
    activities: "",
    scales: "",
    note_title: "",
    note: "",
    ...overrides,
  };
}

test("turns CSV rows into entries, oldest first, skipping invalid rows", () => {
  const entries = normalizeRows([
    row({ full_date: "2025-03-02", activities: "work | gym |  " }),
    row({ full_date: "not a date" }),
    row({ mood: "" }),
    row({ full_date: "2024-12-31", note: "Long day<br>at work" }),
  ]);

  expect(entries.map((e) => e.fullDate)).toEqual(["2024-12-31", "2025-03-02"]);
  expect(entries[0].noteWords).toEqual(["long", "day", "at", "work"]);
  expect(entries[1].activities).toEqual(["work", "gym"]);
});

test("reads named and unnamed scales, including Daylio's 5/4 levels", () => {
  expect(parseScales("Sleep:\u00a0Great\u00a0(5/4) | Energy: 2/5")).toEqual([
    { name: "Sleep", value: 5, levels: 4, label: "Great" },
    { name: "Energy", value: 2, levels: 5, label: null },
  ]);
});

test("orders same-day entries by time, in 24h and 12h exports", () => {
  const times = (...values: string[]) =>
    normalizeRows(values.map((time) => row({ time }))).map((e) => e.time);

  expect(times("22:00", "9:05", "13:30")).toEqual(["9:05", "13:30", "22:00"]);
  expect(times("10:00 PM", "9:05 am", "12:30 AM")).toEqual(["12:30 AM", "9:05 am", "10:00 PM"]);
});
