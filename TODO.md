# TODO

Phases are in implementation order, and so are the tasks inside each one. Each task should fit in its own commit.

## Phase 1: Safety net

Comes first so every later change is checked.

- [x] **Fix vulnerable dependencies** within the current major versions (`npm audit`: 14, of which 2 critical), then re-check the app.
- [x] **Add Vitest with a few essential tests:** only the CSV parsing and the main statistics, where a wrong number would go unnoticed. No tests for charts, buttons or styling, and no coverage target.
- [x] **Run lint and tests in CI** before deploying (`.github/workflows/deploy.yml` only builds).

## Phase 2: Correct numbers

Write one failing test for each calculation bug before fixing it. The React keys bug does not need one.

- [x] **Extract duplicated helpers** (`monthKey`, `MS_PER_DAY`, `mean`, grouping by year) into `src/lib`. The fixes below touch the same files.
- [x] **Sort same-day entries by time.** `src/parser/normalizer.ts` sorts by date only, so the Mood Rollercoaster badge can report a swing backwards.
- [x] **Fix duplicate React keys in "Best days".** `src/components/StandoutDays.tsx` uses `fullDate` as the key, which repeats when two entries share a day.
- [x] **Fix inflated mood change percentages.** They are computed on the internal 0-based value but shown next to the 1-based one (3.52 to 3.57 reads +2% instead of +1%). Affects `src/analytics/yearOverYear.ts` and `src/analytics/yearInReview.ts`.
- [x] **Compare partial years fairly:** use the same period of the previous year, and hide the delta when there is none. Same files as the previous task.
- [x] **Show months without entries as gaps in "Mood over time".** `src/analytics/monthlyMood.ts` drops them; `buildByMonth` in `src/analytics/scales.ts` already handles this. The 3-month average only counts months with entries.

## Phase 3: Code cleanup

No visible changes, done before new features build on this code.

- [x] **Return structured data from `src/analytics/insights.ts` and `achievements.ts`.** The components currently work out the styling by parsing the sentences.
- [x] **Add an error boundary per section**, so one error does not blank the whole page.
- [x] **Remove code comments across `src`**, keeping only the important ones: non-obvious constraints, Daylio export quirks, browser workarounds and the reasons behind statistical thresholds. Shorten those that stay, and drop every reference to `Plan.md` and `TECH_DOC`, which are not in the repo.

## Phase 4: User experience

- [x] **Keep data across refreshes:** opt-in local storage, with a clear-data button. Needs the error boundary, so bad saved data cannot lock the user out.
- [x] **Show empty months as gaps in the share card chart too.** `monthlySparkline` in `src/analytics/yearInReview.ts` still skips them.
- [x] **Let every earned achievement show.** `getAchievements` keeps only the first six of eight, so War and Peace and Mood Rollercoaster never appear for long histories.
- [x] **Add in-page navigation:** the dashboard is over 6,000 px tall.
- [x] **Fix ARIA patterns** alongside the navigation: tabs have no tab panels, and the sections menu uses `role="menu"` around checkboxes.
- [x] **Filter common words out of the word cloud** ("the", "with", "that"), in English only: other languages are left as they are.
- [x] **Replace the red-to-green heatmap scale:** red reads as "bad" when it only means "infrequent".
- [x] **Add a "Try it with sample data" button** on the upload screen.

## Phase 5: Upgrades and performance

- [x] **Upgrade major versions, one at a time:** Vite 8, TypeScript 6, ESLint 10, Recharts 3.
- [x] **Split the JavaScript bundle** (736 kB, 212 kB gzipped), for example by lazy-loading the dashboard. After Recharts 3, which changes the bundle size.
- [x] **Update the README:** add the new features, and fix the best/worst day drill-down, since only best days exist.

## Phase 6: Dayliometry

Steps are in order. The name comes first because the logo, share card and demo depend on it. The restyle comes before the features, so they are built once and in the new style.

**Rules for every task in this phase**

- **Everything users track is their own.** The number and names of moods, the activities and the scales differ from person to person, in any language. Never assume five moods, known activity names or a given scale. Every screen must work with:
  - 2 moods or more than 10, with long names or emoji
  - no activities, or more than 100
  - no scales or many, with any number of levels, named or not
- **No word lists tied to a language**, except the common English words and Daylio's own mood names, which are only a starting order. Use the browser's language features instead.
- **Fluid and easy to use comes before looks.** The restyle must not make the site slower or harder to use:
  - scrolling, tabs and filters respond at once, on mid-range phones and with 10 years of entries too
  - animations are short, never delay an action and respect reduced motion
  - comfortable touch targets, readable text, full keyboard use, no sideways scrolling of the page
  - the main information is visible without hunting for it

**Other projects worth a look when useful.** Take ideas freely, but copy code only where the licence allows it.

