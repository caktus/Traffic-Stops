---
id: TR-471
github_issue: 471
github_url: https://github.com/caktus/Traffic-Stops/issues/471
last_synced: '2026-12-02T14:17:39.797891+00:00'
synced_hash: abcc7d12ef84bd4acfb40adbcd5ca61eccefb46835e07d9d9faa1f46194ec1ea
title: Add stop volume slider to bubble map
type: Feature
assignee: '@me'
labels:
- phase/draft
context:
  relates_to:
  - TR-468
---

As a user, I want to filter police departments by total stop volume, so that I can find agencies without dense groups of bubbles obscuring them.

The police bubble map remains difficult to use in the Triangle and Charlotte, where large numbers of agencies overlap.

### To Do
- Determine how the selected volume band interacts with the existing race, year, and disparity filters.

## AC
- [ ] A slider above the police bubble map allows users to filter agencies by total stops.
- [ ] The filter defaults to all agencies, can be reset, and remains understandable and keyboard-operable on desktop and mobile.

<!-- tickets:research -->
- The current develop branch already includes an agency-volume control above the bubble size legend. It is a mutually exclusive button group with `All agencies`, `15,000+ stops`, and `Under 15,000 stops` (`frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js:203-225`). This shipped in commit 9de2637f (`Let users filter police bubbles by agency volume (#467)`). It is a button group, not a slider.
- The control stores its selection in local React state and defaults to all agencies. It filters the map rows but does not filter the police data table, which still receives the complete API response (`frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js:71, 157-163, 168-175`). The selection remains in place when year or race changes because the component stays mounted.
- Volume filtering is applied after the existing sub-threshold population toggle and disparity-category toggles. The category filters and stop-volume filter therefore combine rather than replace one another (`frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js:142-163`). Changing the volume control clears the active hover and tooltip.
- The cutoff is exactly 15,000: agencies with `total_stops >= 15000` are major agencies, and those below 15,000 are smaller agencies. Missing or nonnumeric values are treated as zero for filtering, while the all-agencies mode returns every row unchanged (`frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js:31-50`).
- Bubble size continues to use the full API response rather than the filtered subset. The logarithmic scale runs from the smallest positive total to the 95th percentile, clamps high-volume agencies, and generates the existing three-value size legend (`frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js:80-106`).
- The displayed volume value is `total_stops`, not the selected racial group's `stops`. For a specific year it represents stops across all races for the agency and year; when all years is selected, existing tests define it as the rounded per-year average (`frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js:117-125`; `nc/tests/test_likelihood_comparison.py:938-986`).
- The police endpoint does not return every police department. It excludes sheriff agencies, requires the selected race, a valid stop-rate ratio, coordinates, and at least 100 stops for that race. It can also include qualifying voluntarily reporting agencies with populations below 10,000 when the map's sub-threshold toggle is enabled (`nc/views/likelihood.py:526-590`).
- The page-level year and race filters are in the shared filter bar and encoded in the URL. The bubble control is not encoded in the URL, so browser refresh starts it back at all agencies (`frontend/src/Components/AgencyDisparities/AgencyDisparities.js:35-62`; `frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js:71`).
- The three modes have keyboard-operable buttons, visible `aria-pressed` state, focus styles, a responsive mobile layout, and an empty-result status when no agencies match the combined filters (`frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js:203-239`; `frontend/src/Components/AgencyDisparities/AgencyDisparities.styled.js:194-275`).
- No frontend tests cover `filterAgenciesByVolume` or the volume control interaction. Backend tests cover the meaning of `total_stops` and endpoint eligibility, but not the frontend filter (`frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js`; `nc/tests/api/test_disparities.py:210-286`; `nc/tests/test_likelihood_comparison.py:938-986`).

