# Prompt 18: README refresh

Branch: `readme-refresh` from `main` (`70c83f7`, after PR #23 merged). Rigor: Working. Docs only, no app code.

## Scope
Rewrite `README.md` so every claim matches the live codebase (`index.html`, `lib/`, `api/`, `scripts/`, `docs/DECISIONS.md`, `docs/LEDGER.md`, `.env.example`, `git log`). Plain words, short sections, no em dashes, no hype.

Sections in order:
1. What it is (live URL, "No login. Your list stays on your phone.", Merry Shipmas 2026 Open build + Nebius Power-Up).
2. How it works (5-step flow with exact models `nvidia/Nemotron-3.5-Super-VL` and `gpt-6-luna`, code-first paste, cited source + quote check, holiday windows + `DEC-003`).
3. What's real and what isn't (live Nebius badge, "Couldn't verify" is common, user always confirms).
4. Privacy (receipt/text sent once to Nebius, not stored/logged; policy lookup sends only store name and purchase date to OpenAI; localStorage on one device; `/u.js` counter).
5. Security (server-side keys, client/server validation, Upstash Redis rate limits 10/hr and 150/day, SSRF guard on quote check, `textContent` only, `robots.txt`).
6. Tests (`npm test` 64 checks, CI on every PR, deliberate breakage proof, "passes automated WCAG 2.2 AA checks (axe-core)").
7. Version history (Merry Shipmas v1 to v7, one line each, PR numbers confirmed in `git log`).
8. Run it yourself (`clone`, `npm ci`, `npx playwright install chromium`, `npm test`, 9 env var names from `.env.example` + Vercel Upstash `KV_REST_API_URL`/`KV_REST_API_TOKEN` note).
9. Known limitations (keep current 5 bullets).
10. Docs links (`docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/FEEDBACK.md`, `docs/LAUNCH.md`, `prompts/README.md`).
11. Footer (`About` -> `https://clewlabs.org`, "AI assisted. Human approved. Built by @earlgreyhot1701D.").

## QA
- Every relative doc link resolves; zero em dashes; no `LICENSE` file added.
- `npm test` passes locally; GitHub Actions runs green on the PR.
- No Merry Shipmas log (docs only).
