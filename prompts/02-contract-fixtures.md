# 02 · Contract + 2 fixtures

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Working.
**Checklist line:** Contract (contract/receipt.js) + 2 fixtures (needed before v2).

## Goal
Write the saved-receipt contract and its validator before any AI code exists, plus two fixtures that every later block tests against.

## Stage 1 pre-check: read
- `docs/ARCHITECTURE.md` section 4 (data contract) and section 5 (read-receipt guards)
- `index.html` (how records are saved today: fields `id, store, item, purchase, total, deadline, mode, reminder, status`)

Tell me in Stage 2 where the v1 record shape differs from the architecture contract (for example `purchase` vs `purchaseDate`), and propose the smallest bridge. Do not change v1 storage in this block.

## Scope
- `contract/receipt.js`: exports `RECEIPT_FIELDS` (the 5 AI fields: store, item, purchaseDate, purchaseDateRaw, total) and `validateReadResult(obj, today)` that returns a clean object: unknown keys dropped, wrong types become null, `purchaseDate` must be a real ISO date, not in the future, within 2 years, else null. `store` max 100 chars. `total` a finite number >= 0 or null.
- Plain ES module that runs in the browser and in Node (Vercel function will import it in Block 05).
- `fixtures/receipt-normal.json`: a clean expected read result.
- `fixtures/receipt-ugly.json`: crumpled gift receipt, no year on the date, no price. Expected: `purchaseDate` null, `purchaseDateRaw` "12/09", `total` null.
- `fixtures/README.md`: one line per fixture. Later, every bad model output caught in testing gets added here.
- `scripts/check-contract.mjs`: runs the validator on both fixtures plus 4 bad inputs (future date, 3 years old, total "abc", extra key `cardNumber`) and exits non-zero on any mismatch. Run with `node scripts/check-contract.mjs`.
- NEVER: wire it into `index.html` yet. No test framework dependency.

## QA checkpoint
- Validator matches architecture section 4
- `node scripts/check-contract.mjs` passes, and fails if you break one rule on purpose (prove it once)
- `cardNumber` never survives validation
- `index.html` untouched
