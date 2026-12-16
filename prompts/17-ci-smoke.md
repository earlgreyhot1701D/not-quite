# Prompt 17: CI smoke test + axe-core WCAG 2.2 AA

Branch: `ci-smoke` from `main` (`7d21217`). Rigor: Working.

## Scope
1. Live tool version check (pinned exact versions):
   - `@playwright/test`: `1.66.0` (`devDependencies`)
   - `axe-core`: `4.14.1` (`devDependencies`)
   - `actions/checkout`: `v7.0.1`
   - `actions/setup-node`: `v7.2.0` (Node `24` LTS, `cache: 'npm'`)
2. `scripts/smoke-ui.mjs`:
   - Built-in Node static server for the repo root, mocks `/api/read-receipt` and `/api/find-policy`, blocks all other outside requests, runs at 390px:
     - First visit shows "Add your own receipt" as the primary button.
     - Paste "Zappos, Nike shoes, 12/10/2026, $44.96" -> Check -> mocked 60-day policy fills -> deadline = purchase + 60 -> Save.
     - Home shows the card with "Add to calendar", clicking downloads a `.ics` containing `BEGIN:VCALENDAR`.
     - Empty paste shows "Paste your receipt text first."
     - Future purchase date is refused.
     - Store name with HTML renders as text, not markup.
     - "⌂ Home" goes home from add, paste, and check; exactly one `h1` after load.
     - `localStorage` never holds `telemetry`, `quote`, or `sourceUrl`.
     - Zero console or page errors.
     - `axe-core` runs on `home`, `add`, `paste`, `check`, and `saved` with `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa` tags and fails on any violation.
   - Prints `PASS` or `FAIL` with reason per check and exits `1` on any `FAIL`.
3. Two approved `index.html` accessibility/copy fixes:
   - (a) Change the title button's `aria-label` from `"Home"` to `"Not Quite. Home"` (WCAG 2.5.3 Label in Name; confirm axe-core fails before and passes after).
   - (b) Change the static fallback link text from the bare URL to `"Open Not Quite to track a return deadline"`.
4. Prove breakage detection: temporarily break 2 things (remove `data-calendar` from `card()`; blank empty-paste error), show `smoke-ui.mjs` FAIL for each, then restore.
5. `package.json` + `package-lock.json`: `"test"` script runs all 4 check scripts plus `scripts/smoke-ui.mjs`.
6. `.github/workflows/test.yml`: `pull_request` and `push` to `main`, `permissions: contents: read`, no secrets, no deploy steps.
7. `README.md`: add `Tests` section covering `npm test` and CI on every PR.
8. `docs/CHECKLIST.md`: add `"UI smoke test committed + GitHub Action runs all tests on every PR"`.
