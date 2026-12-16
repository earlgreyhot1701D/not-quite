# Prompt 16: Stretch polish

Branch: `stretch-polish` from `main` (`fdb6c66`). Rigor: Working.

## Scope

### A. Features
1. "Add to calendar" on every saved card (answers `docs/FEEDBACK.md` note #4). Reuse the existing `calendar(r)` and the same `.ics` as the Saved screen. Show it only on active real cards, not example cards or ones marked Returned or Keeping it. Mark note #4 fixed.
2. Add `robots.txt` at the repo root: allow search engines on the pages, `Disallow: /api/` for every user-agent, and add `Content-Signal: search=yes, ai-input=no, ai-train=no`. Must serve as `text/plain`.

### B. Fixes where people get stuck
3. Visible home control: next to the "Not Quite." title, show a small "⌂ Home" label on every screen except Home. Keep `aria-label="Home"`. Add `docs/FEEDBACK.md` note #7 (Shara, Dec 14: couldn't spot a home button), status fixed.
4. Policy lookup "working" state: while it runs, the hang tag on the policy box swings gently (CSS keyframes, about a 6-degree swing every 1.2 s) and three pulsing dots follow "Looking up the return policy". After 5 seconds, add "Still checking the store's site…". Pure CSS plus one timer, no image files. Turn off all motion under `@media (prefers-reduced-motion: reduce)`, give the box `role="status"`, and clear the timer in `go()` like the others.
5. Home: on the first visit, make "Add your own receipt" the primary button and "See how it works" secondary, and drop the "1." and "2." numbers. When there are no active cards but some are done, the Home card says "All caught up. Add your next receipt." with the Add button, and no "See how it works". Add bottom padding so "Manage data" is never cut off.
6. Paste: Continue on an empty box shows "Paste your receipt text first." in the error line.
7. Check: when `draft.policy` exists, the policy button reads "Look up again". In the "Possibly until `<date>`" line, add `(for purchases <start> to <end>)` when the window dates are present (for `laterUnverified`, only when `laterUnverified === p.endDate`).

### C. Honest copy
8. Paste note becomes "Text is read once to fill the fields and not stored." On Add, under the photo button, add "Your photo is read once and not stored."

### D. Findable by search engines
9. Static fallback in the body of `index.html`, replaced when the app renders (only one `h1` on screen after load): an `h1` "Not Quite.", one plain sentence on what it does, and a link to `https://not-quite.vercel.app/`.
10. Head tags: canonical link, `og:type` (`website`), `og:url` with trailing slash, `twitter:card`/`title`/`description`/`image`, and a JSON-LD `WebApplication` block (`name`, `url`, `description`, `applicationCategory: "UtilitiesApplication"`, `offers` price `0`). No new scripts beyond the JSON-LD.

### E. Docs
11. Add a "Known limitations" section to `README.md`: photo reading not yet tested on every phone, no backup or export yet, the list stays on one device, store names keep the receipt's capitalization (e.g. "ZAPPOS"), reminders fire at 9 AM.

## Rules & QA
- `textContent` only, no `innerHTML`, no `eval`, no new dependencies. `lib/parse-text.js`, `lib/deadline.js`, `api/`, and `save()` stay untouched.
- 0 real AI calls in local QA (mock `fetch`).
- All 4 scripts pass (`check-contract`, `check-parse-text`, `check-policy`, `check-deadline`).
- Playwright QA covers card `.ics` download (real active only), Home label from add/paste/check/saved, 6s mocked lookup working state + reduced motion, empty paste message, all-done Home, Manage data visible at 320px, `/robots.txt` 200 `text/plain`, single `h1` after render, 0 console errors.
- Before/after Home and Check screenshots (fake data only) under `docs/qa/2026-12-15-stretch/`.
