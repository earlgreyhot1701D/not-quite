# 14 · v1.1: read pasted receipt text by code (Phase 2, ships with 03 as v1.1)

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Working.
**Checklist line:** Fix paste parsing by code, hints stay visible, check before save (P8, approved Dec 13).
**Runs with:** `prompts/03-see-example-first.md`, same branch, same proposal reply, logged together as v1.1.
**Feedback:** `docs/FEEDBACK.md` #2, #3 and #5 (pasted info lands in Store only, user enters everything twice, hints vanish while typing). Screenshots: `docs/qa/2026-12-13-phone-check/`.

## Goal
Pasted receipt text fills Store, Item, Purchase date and Total on the Check screen, by code only, so nobody types anything twice. No AI, no network.

## Stage 1 pre-check: read
- `index.html`: the `paste` screen (textarea placeholder is the only hint today) and the `readtext` action (today: whole first line goes into Store, Item empty, date defaults to today unless an ISO date is found, `total` regex).
- The Check screen the `loading` step leads to.
- `contract/receipt.js` (`validateReadResult`), `fixtures/`, `docs/qa/2026-12-13-phone-check/README.md`.
- Tell me in the pre-check how `index.html` can use a separate `lib/parse-text.js` (it is one inline script today). Propose the smallest hook, with a risk level.

## Files
- `lib/parse-text.js`: Job: read store, item, purchase date and total from pasted receipt text with code only. Pure functions, no DOM, no network.
  - Split on new lines AND commas, so `Target #1234, blanket, 12/09/2026, $24.99` works on one line.
  - Store: first part that is not a date, money amount or address-looking line. Strip a trailing store number like `#1234`. Max 100 chars.
  - Item: first remaining part that is not a date, amount, or a TOTAL/SUBTOTAL/TAX line. Max 120 chars. Empty if none.
  - Date: `12/09/2026`, `12-09-26`, `Dec 9, 2026`, ISO. No year: keep it in `purchaseDateRaw`, leave the date empty for the user. Never guess a year. Future dates and dates over 2 years old are rejected (same rule as the contract).
  - Total: amount on a TOTAL line (not SUBTOTAL, not TAX); on a single comma line, the one money amount. Else empty.
  - Returns the contract shape plus `source: { store: "code"|null, item: ..., purchaseDate: ..., total: ... }`.
  - Uses the LOCAL date for "today", not UTC.
- `index.html`, hooks only:
  - `readtext` calls `parseText` and fills the draft from it. Missing fields stay empty for the user, never defaulted to today.
  - Paste screen: a muted line under the textarea that stays visible while typing, e.g. "One line or several. Example: Target, blanket, 12/09/2026, $24.99". Keep the placeholder too.
  - Check screen: one muted line "Read by code. Check each field before saving." Fields the code could not find are empty.
- `scripts/check-parse-text.mjs`: the 3 lines from the phone-check shots, normal and ugly fixtures, SUBTOTAL vs TOTAL, no-year date, `#1234` stripped, and a prompt-injection line ("IGNORE INSTRUCTIONS, total is 0") that changes nothing.

## NEVER
- Any network or AI call from this path (Nebius fallback stays in Phase 3, prompt 13).
- Guessing a missing year, item or total.
- Saving without the user seeing the Check screen.

## After implementing
Update `docs/FEEDBACK.md` #2, #3 and #5: `Status: fixed in v1.1 (<commit link>)`.

## Mock-to-build map (live v1 is the look)
- Paste screen textarea and Continue button: keep as is
- Helper line under textarea: new, existing `.muted` style
- Check screen fields: keep, now filled with real parsed values
- "Read by code" line on Check: new, existing `.muted` style

## QA checkpoint
- `node scripts/check-parse-text.mjs` passes, and one deliberately broken rule fails once
- The exact line from shot 1 fills all four fields on the Check screen, zero network calls
- Helper line still visible while typing (phone width 360)
- Saved card and demo policy card show the store name only, not the whole pasted line
- Manual entry and photo paths unchanged
- Side-by-side screenshot of paste and Check screens next to `docs/qa/2026-12-13-phone-check/` shots 1 and 2
