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
