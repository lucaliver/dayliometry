import { expect, test } from "vitest";
import type { RawDaylioRow } from "./csvParser";
import { suggestMoodOrder } from "./moodInference";
import { normalizeRows, parseScales, splitWords } from "./normalizer";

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
  expect(times("7:30 p. m.", "9:05 a. m.")).toEqual(["9:05 a. m.", "7:30 p. m."]);
  expect(times("下午7:30", "上午9:05")).toEqual(["上午9:05", "下午7:30"]);
});

test("splits words in any language", () => {
  expect(splitWords("L'arte, it's l’été")).toEqual(["arte", "it's", "été"]);
  expect(splitWords("हिन्दी में")).toEqual(["हिन्दी", "में"]);
  expect(splitWords("今日は天気がいい").length).toBeGreaterThan(2);
});

test("suggests a mood order only for moods it knows", () => {
  const entriesWith = (...moods: string[]) => normalizeRows(moods.map((mood) => row({ mood })));

  expect(suggestMoodOrder(entriesWith("rad", "bad", "meh"))).toEqual({
    order: ["bad", "meh", "rad"],
    isKnown: true,
  });
  expect(suggestMoodOrder(entriesWith("rad", "sleepy", "bad"))).toEqual({
    order: ["sleepy", "bad", "rad"],
    isKnown: false,
  });
  expect(suggestMoodOrder(entriesWith("fine", "low"), ["low", "fine", "top"])).toEqual({
    order: ["low", "fine"],
    isKnown: true,
  });
});
