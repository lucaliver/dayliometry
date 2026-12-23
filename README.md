# Dayliometry

A local dashboard for [Daylio](https://daylio.net/) CSV exports. It shows mood and activity trends across all your years, not one year at a time. Not affiliated with Daylio.

**[Open Dayliometry](https://lucaliver.github.io/dayliometry/)**

Runs entirely in the browser: no backend, no accounts, no data leaves your device. No export at hand? The upload screen can open it with sample data.

<p align="center">
  <img src=".github/demo.gif" alt="Dayliometry on a phone, with sample data: overview, moods, activities, notes and highlights" width="360">
</p>

## Features

**Overview**

- Insights ranked by how clear the pattern is
- Mood timeline with monthly and moving averages, showing months without entries as gaps
- Year over year comparison, matching partial years with the same period of the year before

**Moods**

- Mix of moods in each year
- Best days, with the details of each one
- Scales against mood, over time, by weekday and with the activities that go with them

**Activities**

- Activities that go with better or worse days, on the same day and on the day after, with the number of days behind each
- A page for every activity: its trend, moods and the activities it goes with
- Rising, falling and steady activities, and a heatmap by year

**Notes**

- Most used words, words typical of each mood and note length
- Word search: how often, in which moods and how it changed

**Highlights**

- Achievements for unusual patterns
- Year in review card to save or share as an image

**Your data, your way**

- Any number of moods, activities and scales, with names in any language. You confirm the order of your moods. Only English common words are left out of the word cloud
- Sections you do not need can be hidden
- Optional saving in the browser, off by default, with one click to delete

## Principles

- 100% local, nothing leaves the browser unless you share it
- No backend, no accounts
- Open-source
- Handles messy or partial data with visible coverage signals
- No AI

## Tech stack

React 19, TypeScript, Vite, Recharts, Tailwind CSS v4, [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0), PapaParse for CSV parsing, Vitest.

## Development

Requires Node.js 22.13 or later.

```sh
npm install
npm run dev      # https://localhost:5173
npm test
npm run lint
npm run build
npm run test-data   # writes invented exports of very different users to test-data/
```

The dev server uses a self-signed certificate, so the browser warns about it on the first visit. HTTPS is needed to try the Share button from a phone on the same network.

`sample-data/daylio_export_full.csv` is invented data covering gaps, partial years, several entries per day, different scales and notes in several languages.

## Project structure

```text
src/
  types/       shared data shapes
  parser/      CSV -> Entry[]
  analytics/   pure functions, one file per stat
  data/        React state (DataContext)
  lib/         dates, formatting, colors, browser storage
  components/  presentational UI
  pages/       dashboard assembly
```

## License

MIT, see [LICENSE](LICENSE).
