# Prompts

Every build prompt for Not Quite lives here and is committed with the code it produced. Plan: `docs/BUILD-PLAN.md`. Checklist: `docs/CHECKLIST.md`.

## How every prompt runs (staged)

1. **One reply: pre-check + proposal.** The agent reads the files named in the prompt plus this README (read-only while it reads), then answers in ONE reply with:
   - **Pre-check:** does the code match what the prompt assumes? Anything that differs, in one line each.
   - **Risks:** what could break, with a **risk level (low / medium / high)** for each proposed change.
   - **Suggestions:** numbered, so Shara can mark each one incorporate or ignore. "This block is not needed" is a valid suggestion.
   - **Proposal:** every file it will create or edit, and the change for each.
   Then it **STOPS**. No separate stop for the pre-check.
2. **Shara replies** `APPROVED`, or marks suggestions (for example "incorporate 1, 3; ignore 2").
3. **Implement** only what was approved. The agent creates and edits the files itself.
4. **Report** against the block's QA checkpoint, PASS or FAIL per line.
5. **Recap:** end with a short recap (what changed, files touched, anything left as a STUB) that Shara can paste back to Claude.

## Branches (every block, no stragglers)
- Start: `git checkout main && git pull`, then a new branch named for the block (for example `block-02-contract`).
- One branch per block. Never build on top of an unmerged branch.
- After Shara (or Claude, on her say-so) merges the PR: `git checkout main && git pull`, delete the block's branch locally and on GitHub (`git branch -d <name> && git push origin --delete <name>`), then `git fetch --prune`.
- Every recap ends with the output of `git branch -a`. Only `main`, plus any branch with an open PR, should be listed.

## Merry Shipmas logging (Builder MCP)
- Log only versions a user can see: v1.1 (About link, Home gap fix, see-example, paste by code), v2 (Nebius reading), v3 (policy lookup).
- The agent logs through the Builder MCP itself. Shara never logs by hand. Before calling `ms_ship_version`, show Shara the exact title and note and wait for her yes, then call it and paste the tool's response in the recap. Link the feedback notes the version fixes.
- Blocks nobody can see (contract, spikes, limits) end their recap with "No Merry Shipmas log."

Chores (npm install, git commit and push, env setup) are light: no approval gate, just do them and include them in the recap. Strict gates are for spec and build work.

## Rigor tier (set per block, from the build plan)
- **Spike:** does it work, yes or no. No tests, no polish, scratch folder, delete after.
- **Working:** works and is safe. Only tests that guard a promise or a caught failure.
- **Full:** survives real users. Security floor, error states, the tests the block lists.
Rate limiting on outbound calls and try/catch on every fetch apply at every tier.

## UI blocks: like-for-like with the live v1
The live app at https://not-quite.vercel.app is the locked look. Before a UI block, Claude writes a short mock-to-build map in the prompt (each element: keep / swap in real data / not built yet / drop). The agent builds like-for-like. Improvement ideas go in the numbered suggestions and get built only if Shara marks them. Every UI PASS includes a side-by-side screenshot of the changed screen next to the live v1 screen.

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
| 01 | about-button | About button -> clewlabs.org | done |
| 02 | contract-fixtures | Contract + 2 fixtures | done |
| 03 | see-example-first | Ship 1 fix: "See an example first" | done |
| 04 | spike-nebius-receipt | Spike 15 min: 5 receipts | done |
| 05 | v2-read-receipt-server | Server function, key server-side only | done |
| 06 | v2-limits | Input limits + rate limit | done |
| 07 | v2-snap-ui | Snap/upload, fields fill, user confirms | done |
| 08 | v2-nebius-badge | Nebius badge from real calls | done |
| 09 | spike-policy-lookup | Spike 15 min: 10 stores | done |
| 10 | v3-find-policy | Find-policy server function | done |
| 11 | v3-source-label-quote-check | Source label by code, quote check | done |
| 12 | v3-holiday-dates | Holiday end dates | done |
| 13 | v2-paste-code-first | Code first on pasted text (Nebius fallback only) | done |
| 14 | v1-1-paste-by-code | Fix paste parsing by code (P8) | done |
| 15 | v1-1-calendar-time | Calendar alert at 9:00 AM (P12, proposed) | done |
| 16 | stretch-polish | Stretch polish (card calendar, robots.txt, home cue, working state, SEO) | done |
| 17 | ci-smoke | UI smoke test + axe-core + GitHub Action CI | done |
| 18 | readme-refresh | Refresh README.md to match live v7 codebase | done |
| 19 | coffee-link | Small Buy me a coffee link on Home + README | done |
| 20 | v8-home-export | v8: Home Screen app, clean store names, Export CSV | done |

Update the status here (planned, in progress, done) in the same commit as the code.
