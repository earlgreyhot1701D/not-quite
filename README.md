# Not Quite.

Got a gift that's not quite right? Not Quite tracks your return deadlines so you don't miss the window.

Built for **Merry Shipmas 2026** (NERDCONF), Open build + Nebius.

## v1 (Dec 11, 2026)
- Add a receipt by pasting its text or typing the details
- Deadline math, urgency colors (days left), Returned / Keeping it / Done
- Calendar export (.ics) with a reminder before the deadline
- Saved on your phone only (browser storage). No login, no account

## Honest limits
- Photo reading and store policy lookup are **simulated** in v1 and labeled as such in the app
- v2: real receipt reading on Nebius Token Factory (open model, vision)
- v3: live policy lookup with a cited source

## Known limitations
- Photo reading is not yet tested on every phone
- No backup or export yet
- The list stays on one device (browser storage only)
- Store names keep the receipt's capitalization (for example, "ZAPPOS")
- Calendar reminders fire at 9:00 AM local time

## Tests
Run `npm test` to execute all unit checks (receipt contract, text parser and merge, policy source/SSRF/quote guards, and deadline math) plus the headless Playwright UI smoke test (`scripts/smoke-ui.mjs`) with mocked APIs and `axe-core` WCAG 2.2 AA accessibility checks on every screen. GitHub Actions (`.github/workflows/test.yml`) runs `npm test` automatically on every pull request and push to `main`.

AI assisted. Human approved. Built by [@earlgreyhot1701D](https://github.com/earlgreyhot1701D).