- [Daylio Inspector](https://github.com/LenixC/DaylioStreamlit) (no licence, ideas only): links between activities and moods, recurring activity groups.
- [NiklasvonM/Daylio](https://github.com/NiklasvonM/Daylio) (MIT): next-day correlations, network of related activities.
- [Life Pattern Journal](https://lifepatternjournal.app/tools/daylio-patterns) (website, ideas only): findings in plain sentences, with a confidence level and the days behind each.
- [daylio-backup](https://github.com/jaysri-eng/daylio-backup) (MIT): reads `.daylio` backups in the browser.
- [daylio-viewer](https://github.com/Lego4m/daylio-viewer) (MIT): online viewer for `.daylio` backups.

### 6.1 Rename to Dayliometry

"Daylytics" is already taken. On 2026-12-23 "dayliometry" was free on `.com`, `.app`, npm and GitHub.

- [x] **Choose the name: Dayliometry.** Decided on 2026-12-23.
- [x] **Rename everywhere:** page title, logo, share card, file names of saved images, README, `package.json`.
- [x] **Show "Not affiliated with Daylio" on the site**, not only in the README, since the new name contains "Daylio".
- [x] **Keep saved data working:** move the `daylytics:data` and `daylytics:hiddenSections` browser storage keys to the new name.
- [x] **Rename the GitHub repository** and update `PAGES_BASE` in `deploy.yml`, together with the release. The site address changes and GitHub Pages does not redirect the old one.

### 6.2 Restyle: foundations

Reference: the screenshots in `daylio_screenshots/`, kept out of the repository. Take the visual language, not the logo, illustrations or icons.

- [x] **Add test CSVs for very different users:** few and many moods, no activities or scales, 100 activities, 10 years of entries. Check every screen with each one.
- [x] **Measure speed before the restyle** with the 10-year file, as a reference: opening the dashboard, scrolling, changing tab.
  - Production build, phone size, CPU slowed 4 times. Before: opens in 291 ms (694 ms of long tasks in all), scrolls at 60 frames per second, tabs change in 5 to 91 ms.
  - After: opens in 336 ms (579 ms of long tasks), same scrolling, areas change in 13 to 75 ms.
- [x] **New colours** in `src/index.css`, `src/lib/theme.ts` and `src/lib/color.ts`, read from the screenshots:
  - background `#000000`, cards `#1d2124`, buttons `#484c4f`, dividers `#474b4e`, accent `#13b890`
  - moods: rad `#13b890`, good `#8ecd27`, meh `#58a6d7`, bad `#f78b1c`, awful `#f31e3c`
- [x] **Colours for any number of moods.** Blending the five colours directly gives dull greys between blue and orange, so choose the in-between shades by hand and check that neighbouring moods stay distinct.
- [x] **Cards and lists:** no borders, larger corners, more space, thin inset dividers between rows.
- [x] **Mood faces** closer to Daylio's, also in the favicon and the share card.
- [x] **Icons**, from an openly licensed set, must be similar to Daylio's:
  - sections: a coloured disc with a dark symbol next to each title, as in Daylio's "More" screen
  - activities: outlined pills. The icons matched by name were removed later, because they only worked in a few languages

### 6.3 Restyle: screens

- [x] **Navigation:** a bottom bar with a highlighted pill on phones, the top bar on larger screens. Group the sections into a few areas, such as Overview, Moods, Activities, Notes and Share, leaving room for the new features.
- [x] **Upload and mood confirmation screens**, with the mood faces as the main element.
- [x] **Entry detail like a Daylio entry:** large face, date, mood name in its colour, time on the right, activity pills below.
- [x] **Achievements as medals**, with a short confetti effect that respects reduced motion.

### 6.4 Features: activities and patterns

The main gap compared with other projects.

- [x] **Activities and mood:** which activities go with better or worse days, with the number of days behind each. Wording must not suggest a cause.
- [x] **Next-day effects:** how mood compares the day after an activity, such as the day after sport. Only count consecutive tracked days, and reuse the minimum samples of the task above.
- [x] **Activity page:** selecting an activity anywhere shows its trend, moods, next-day effect and the activities it goes with.
- [x] **Better insights:** rank them by how strong the pattern is, include the two analyses above, and drop weak ones such as "headache" as a consistent habit.

## Later

The rules of phase 6 apply here too.

### Time

- [ ] **Period filter:** all time, one year or a custom range, applied to the whole dashboard.
- [ ] **Calendar of all years:** one coloured square per day, years stacked for comparison. Selecting a day opens its entries.
- [ ] **Mood by weekday and time of day.**

### Import and offline

- [ ] **Custom moods:** assign any number of moods to Daylio's five groups on the confirmation screen, instead of only ordering them. Add a sample CSV with custom moods and 12-hour times.
- [ ] **Read `.daylio` backups as well as CSV.** The backup holds each mood's place on the five-step scale, so the confirmation screen can be skipped. It also holds the whole diary: read it only in the browser, keep only what the CSV import keeps, and say so on the upload screen.
- [ ] **Work offline and install as an app** on phones.

### Wrap-up

- [ ] **Check phones, keyboard, contrast and the saved share card** with every test CSV, and compare the speed with the first measurement.
- [ ] **Update the README and record a new demo.** `.github/demo.gif` shows the old interface.

### Tooling

- [ ] **Upgrade to TypeScript 7** once `typescript-eslint` supports it (8.77 needs TypeScript below 6.1).
