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
- [x] **Filter common words out of the word cloud** ("the", "with", "that"), in more than one language.
- [x] **Replace the red-to-green heatmap scale:** red reads as "bad" when it only means "infrequent".
- [x] **Add a "Try it with sample data" button** on the upload screen.

## Phase 5: Upgrades and performance

- [x] **Upgrade major versions, one at a time:** Vite 8, TypeScript 6, ESLint 10, Recharts 3.
- [x] **Split the JavaScript bundle** (736 kB, 212 kB gzipped), for example by lazy-loading the dashboard. After Recharts 3, which changes the bundle size.
- [x] **Update the README:** add the new features, and fix the best/worst day drill-down, since only best days exist.

## Later

- [ ] **Upgrade to TypeScript 7** once `typescript-eslint` supports it (8.77 needs TypeScript below 6.1).
- [ ] **Record a new README demo.** `.github/demo.gif` shows the old interface.
