# Ledger

Findings, spikes, and measured results. One line per run.

- 2026-12-13 · Spike Nebius receipt · nvidia/Nemotron-3.5-Super-VL (enable_thinking=false) · PASS · JSON 5/5, store+date 4/5 · median 1747 ms · 44.7 tok/s · ~$0.00053 per receipt (without enable_thinking=false, thinking tokens exhausted max_tokens=200 on 5/5; contract validator caught 2015-12-26 misread on Ikea.jpg)
- 2026-12-13 · Spike Nebius receipt · deepseek-ai/DeepSeek-V4.1-Flash-1017 (enable_thinking=false) · FAIL · JSON 4/5, store+date 3/5 · median 1692 ms · 47.3 tok/s · ~$0.00040 per receipt (Amazon.png truncated at max_tokens=200 listing 5 items; Ikea.jpg left purchaseDate null)
- 2026-12-13 · Spike policy lookup · gpt-6-luna (web_search, max_tool_calls=2) · FAIL (quote 3/10 < 5/10) · source 10/10, quote 3/10, holiday 5/5 · ~$0.0135 per lookup (url_citation=0/10 under json_schema, all URLs from web_search_call.action.sources; 7/10 quote misses were retailer 403/429/timeout/JS-shell/wrong subpage; caught lookalike domain parachutehomeus.com; UI must treat "couldn't verify" as common path)
- 2026-12-13 · Citation retest · gpt-6-luna (web_search, NO text.format/json_schema) · PASS · url_citation exact own domain 3/3 (Target, Zappos, Clarks), quote 2/3 (Clarks 403), Option A (1-line summary + JSON block in plain text) kept url_citation 3/3 + valid JSON 3/3 in 1 call · ~$0.015 per lookup
