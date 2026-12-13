# Ledger

Findings, spikes, and measured results. One line per run.

- 2026-12-13 · Spike Nebius receipt · nvidia/Nemotron-3.5-Super-VL (enable_thinking=false) · PASS · JSON 5/5, store+date 4/5 · median 1747 ms · 44.7 tok/s · ~$0.00053 per receipt (without enable_thinking=false, thinking tokens exhausted max_tokens=200 on 5/5; contract validator caught 2015-12-26 misread on Ikea.jpg)
- 2026-12-13 · Spike Nebius receipt · deepseek-ai/DeepSeek-V4.1-Flash-1017 (enable_thinking=false) · FAIL · JSON 4/5, store+date 3/5 · median 1692 ms · 47.3 tok/s · ~$0.00040 per receipt (Amazon.png truncated at max_tokens=200 listing 5 items; Ikea.jpg left purchaseDate null)