### Database observations (2026-12-02)
- **Summary:** `total_stops` is the all-race agency total, not the selected race's stops. “All” uses average yearly totals, while an explicit year uses that year's total. Agency availability and volume are highly skewed by race and year: Black/All has 131 agencies with a median of 2,031 and a maximum of 95,083, while Native American/All has only 6 agencies. For Black/All, 100 of 131 agencies are below 5,000 stops and only 9 are at or above 15,000. Fixed bands may therefore be uneven or empty for some filters, and agencies can cross a threshold when the year changes.
- `LikelihoodOfStopSummary` contains 307 distinct agencies across materialized-view years 2000-2026. The dashboard's selectable explicit years come from `NCCensusProfile` and currently span 2009-2023; the `All` branch reads all materialized-view years rather than the Census year list (`nc/views/likelihood.py:217-280`; `nc/models.py:648-683`).
- The endpoint's eligibility rules produce materially different agency sets by race. For `All` years, it currently returns 131 agencies for Black, 93 for Hispanic, 17 for Asian, 6 for Native American, and 9 for Other. For 2023, the corresponding counts are 105, 87, 26, 6, and 10.
- For the default `All` years / Black view, the 131 agency volumes range from 139 to 95,083 stops, with a median of 2,031. The 20,000+ band contains Charlotte-Mecklenburg (95,083), Raleigh (51,423), Fayetteville (36,799), Greensboro (30,630), Winston-Salem (24,910), and Concord (21,463).
- The same default view distributes across the bands requested for context as follows: 30 below 1,000; 70 from 1,000-4,999; 19 from 5,000-9,999; 3 from 10,000-14,999; 3 from 15,000-19,999; and 6 at 20,000 or more. Thus 100 of 131 agencies, about 76%, have fewer than 5,000 stops.
- In 2023 / Black, the 105 agency volumes range from 286 to 73,164 stops, with a median of 2,449. Their distribution is 17 below 1,000; 53 from 1,000-4,999; 23 from 5,000-9,999; 6 from 10,000-14,999; 1 from 15,000-19,999; and 5 at 20,000 or more.
- The same volume bands do not have agencies in every race/year combination. For example, the current `All` years / Asian view has no agency below 1,000 stops and the `All` years / Native American view has only six agencies spread across four bands. A volume choice's result set can therefore be empty even when the overall race/year view has data.
- Agency totals change with the year selection. For example, Durham appears at 15,811 in `All` / Black but 14,754 in 2023 / Black, moving across the 15,000 boundary. Greensboro appears at 30,630 in `All` / Black but 14,510 in 2023 / Black.

### Filtered stop-volume examples (2026-12-02)
The same endpoint filters are used as the page. `All` uses the materialized view's no-year average; explicit 2023 uses that year's totals. `total_stops` is the all-race agency total, while `stops` is the selected-race count used for endpoint eligibility.

| Race            | Year | Agencies |   Min |    P25 | Median |    P75 |    P90 |    P95 |    Max |
| --------------- | ---- | -------: | ----: | -----: | -----: | -----: | -----: | -----: | -----: |
| Black           | All  |      131 |   139 |  1,083 |  2,031 |  4,502 |  7,845 | 17,119 | 95,083 |
| Black           | 2023 |      105 |   286 |  1,384 |  2,449 |  5,713 | 11,448 | 16,907 | 73,164 |
| Hispanic        | All  |       93 |   603 |  1,834 |  3,028 |  5,975 | 12,719 | 22,842 | 95,083 |
| Hispanic        | 2023 |       87 |   762 |  1,769 |  3,801 |  6,832 | 12,430 | 20,536 | 73,164 |
| Asian           | All  |       17 | 3,739 |  6,434 | 15,320 | 24,910 | 42,649 | 60,155 | 95,083 |
| Asian           | 2023 |       26 | 2,085 |  5,927 |  9,002 | 13,918 | 36,764 | 40,102 | 73,164 |
| Native American | All  |        6 |   306 |  1,421 |  8,982 | 26,802 | 33,714 | 35,257 | 36,799 |
| Native American | 2023 |        6 |   492 |    816 |  6,676 | 28,797 | 37,440 | 38,940 | 40,440 |
| Other           | All  |        9 | 5,314 | 11,495 | 15,320 | 36,799 | 60,155 | 77,619 | 95,083 |
| Other           | 2023 |       10 | 5,347 |  8,717 | 13,188 | 33,677 | 43,712 | 58,438 | 73,164 |

Actual agency totals, sorted from highest to lowest (up to 10 per filter):

