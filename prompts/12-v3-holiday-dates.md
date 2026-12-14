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
- `lib/deadline.js`: Job: compute the deadline from a purchase date and a policy (`deadlineFor(purchase, policy)` -> `{ deadline, basis: 'days' | 'holiday' | null }`). Days: purchase + days. End date: used only if purchase is inside `windowStart` to `windowEnd`. Both apply: the later date. All-day local dates, no times or time zones. Pure functions, no DOM.
- `api/_ai-clients.js`: Option A prompt asks for both regular (`days`, `quote`) and holiday (`endDate`, `windowStart`, `windowEnd`, `holidayQuote`) in one fenced ` ```json ` block (still 1 call, `max_tool_calls: 2`, `url_citation` only).
- `api/_source-label.js`: check `return`/`policy`/`coupon`/`deal`/`guide` keywords against `mainLabel` only so `returns.target.com` counts as `store`.
- `api/find-policy.js`: `endDate` kept only if valid ISO, `purchaseDate` sent, `purchaseDate < endDate <= purchaseDate + 400 days`, `windowStart <= windowEnd`, and `endDate`'s month (name/abbrev/number) appears in `holidayQuote`. Both `quote` and `holidayQuote` capped at 300 chars and verified in parallel (`quoteChecked`, `holidayQuoteChecked`).
- `index.html` hook: use `deadlineFor` in `runPolicyLookup` and on `purchase` change for AI-filled policies only (manual entry untouched; no default 30 days). Policy box shows regular window + `"Holiday return: until <date> (for purchases <start> to <end>)"` (or `"Possibly until <date>, couldn't verify. (for purchases <start> to <end>)"`) with `holidayQuote`.
- `scripts/check-deadline.mjs` + `scripts/check-policy.mjs`: day 0, window start, window end, day after window end, Dec to Jan rollover, leap day, both-apply later date, `endDate` guards, and `returns.target.com` -> `store`. Zero live OpenAI calls.

## QA checkpoint
- All boundary cases pass, and one deliberately broken case fails
- A Dec purchase at a store with a holiday window shows the January date
- Manual entry unchanged
