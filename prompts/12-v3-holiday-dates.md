# 12 · v3: holiday end dates

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Full.
**Checklist line:** Holiday end dates.
**Needs:** Block 11 PASS.

## Stage 1 pre-check: read
- `docs/ARCHITECTURE.md` section 4 deadline counting rule and section 5 End date guard
- `index.html` `addDays`, `days`, and where `deadline` is computed today
- `api/find-policy.js`

## Files
- `lib/deadline.js`: Job: compute the deadline from a purchase date and a policy. Days: purchase + days. End date: used only if purchase is inside `windowStart` to `windowEnd`. Both apply: the later date. All-day local dates, no times or time zones. Pure functions, no DOM.
- Server: `endDate` must parse, be after the purchase date, be within 400 days, and its month name must appear in the checked quote, else dropped.
- `index.html` hook: use `lib/deadline.js` for AI-filled policies only. Leave manual entry math as it is.
- `scripts/check-deadline.mjs`: day 0, window start, window end, day after window end, Dec to Jan rollover, leap day.

## QA checkpoint
- All boundary cases pass, and one deliberately broken case fails
- A Dec purchase at a store with a holiday window shows the January date
- Manual entry unchanged
