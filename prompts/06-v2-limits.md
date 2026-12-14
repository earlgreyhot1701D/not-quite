# 06 · v2: input limits, origin check, rate limit

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Full.
**Checklist line:** Input limits + rate limit.
**Needs:** Block 05 PASS. Counter store decision (checklist proposed line P1) approved by Shara.

## Stage 1 pre-check: read
- `docs/ARCHITECTURE.md` section 7 (cost layers 2 and 3)
- `api/read-receipt.js`, `api/_validate.js`
- Live docs for whichever counter store Shara approved. Do the tool longevity check (last release date, not deprecated) and report it in Stage 2.

## Files
- `api/_counter.js`: Job: read and increment counters in the shared store (Upstash Redis REST API via built-in `fetch`, zero new dependency). `incr(key, ttlSeconds)` returns `{ ok, count }`. If the store is unreachable or unset, fail CLOSED for AI calls (429 resting), never 500.
- `api/_rate-limit.js`: Job: decide if this request may call a model. Visitor key = SHA-256 of (IP from `x-forwarded-for` first value or shared `"unknown"` + daily salt from env `RATE_SALT` + UTC date), TTL 1 hour, limit 10. Check visitor limit first; only increment global daily counter (UTC day, limit 150 or Preview-only `RATE_GLOBAL_DAILY_LIMIT`) if visitor is allowed. Returns `{ allowed, resting }`. Raw IP is never stored or logged.
- `api/_origin.js`: Job: allow only `process.env.ALLOWED_ORIGIN` and this project's own Vercel preview URLs (`https://not-quite-*-earlgreyhot1701ds-projects.vercel.app`). Returns 403 otherwise.
- Edit `api/read-receipt.js`: order is method -> origin -> size -> validate -> rate limit -> model. Replace the Block 05 STUB. 429 body: `{ error: "Not Quite is resting. You can still add this one by hand.", resting: true }`.
- Add `RATE_SALT=` and Upstash store env names (`UPSTASH_REDIS_REST_URL=`, `UPSTASH_REDIS_REST_TOKEN=`) to `.env.example`.

## QA checkpoint
- Oversize image or 4,001-char text -> 400, and no counter increment, no model call
- Wrong Origin -> 403
- 11th call in an hour from one visitor -> 429 `resting: true`
- Global cap (lower it to 3 on a preview to test) -> 429 `resting: true`
- Store down (bad URL on a preview) -> 429 resting, not 500
- No raw IP anywhere in the store or logs
- P14 (post-merge): Production has `NEBIUS_*` env vars added; Production `/api/read-receipt` returns 200 on a valid call and 429 resting past the limit