- **Black / All:** Charlotte-Mecklenburg 95,083; Raleigh 51,423; Fayetteville 36,799; Greensboro 30,630; Winston-Salem 24,910; Concord 21,463; High Point 18,427; Durham 15,811; Cary 15,320; Wilmington 12,760.
- **Black / 2023:** Charlotte-Mecklenburg 73,164; Fayetteville 40,440; Raleigh 39,088; Concord 34,441; High Point 21,861; Greenville 17,445; Durham 14,754; Greensboro 14,510; Wilson 12,863; Wilmington 12,142.
- **Hispanic / All:** Charlotte-Mecklenburg 95,083; Raleigh 51,423; Fayetteville 36,799; Greensboro 30,630; Winston-Salem 24,910; Concord 21,463; High Point 18,427; Durham 16,470; Cary 15,320; Wilmington 12,760.
- **Hispanic / 2023:** Charlotte-Mecklenburg 73,164; Fayetteville 40,440; Raleigh 39,088; Concord 34,441; High Point 21,861; Greenville 17,445; Durham 14,754; Greensboro 14,510; Wilson 12,863; Wilmington 12,142.
- **Asian / All:** Charlotte-Mecklenburg 95,083; Raleigh 51,423; Fayetteville 36,799; Greensboro 30,630; Winston-Salem 24,910; Concord 21,463; High Point 18,427; Durham 16,470; Cary 15,320; Jacksonville 12,554.
- **Asian / 2023:** Charlotte-Mecklenburg 73,164; Fayetteville 40,440; Raleigh 39,088; Concord 34,441; High Point 21,861; Durham 14,754; Greensboro 14,510; Wilmington 12,142; Cary 11,865; Kannapolis 10,822.
- **Native American / All:** Fayetteville 36,799; Greensboro 30,630; Cary 15,320; Lumberton 2,644; Laurinburg 1,013; Pembroke 306.
- **Native American / 2023:** Fayetteville 40,440; Concord 34,441; Cary 11,865; Saint Pauls 1,487; Fairmont 592; Lumberton 492.
- **Other / All:** Charlotte-Mecklenburg 95,083; Raleigh 51,423; Fayetteville 36,799; Greensboro 30,630; Cary 15,320; Jacksonville 12,554; Greenville 11,495; Apex 7,889; Matthews 5,314.
- **Other / 2023:** Charlotte-Mecklenburg 73,164; Fayetteville 40,440; Raleigh 39,088; Greenville 17,445; Greensboro 14,510; Cary 11,865; Wake Forest 9,673; Huntersville 8,398; Fuquay-Varina 5,591; Matthews 5,347.

<!-- tickets:approaches -->
### Option 1 — Stepped volume bands
One slider handle snaps to discrete choices: `All`, `< 1,000`, `1,000-4,999`, `5,000-9,999`, `10,000-14,999`, `15,000-19,999`, and `20,000+`.

- Closest match to Whitley's stated model and easy to label.
- Lets users isolate similarly sized agencies rather than only hide one end of the distribution.
- Lowest interaction complexity on keyboard, touch, and mobile.
- Fixed bands are uneven because the Black/All data is concentrated below 5,000 stops.
- Some race/year and band combinations will be empty.

### Option 2 — Dual-handle range slider
Two handles set a minimum and maximum stop count, allowing ranges such as 2,000-12,000.

- Supports the most precise filtering and arbitrary middle ranges.
- Handles thresholds that were not anticipated in a fixed band list.
- Harder to use and explain on small screens.
- A linear scale would give most values very little space; a logarithmic or nonlinear scale would need clear labels.

### Option 3 — Single cumulative threshold
One handle selects `at most X stops` or `at least X stops`.

- Simple to operate and useful for hiding large occluding bubbles or isolating major agencies.
- Builds naturally from the existing 15,000-stop split.
- Cannot isolate a middle range without also including smaller or larger agencies.
- The direction of the threshold needs to be obvious.

### Option 4 — Data-adjusted percentile slider
Slider points group the current race/year result set into equal-sized low, middle, and high-volume groups.

- Avoids extremely uneven groups and reduces empty selections.
- The stop boundaries would be meaningful for each current dataset.
- A position changes numerical meaning when year or race changes.
- Makes cross-year and cross-race comparisons less stable and less intuitive.

### Option 5 — Range slider with distribution histogram
Place a small histogram behind or above a dual-handle range slider.

