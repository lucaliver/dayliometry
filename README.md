# Dayliometry

A local dashboard for [Daylio](https://daylio.net/) CSV exports, built to show mood and activity trends across multiple years instead of one year at a time. Not affiliated with Daylio.

Runs entirely in the browser. No backend, no accounts, no data leaves your device. No export at hand? The upload screen can open it with sample data.

<p align="center">
  <img src=".github/demo.gif" alt="Dayliometry demo" width="600">
</p>

## Features

- Mood timeline with monthly average and moving average, showing months without entries as gaps
- Year over year comparison of mood, frequency and activity diversity, matching partial years with the same period of the year before
- Activities that go with better or worse days, on the same day and on the day after, compared within the same month and with the days behind each
- A page for every activity: its trend, moods and the activities it goes with
- Insights ranked by how clear the pattern is
- Activity change ranking (risers and fallers) with sparklines
- Activity heatmap
- Mood distribution over time
- Scales level breakdown against mood, monthly trend, weekday pattern and activities correlation
- Best days, with the details of each one
- Notes word search and frequency analysis, ignoring common words in six languages
- Achievements for unusual patterns
- Any number of moods, activities and scales, in any language
- Year in review card to save or share as an image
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
