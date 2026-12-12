# 06 · v2: input limits, origin check, rate limit

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Full.
**Checklist line:** Input limits + rate limit.
**Needs:** Block 05 PASS. Counter store decision (checklist proposed line P1) approved by Shara.

## Stage 1 pre-check: read
- `docs/ARCHITECTURE.md` section 7 (cost layers 2 and 3)
- `api/read-receipt.js`, `api/validate.js`
- Live docs for whichever counter store Shara approved. Do the tool longevity check (last release date, not deprecated) and report it in Stage 2.

## Files
- `api/counter.js`: Job: read and increment counters in the shared store. `incr(key, ttlSeconds)` returns the new count. If the store is unreachable, fail CLOSED for AI calls (return a "resting" signal), never crash.
- `api/rate-limit.js`: Job: decide if this request may call a model. Visitor key = SHA-256 of (IP + daily salt from env `RATE_SALT` + date), TTL 1 hour, limit 10. Global key per UTC day, limit 150. Returns `{ allowed, resting }`. Raw IP is never stored or logged.
- `api/origin.js`: Job: allow only `process.env.ALLOWED_ORIGIN` (and Vercel preview URLs for this project only if Shara approves). Returns 403 otherwise.
- Edit `api/read-receipt.js`: order is method -> origin -> size -> validate -> rate limit -> model. Replace the Block 05 STUB. 429 body: `{ error: "Not Quite is resting. You can still add this one by hand.", resting: true }`.
- Add `RATE_SALT=` and any store env names to `.env.example`.

## QA checkpoint
- Oversize image or 4,001-char text -> 400, and no counter increment, no model call
- Wrong Origin -> 403
- 11th call in an hour from one visitor -> 429 `resting: true`
- Global cap (lower it to 3 on a preview to test) -> 429 `resting: true`
- Store down (bad URL on a preview) -> 429 resting, not 500
- No raw IP anywhere in the store or logs
