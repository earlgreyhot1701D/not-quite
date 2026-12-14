# 09 · Spike: policy lookup on 10 stores (15 minutes, pass/fail)

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Spike.
**Checklist line:** Spike 15 min: 10 stores.

## Rules for a spike
Scratch folder OUTSIDE the repo (`%TEMP%/nq-spike-policy/`), key read from repo-root `.env` (`OPENAI_API_KEY`, `OPENAI_MODEL_ID`), never printed. 15 minute timebox. One ledger line, then delete.

## Stage 1 pre-check
- Read the OpenAI web search guide live: https://developers.openai.com/api/docs/guides/tools-web-search
- Use the Responses API with `tools: [{ type: "web_search" }]` (not `web_search_preview`).
- Test `gpt-6-luna` (decided in `docs/DECISIONS.md` DEC-002). Confirm on the live models page that it supports `web_search` and is not marked deprecated or legacy. Fallback `gpt-6.3-astra` only if luna gets fewer than 7/10. Do not use `o4-mini` or any `*-search-preview` model (shut down / deprecated per the guide, Dec 2026).
- Cap tool calls at 2 per lookup via `max_tool_calls: 2` in the Responses API.

## Script
- 10 stores: Target, Walmart, Best Buy, Nordstrom, Costco, Zappos, Clarks, Allbirds, Bombas, Parachute.
- Input to search is ONLY the store name.
- Ask for a fixed JSON: `kind` (days | endDate | notFound), `days`, `endDate`, `windowStart`, `windowEnd`, `quote` (short exact sentence from the page).
- Read citation URLs from `url_citation` annotations first; if empty under `json_schema`, fall back to `web_search_call.action.sources` (API data, never model text).
- For each: fetch the cited page once (3 s timeout, honest user agent), check the quote appears (ignore case, spacing, punctuation). Never send fetched page text to the model.
- Record cost per lookup from the usage numbers and the live price page.

## PASS if (architecture section 10)
- 7/10 land on a store or third-party source
- Holiday end dates come back when the store has one (Dec is the right month to test)
- Quote found on the cited page for at least 5/10 (if not, "couldn't verify" becomes the common path and the UI copy plans for it)
- Real cost per lookup recorded

Ledger line in `docs/LEDGER.md`:
`YYYY-MM-DD · Spike policy lookup · <model id> · PASS/FAIL · source x/10, quote x/10, holiday x/y · ~<cost> per lookup`