- Communicates the skew in stop volume and helps explain where agencies cluster.
- Makes empty or sparse ranges visible before selection.
- Adds the most UI, responsive-layout, and accessibility complexity.
- Still requires choosing linear, logarithmic, or another scale for the histogram.

### Selected direction
Use the stepped volume bands from Option 1, including `All` as the reset position. It most directly matches the requested points, keeps the interaction predictable, and avoids the added complexity of a range selector. The known tradeoff is that bands will vary greatly in size and can be empty for some race/year filters.

<!-- tickets:plan -->
# Police Bubble Map Volume Slider Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the existing three-button agency-volume filter with a stepped slider that filters police bubbles into the selected total-stop band.

**Architecture:** Keep the filter client-side in `PoliceBubbleMap`, using an ordered band definition shared by the filtering logic and the slider. Preserve the current API payload, table rows, bubble coordinates, disparity filters, tooltip behavior, and full-response bubble-size scale. Replace the current segmented-button styles with a labeled native range input and visible step labels.

**Tech Stack:** React 18, JavaScript, styled-components, React Testing Library, Jest through `react-scripts`, and the existing `react-simple-maps` map.

**Spec:** `.tickets/draft/TR-469-add-stop-volume-slider-to-bubble-map.md` (`research`, `approaches`, and AC sections)

## Global Constraints

- Add no dependencies and make no backend or database-view changes.
- Start implementation on a feature branch named `471-stop-volume-slider`.
- Commit completed, independently verified tasks with concise imperative commit messages.
- Include the `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>` trailer in every commit.
- Filter on `total_stops` (all races), not the selected race's `stops` value.
- Use exactly these slider positions in order: `All agencies`, `Less than 1,000`, `1,000-4,999`, `5,000-9,999`, `10,000-14,999`, `15,000-19,999`, and `20,000+` stops.
- Treat each finite numeric boundary inclusively in the lower band it names: 1,000 enters `1,000-4,999`; 5,000 enters `5,000-9,999`; 20,000 enters `20,000+`.
- Keep the unfiltered API rows in the View Data table and continue calculating the bubble-size scale from the full response.
- Combine stop-volume filtering with the existing disparity-category and sub-threshold filters.
- Preserve the selected band when year or race changes; clear stale hover state after data or band changes.
- Default to `All agencies`, and let users return to that position through the slider.
- Show the existing inline empty state when a band plus the other map filters has no matches.

## Review Focus

- Boundary values such as 999/1,000, 4,999/5,000, 19,999/20,000 must enter exactly one band; cover each boundary in the pure filter test.
- Missing or nonnumeric `total_stops` values must remain visible only in the lowest numeric band; cover null, string, and invalid values in the pure filter test.
- Empty race/year/band combinations must leave the county map visible and show the existing status message; cover this in the component test.
- Changing year or race must preserve the selected slider position while replacing the rows; cover rerender behavior in the component test.
- The native slider must expose the current human-readable band to assistive technology and work by keyboard; assert its role, range, step, and `aria-valuetext` in the component test.

---

### Task 0: Create the feature branch

- [ ] **Step 1: Confirm the base branch is current**

Run: `git switch develop && git pull --ff-only`

Expected: the local `develop` branch updates cleanly or is already current.

- [ ] **Step 2: Create the implementation branch**

Run: `git switch -c 471-stop-volume-slider`

Expected: Git reports that the new `471-stop-volume-slider` branch is active.

### Task 1: Define and test stop-volume bands

**Files:**
- Modify: `frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js`
- Create: `frontend/src/Components/AgencyDisparities/PoliceBubbleMap.test.js`

**Interfaces:**
- Consumes: API rows with a `total_stops` value.
- Produces: exported `AGENCY_VOLUME_BANDS` array with stable `key`, `label`, `shortLabel`, `min`, and `max` fields; exported `filterAgenciesByVolume(rows, bandKey)`.

- [ ] **Step 1: Add a pure filter test for `All agencies` and every band boundary**

Test rows at `0`, `999`, `1000`, `4999`, `5000`, `9999`, `10000`, `14999`, `15000`, `19999`, `20000`, and `95083`. Assert `All agencies` returns all rows and each band key returns only its expected totals.

- [ ] **Step 2: Add a pure filter test for missing and nonnumeric totals**

