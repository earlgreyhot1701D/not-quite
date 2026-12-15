# Decisions log

One entry per decision: what we chose, why, what we didn't pick, and when to revisit. Build-plan decisions D1 to D6 live in `docs/BUILD-PLAN.md`; this file holds the ones made after the plan.

## DEC-001 · Nebius model for receipt reading (Dec 12, 2026)

**Chosen:** `nvidia/Nemotron-3.5-Super-VL` as the main model. `deepseek-ai/DeepSeek-V4.1-Flash-1017` is the comparison in the Block 0-N spike. The spike can swap them if DeepSeek reads the 5 test receipts better.

**Why Nemotron:**
- Built for visual understanding (text, images and video in, text out), which fits reading a receipt photo.
- Supports structured JSON output. Confirmed in the Token Factory Playground: Response format offers "JSON object/schema".
- Has a public endpoint, so no dedicated deployment is needed.
- Cheap: $0.30 per 1M input tokens, $0.90 per 1M output (Token Factory catalog, Dec 12). That works out to roughly $0.0006 per receipt, an estimate until the spike measures it.
- 282 tok/s on the public endpoint is fast enough for a live badge.

**Why DeepSeek as the comparison:** also vision plus JSON, same input price ($0.30), about 2.6x faster (738 tok/s), slightly pricier output ($1.20). If it reads receipts as well, the speed shows better on the Nebius badge.

**Not picked:**
- GLM-5.3-Flash ($0.15 / $0.50): cheaper, but a general model. Kept as the backup if both shortlisted models fail the spike.
- gemma-3-27b-it ($0.10 / $0.30): cheapest, but 20 tok/s is too slow for a live badge.
- Qwen2.5-VL-72B-Instruct, Nemotron-Nano-V2-12b, Kimi-K2.6: no public endpoint.
- Doc-example IDs (Qwen2-VL-72B-Instruct and others): never copied, per the checklist rule.

**Settings:**
- `NEBIUS_MODEL_ID` = `nvidia/Nemotron-3.5-Super-VL` (Vercel env, set at Block 05)
- `NEBIUS_BASE_URL` = `https://api.tokenfactory.nebius.com/v1/`, the global URL. The docs say public endpoints can change region, and the global URL keeps working when they do, at the cost of a little latency.
- Auth: the API key only, as a Bearer token. No service account ID needed.
- Budget: $5 prepaid, no auto-recharge, alerts at 50/80/100%.

**Revisit when:** the spike results come in, a price changes, or Nebius marks either model deprecated. Recheck the model card before each phase.

Confirmed by spike Dec 13 (docs/LEDGER.md): Nemotron PASS, DeepSeek FAIL; requires enable_thinking false.

## DEC-002 · OpenAI model for the v3 policy lookup (Dec 12, 2026)

**Chosen:** `gpt-6-luna` with the Responses API `web_search` tool. The v3 spike (Block 0-P, 10 stores) confirms it. If it gets fewer than 7 of 10 stores right, rerun the spike once on `gpt-6.3-astra` before deciding.

**Why OpenAI and not Gemma:** Shara asked about Gemma (Dec 12). Gemma models can't do Grounding with Google Search, so they can't look up a live policy page and cite it. A model without search would guess policies, which breaks the page-cited rule. Gemini Flash-Lite with grounding would work and has a free tier, but Shara chose to stay with OpenAI.

**Why gpt-6-luna:**
- OpenAI's model list shows web search among its tools, so it works with the `web_search` tool in the Responses API, which returns `url_citation` annotations (URL, title, position). The quote check needs those.
- Cheapest current model: $0.10 per 1M input tokens, $0.50 per 1M output (OpenAI pricing, Dec 12). Web search is $10 per 1,000 calls, plus search content tokens at model rates. That's about 1 to 2 cents per lookup, an estimate until the spike measures it.
- OpenAI describes it as its "most efficient model for focused, high-volume tasks." One store's policy per call fits that.
- No deprecation notice on the models page.

**Not picked:**
- `gpt-6.3-astra`: OpenAI's recommended model for web search, but $8 / $40 per 1M tokens, 80 times the price. Kept as the spike fallback only.
- `gpt-5-search-api`: only for keeping an existing Chat Completions integration. We use Responses.
- `gpt-4o-search-preview`, `gpt-4o-mini-search-preview` (shut down 2026-07-23), `o4-mini` (shut down 2026-10-23), and the legacy `web_search_preview` tool.

**Settings:**
- `OPENAI_MODEL_ID` = `gpt-6-luna` (Vercel env, set at Block V3-1)
- Tool: `web_search` (not `web_search_preview`)
- Key: `OPENAI_API_KEY`, server-side only. Budget: $25 hard limit, $10 alert, prepaid.

**Revisit when:** the spike results come in, a price changes, or OpenAI posts a deprecation date.

Confirmed model Dec 13 (docs/LEDGER.md): keep `gpt-6-luna` (10/10 sourced, 5/5 holiday windows, ~$0.0135-$0.015/lookup). Citation retest PASS (3/3 exact own-domain `url_citation` annotations when `text.format: json_schema` is omitted; use Option A: 1 summary sentence + ```json block in plain text parsed by code so `url_citation` survives in 1 call). Quote check: "couldn't verify" is the common path due to retailer 403/429/timeout/JS blocks.

## DEC-003 · Deadline rule when both windows apply (Dec 14, 2026)

Deadline uses the later of two windows only when the later one is verified on the store's page; otherwise the earlier, with the later shown as possible (Shara, Dec 14).
