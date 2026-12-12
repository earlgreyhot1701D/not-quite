# 10 · v3: find-policy server function

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Full.
**Checklist line:** Find-policy server function (OpenAI web search).
**Needs:** Spike 09 PASS (ledger line has the model ID).

## Stage 1 pre-check: read
- `docs/ARCHITECTURE.md` sections 4 and 5 (find-policy guards)
- `api/read-receipt.js`, `api/validate.js`, `api/rate-limit.js`, `api/origin.js` (reuse them, do not copy them)
- OpenAI web search guide (live)

## Files
- `api/ai-clients.js`: add `openaiPolicySearch({ store, signal })` using `fetch` to the Responses API with `process.env.OPENAI_API_KEY` and `process.env.OPENAI_MODEL_ID`, tool `web_search`, fixed JSON schema output, tool call cap from the spike. Returns `{ data, citations: [{ url, title }] }` with citations taken from `url_citation` annotations only. Do not change the Nebius function.
- `api/validate.js`: add `validatePolicyInput`: `store` string 1 to 80 chars after trim, `purchaseDate` valid ISO date.
- `api/find-policy.js`: Job: find a store's return window with a cited source. Same order as read-receipt: method -> origin -> size -> validate -> rate limit -> model. Only the store name goes to the model. `days` must be an integer 1 to 365, else dropped. Returns the architecture section 4 shape with `sourceLabel` and `quoteChecked` left as `// STUB: Block 11` (`notFound` / `false`) for now.
- `.env.example`: add `OPENAI_API_KEY=`, `OPENAI_MODEL_ID=`.

## QA checkpoint
- Request body with receipt text in it: only `store` is forwarded (log the outbound payload keys once on a preview, then remove the log)
- `days: 0` or `days: 900` from the model is dropped
- Rate limit, origin, and 400/503 paths behave like read-receipt
- Key only in `api/` and `.env.example`