Assert `null`, `undefined`, `'139'`, and `'not-a-number'` are converted consistently: numeric strings use their number, while invalid and missing values behave as zero and enter `Less than 1,000` only.

- [ ] **Step 3: Run the focused Jest test and verify it fails**

Run: `cd frontend && CI=true npm exec react-scripts test -- --watchAll=false --runTestsByPath src/Components/AgencyDisparities/PoliceBubbleMap.test.js`

Expected: FAIL because `AGENCY_VOLUME_BANDS` and the new band keys do not exist.

- [ ] **Step 4: Replace the three volume constants and split filter with `AGENCY_VOLUME_BANDS`**

Keep `totalStops(row)` local. Implement `filterAgenciesByVolume(rows, bandKey)` by selecting one band definition, returning `rows` for `all`, and otherwise filtering with inclusive `min` and exclusive `max`. Use no `max` for `20,000+`.

- [ ] **Step 5: Run the focused test and verify it passes**

Run: `cd frontend && CI=true npm exec react-scripts test -- --watchAll=false --runTestsByPath src/Components/AgencyDisparities/PoliceBubbleMap.test.js`

Expected: PASS for all band and malformed-value cases.

- [ ] **Step 6: Commit the filter behavior**

Run: `git add frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js frontend/src/Components/AgencyDisparities/PoliceBubbleMap.test.js && git commit -m "Add stop volume band filtering" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"`

Expected: a focused commit containing the band definitions, filter logic, and boundary tests.

### Task 2: Replace buttons with an accessible stepped slider

**Files:**
- Modify: `frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js`
- Modify: `frontend/src/Components/AgencyDisparities/AgencyDisparities.styled.js`
- Test: `frontend/src/Components/AgencyDisparities/PoliceBubbleMap.test.js`

**Interfaces:**
- Consumes: `AGENCY_VOLUME_BANDS` and `filterAgenciesByVolume` from Task 1.
- Produces: one range input with position `0` through `6`, readable band copy, and filtered map markers.

- [ ] **Step 1: Add a component test for the slider contract and filtering**

Mock `useCountiesGeojson`, `useDisparityData`, `DisparityTable`, `NcMap`, and `react-simple-maps` so the test can count rendered markers. Provide rows at 500, 1,000, 5,000, 10,000, 15,000, and 20,000 stops. Assert the initial slider is `aria-valuenow=0`, has `aria-valuetext="All agencies"`, and renders all six markers. Change it to each position and assert the matching marker count and `aria-valuetext` update.

- [ ] **Step 2: Add a component test for combined filters, reset, and empty results**

Use rows where one band has no agency after another filter is applied. Toggle a disparity category or sub-threshold control, select an empty band, and assert the status text appears while the county-map wrapper remains rendered. Move the slider back to `0` and assert the eligible rows return.

- [ ] **Step 3: Add a component test for year/race rerenders**

Select the `20,000+` step, rerender `PoliceBubbleMap` with new `year` and `race` props and a replacement row set, and assert the slider remains at step 6 while the rendered markers come from the new data.

- [ ] **Step 4: Run the component tests and verify they fail**

Run: `cd frontend && CI=true npm exec react-scripts test -- --watchAll=false --runTestsByPath src/Components/AgencyDisparities/PoliceBubbleMap.test.js`

Expected: FAIL because the existing UI has buttons and no slider role.

- [ ] **Step 5: Store the selected band index and render the slider**

Replace `volumeFilter` state with `volumeBandIndex`, default `0`. Resolve the selected band through `AGENCY_VOLUME_BANDS[volumeBandIndex]`. Pass its `key` to `filterAgenciesByVolume`, and call `clearHover()` when the slider changes. Render one native range input with `min={0}`, `max={6}`, `step={1}`, an accessible label, and the selected band's `label` as `aria-valuetext`.

- [ ] **Step 6: Render the selected value and all step labels**

Show the current band as text above or beside the slider. Render a seven-item visual scale using each band's `shortLabel`, and visually mark the active position. Use “All agencies” as the only reset state; do not add a second reset control unless the tested interaction shows that the first step is unclear.

- [ ] **Step 7: Replace segmented-button styles with responsive slider styles**

Remove the three-button-specific styles. Add a centered, width-constrained volume-filter container, accessible focus treatment, range track/thumb styles that use the existing primary color, and a seven-position label row that wraps or compresses cleanly on `phoneOnly` without horizontal page overflow.

