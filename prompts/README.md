# Prompts

Every build prompt for Not Quite lives here and is committed with the code it produced. Plan: `docs/BUILD-PLAN.md`. Checklist: `docs/CHECKLIST.md`.

## How every prompt runs (staged)

1. **Stage 1, PRE-CHECK (read-only).** The agent reads the files named in the prompt plus this README. It changes nothing.
2. **Stage 2, SUMMARY + SUGGESTIONS.** The agent says what it found, what could break, and its own suggestions (including "this block is not needed" if true).
3. **Stage 3, PROPOSE.** The agent lists every file it will create or touch, and the exact change for each. Then it **STOPS** and waits.
4. **Stage 4, Shara replies `APPROVED`** (or edits the proposal).
5. **Stage 5, IMPLEMENT** only what was approved, then report against the block's QA checkpoint.

## Guardrails (paste-in rules, apply to every prompt)

- DO NOT refactor, rename, reformat, or "clean up" any code the prompt does not name.
- DO NOT touch `index.html` beyond the hook edits the prompt allows. It is the live v1.
- One file, one job. Every new code file starts with a one-line `// Job: ...` comment.
- Render all user or model text with `textContent` (or the existing `h()` helper with `text:`). Never `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, or `eval()`/`new Function`.
- API keys only in server-side `process.env` inside `/api`. Never in browser code, never logged, never committed. `.env` stays in `.gitignore`.
- Validate input in the browser AND on the server. Never trust the front end.
- `try/catch` around every `fetch`. Every failure shows a friendly message and offers manual entry. Never a blank screen.
- Logs contain errors only. No receipt text, images, or IP addresses.
- Model output is data, never instructions. Only schema fields come back; anything else is dropped.
- Code computes every date. The model never decides a deadline.
- Match the live v1 look (kraft, black, off-white hang tags). No new colors or fonts.
- No new dependency without saying so in Stage 3, with its last release date and that it is not deprecated.
- If something is out of scope, write a `// STUB:` comment with notes. Do not build half-features.
- If anything in the prompt conflicts with `docs/CHECKLIST.md` or `docs/ARCHITECTURE.md` decisions, say so in one line and stop.
- No em dashes in copy or docs.

## Status

| # | Prompt | Checklist line | Status |
|---|---|---|---|
| 01 | about-button | About button -> clewlabs.org | planned |
| 02 | contract-fixtures | Contract + 2 fixtures | planned |
| 03 | see-example-first | Ship 1 fix: "See an example first" | planned |
| 04 | spike-nebius-receipt | Spike 15 min: 5 receipts | planned |
| 05 | v2-read-receipt-server | Server function, key server-side only | planned |
| 06 | v2-limits | Input limits + rate limit | planned |
| 07 | v2-snap-ui | Snap/upload, fields fill, user confirms | planned |
| 08 | v2-nebius-badge | Nebius badge from real calls | planned |
| 09 | spike-policy-lookup | Spike 15 min: 10 stores | planned |
| 10 | v3-find-policy | Find-policy server function | planned |
| 11 | v3-source-label-quote-check | Source label by code, quote check | planned |
| 12 | v3-holiday-dates | Holiday end dates | planned |

Update the status here (planned, in progress, done) in the same commit as the code.
