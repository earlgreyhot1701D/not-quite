# 08 · v2: live Nebius badge

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Full.
**Checklist line:** Nebius badge from real calls (model, ms, tokens/sec), never hardcoded.
**Needs:** Block 07 PASS.

## Why
Nebius judges look for a live badge (model id | latency ms | tok/s) from real responses. A hardcoded or faked badge is a disqualifier.

## Stage 1 pre-check: read
- `lib/api.js` (where `telemetry` arrives), the `check` screen in `index.html`
- Optional: the shipmas-starter `nebius-open` badge for its look (github.com/nerdconf/shipmas-starter). Do not add it as a dependency.

## Files
- `ui/nebius-badge.js`: Job: render the live Nebius runtime badge from one real response. `nebiusBadge(telemetry)` returns an element or `null`. Returns `null` unless `telemetry.model` is a non-empty string and `latencyMs`/`tokensPerSec` are finite numbers. Text: `Read by Nebius · <model> · <latencyMs> ms · <tokensPerSec> tok/s`. Built with `document.createElement` + `textContent`. Small, black on off-white tag style, `aria-label` with the same text.
- `index.html` hook: on the `check` screen, if `draft.telemetry` exists, append `nebiusBadge(draft.telemetry)`. One line.

## NEVER
- A model name, number, or placeholder string in `ui/nebius-badge.js` or anywhere in the UI.
- Showing the badge after manual entry or an error.

## Mock-to-build map (live v1 is the look)
- Check screen: keep as is
- Badge: new, small tag in existing black and off-white, below the fields

## QA checkpoint
- Real snap -> badge shows, numbers change between two snaps
- Manual entry -> no badge
- `grep -nE "[0-9]{2,} ?ms|Nemotron|Kimi|DeepSeek|Qwen|Llama" ui/nebius-badge.js` finds nothing
- Screenshot of the badge saved to `docs/proof/` for the submission
- Side-by-side screenshot of the changed screen next to the live v1 screen