- [ ] **Step 8: Run the focused tests and verify they pass**

Run: `cd frontend && CI=true npm exec react-scripts test -- --watchAll=false --runTestsByPath src/Components/AgencyDisparities/PoliceBubbleMap.test.js`

Expected: PASS, including boundary, accessibility, empty-state, reset, and rerender cases.

- [ ] **Step 9: Commit the slider UI**

Run: `git add frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js frontend/src/Components/AgencyDisparities/PoliceBubbleMap.test.js frontend/src/Components/AgencyDisparities/AgencyDisparities.styled.js && git commit -m "Add stop volume slider" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"`

Expected: a focused commit containing the accessible slider, responsive styles, and component tests.

### Task 3: Verify the integrated police map

**Files:**
- Verify: `frontend/src/Components/AgencyDisparities/PoliceBubbleMap.js`
- Verify: `frontend/src/Components/AgencyDisparities/AgencyDisparities.styled.js`
- Verify: `frontend/src/Components/AgencyDisparities/PoliceBubbleMap.test.js`

- [ ] **Step 1: Run the focused tests without watch mode**

Run: `cd frontend && CI=true npm exec react-scripts test -- --watchAll=false --runTestsByPath src/Components/AgencyDisparities/PoliceBubbleMap.test.js`

Expected: PASS.

- [ ] **Step 2: Run frontend lint on the changed files**

Run: `cd frontend && npx eslint src/Components/AgencyDisparities/PoliceBubbleMap.js src/Components/AgencyDisparities/PoliceBubbleMap.test.js src/Components/AgencyDisparities/AgencyDisparities.styled.js`

Expected: exit code 0 with no errors.

- [ ] **Step 3: Build the frontend**

Run: `cd frontend && npm run build`

Expected: production build completes successfully.

- [ ] **Step 4: Open the live app in the integrated browser**

With the Django runserver and React development server running, open `http://localhost:3000/agency-disparities` in the integrated browser. Wait for the police API request and county GeoJSON request to complete before testing.

- [ ] **Step 5: Verify the slider contract with Playwright**

Use `runPlaywrightCode` against the integrated browser page. Assert the slider has role `slider`, `min=0`, `max=6`, `step=1`, and `aria-valuetext="All agencies"`. Focus the slider, press `ArrowRight` six times, and assert the value reaches `6` and the value text becomes `20,000+ stops`.

- [ ] **Step 6: Verify visible marker counts and labels with Playwright**

For `All years / Black`, use the police API response and the same band boundaries to calculate the expected marker count for each slider position. Move the range input to every position and assert the rendered police marker count and visible selected-band label match the expected values. At `20,000+`, hover or inspect the matching markers to confirm Charlotte-Mecklenburg and Raleigh are present.

- [ ] **Step 7: Verify sparse and combined-filter states with Playwright**

Switch to `All years / Native American`, select `< 1,000 stops`, and assert the map remains visible and the status says no agencies match if the combined result is empty. Toggle an existing disparity category off and assert the slider's current position remains unchanged while the marker count decreases or the empty state appears.

- [ ] **Step 8: Verify year and race changes preserve the selected band**

Select `20,000+ stops`, change the year to 2023, then switch races between Black and Asian. Assert the slider remains on position 6, its value text does not change, and the rendered marker count updates from the replacement API response.

- [ ] **Step 9: Verify reset and keyboard interaction with Playwright**

Set the slider to `20,000+ stops`, return it to position 0 by keyboard, and assert `aria-valuetext="All agencies"` and the full eligible marker count return. Check that focus remains on the slider and no browser page scroll occurs during arrow-key operation.

- [ ] **Step 10: Verify responsive layout in the integrated browser**

Set the browser viewport to a phone-sized width. Assert the slider, selected-band text, and all seven step labels remain inside the viewport with no horizontal document overflow. Use a desktop viewport again and verify the layout remains centered above the bubble-size legend.

- [ ] **Step 11: Check runtime errors and capture evidence**

Use the integrated browser page and Playwright to collect console errors and failed network requests during all interactions. Assert no new console errors or request failures occur, then capture desktop and phone screenshots of the slider and map for review.
