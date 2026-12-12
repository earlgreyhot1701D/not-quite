# Not Quite: Build Plan (Merry Shipmas)

Written Dec 12, 2026 with Claude. Follows `docs/CHECKLIST.md` top to bottom. Nothing gets built that isn't a line on the checklist. If this plan and the checklist disagree, the checklist wins and this file gets fixed.

Deadline: Sat Dec 19, 11:59 PM PT. Ship-by: Fri Dec 18 night.
Entry: Open build (main) + Nebius Power-Up.
Live: https://not-quite.vercel.app (Vercel, auto-deploys from `main`).
Visual reference: the live v1. New screens match it, nothing gets restyled.

---

## How to use this plan

1. Work the blocks in order. Each block has one prompt in `prompts/`.
2. Paste the prompt into the build agent. The agent does a read-only pre-check, writes a summary and its own suggestions, then proposes changes and STOPS.
3. You read the proposal and reply `APPROVED` (or say what to change).
4. The agent implements only what was approved.
5. Run the block's QA checkpoint. PASS: tick the checklist line, commit the prompt with the code, move on. FAIL: fix inside the same block, never start the next one on a FAIL.

Shared rules every prompt points to: `prompts/README.md`.

---

## Decisions this plan makes (say so if you disagree)

| # | Decision | Why |
|---|---|---|
| D1 | Keep `index.html` as is. New code goes in new files (`lib/`, `ui/`, `api/`, `contract/`) loaded by `<script>` tags. `index.html` only gets small hook edits | v1 works and is live. One file, one job, without a risky rewrite mid-week |
| D2 | Server functions are plain Vercel functions in `/api` (no framework). `package.json` gets `"type": "module"` | Vercel docs: with no framework, any file in `/api` deploys as a function, and plain `.js` needs `"type": "module"` |
| D3 | Call Nebius and OpenAI with `fetch`, no SDK | Fewer dependencies to longevity-check. The Nebius URL `api.tokenfactory.nebius.com/v1` sits in plain sight in `api/ai-clients.js`, which judges look for |
| D4 | The Phase 2 fix is logged as **v1.1**, so **v2** stays the Nebius release and **v3** the policy lookup | Matches the checklist's "Log v2" and "Log v3" lines, and gives judges a clean v1 to v3 story (40% of the score is "how far did you move") |
| D5 | Build tool recommendation: **Antigravity** (or Kiro) on this repo, not Lovable | Lovable defaults to React + Vite and Supabase functions. That means rebuilding a working app and moving server code off Vercel. Your call, it's the open Phase 0 line |
| D6 | The Nebius badge is computed on the server from each real response and rendered with `textContent`. No response, no badge | The Nebius brief disqualifies hardcoded or faked badges |

---

## Verified Dec 12, 2026 (live docs, recheck at each spike)

| Fact | Source |
|---|---|
| Nebius base URL: `https://api.tokenfactory.nebius.com/v1`, OpenAI-compatible `chat/completions` | docs.tokenfactory.nebius.com, vision capabilities page |
| Images go in a `content` array as `{"type":"image_url","image_url":{"url":...}}`, base64 allowed | same page |
| Structured output: `response_format` with `{"type":"json_schema"}` (strict) or `{"type":"json_object"}`. Only models tagged "JSON mode" in the catalog support it | docs.tokenfactory.nebius.com/ai-models-inference/json |
| Image-input models listed on nebius.com/token-factory/models (Dec 11 copy) include `nvidia/Nemotron-3.5-Super-VL`, `moonshotai/Kimi-K3.1-Pro`, `deepseek-ai/DeepSeek-V4.1-Flash-1017`, `thinkingmachines/Inkling-2-Small`, `zai-org/GLM-5.2`. **Candidates only.** Pick from your live dashboard, needs both image input and the JSON mode tag | nebius.com/token-factory/models |
| The doc examples use `Qwen/Qwen2-VL-72B-Instruct` and `meta-llama/Meta-Llama-3.1-70B-Instruct`. **Do not copy these.** They are old example IDs, the exact trap the Nebius brief warns about | Nebius brief, "Traps to avoid" |
| OpenAI policy search: Responses API with tool `{"type":"web_search"}` (not `web_search_preview`). Citations come back as `url_citation` annotations with `url` and `title`. `o4-mini` in Responses is shut down, and the `*-search-preview` models are deprecated | developers.openai.com, web search guide |
| Vercel functions: Web `Request`/`Response` handlers in `/api`, `export async function POST(request)` | vercel.com/docs, functions API reference |
| Repo history has no keys or tokens (checked Dec 12 by searching every commit). Safe to make public | git log search |

Not verified: the `nerdconf/shipmas-starter` repo (GitHub blocked it from here). We build our own badge from the real response so we don't depend on it. Read it in Block 0 if you want its look.

---

## Phase 0: Set up (you, about 30 minutes, phone or laptop)

These are human steps. No agent prompt.

| Step | What | Done when |
|---|---|---|
| 0.1 | Pick build tool (checklist line "Check Lovable credits, pick build tool"). See D5 | Tool named on the checklist |
| 0.2 | Make the repo public: GitHub, Settings, General, bottom of page, Change visibility | Repo loads logged out |
| 0.3 | Nebius: create account at dev.nebius.com/token-factory, create an API key | Key saved in your password manager, nowhere else |
| 0.4 | Nebius spending limit and a $10 alert | Visible in the Nebius billing page |
| 0.5 | Nebius model ID: open the live catalog, filter image input + JSON mode, write the ID down | ID on the checklist line |
| 0.6 | OpenAI: new project "not-quite", key, $25 hard limit, $10 alert, prepaid, no auto-recharge | Key saved |
| 0.7 | Vercel: Project, Settings, Environment Variables. Add `NEBIUS_API_KEY`, `NEBIUS_BASE_URL=https://api.tokenfactory.nebius.com/v1`, `NEBIUS_MODEL_ID`, `OPENAI_API_KEY`, `ALLOWED_ORIGIN=https://not-quite.vercel.app`. Production and Preview | Variables listed, values hidden |
| 0.8 | Builder MCP: connect your build agent to `app.merryshipmas.com/api/mcp` (guide at app.merryshipmas.com/mcp) | Agent can log a version |

Keys go only into Vercel and your local `.env` (which is in `.gitignore`). Never into a prompt, chat, or commit.

---

## Phase 1 leftovers

### Block A: About button (prompt `prompts/01-about-button.md`)
Checklist: "About button -> clewlabs.org (standing rule)".
QA checkpoint:
- [ ] About link visible on Home on phone and in the desktop phone frame
- [ ] Opens clewlabs.org in a new tab with `rel="noopener noreferrer"`
- [ ] Built with `textContent`/`h()`, no `innerHTML`
- [ ] Nothing else on the page moved
PASS / FAIL

### Block B: Contract + 2 fixtures (prompt `prompts/02-contract-fixtures.md`)
Checklist: "Contract (contract/receipt.js) + 2 fixtures (needed before v2)".
QA checkpoint:
- [ ] `contract/receipt.js` exports the saved-receipt shape and a validator matching architecture section 4
- [ ] `fixtures/receipt-normal.json` and `fixtures/receipt-ugly.json` (crumpled, no year, gift receipt, no price) exist
- [ ] Validator accepts the normal fixture and flags the ugly one's missing fields as null, not guessed
- [ ] The validator is not wired into `index.html` yet (that happens in Block V2-3)
PASS / FAIL

### Block C: Reality check on your own phone (you, 10 minutes)
Checklist: "Reality check on own phone". Open the live URL on iPhone, add a receipt by hand, export to calendar, mark Keeping it. Note anything that confuses you in `docs/FEEDBACK.md` as a self note.
PASS / FAIL

---

## Phase 2: Feedback gate fix

### Block D: "See an example first" (prompt `prompts/03-see-example-first.md`)
Checklist: "Ship 1 fix: 'See an example first', linked to note". Fixes feedback #1 ("not sure whether I should add my own purchase or try the example first").
Shape of the fix: on the empty Home screen, make the order one obvious path. "See an example" becomes step 1, "Add your own receipt" step 2, both visible, numbered, one primary button. Copy only, no new features.
QA checkpoint:
- [ ] Empty Home shows step 1 and step 2 in order, one primary button
- [ ] After loading the example, a one-line hint says how to clear it and add your own
- [ ] `docs/FEEDBACK.md` #1 status changed to "fixed in v1.1" with the commit link
- [ ] Logged in the app as v1.1, linked to feedback #1 (that is the "Ship 1" step of 2/2/1)
PASS / FAIL

The other two 2/2/1 lines (give 2 notes by Wed, receive 1 more) are you, in the app.

---

## Phase 3: v2, Nebius reads the receipt

### Block 0-N: Nebius spike, 15 minutes (prompt `prompts/04-spike-nebius-receipt.md`)
Checklist: "Spike 15 min: 5 receipts, valid JSON, store+date right on 4/5".
Runs in a scratch folder **outside the repo**. No tests, no commit of code. One ledger line in `docs/LEDGER.md`, then delete the scratch folder.
PASS if: the model returns valid JSON for the 5-field schema on 5 of 5, and store + purchase date are right on 4 of 5. Also record median latency, tokens/sec, and cost per receipt.
FAIL plan: try the next candidate model from the live catalog (one retry). If it still fails, stop and decide together. The Nebius Power-Up needs Nebius on the hot path, so "OpenAI does both" means dropping the Power-Up. That's a decision for you, not the agent.

### Block V2-1: Server function (prompt `prompts/05-v2-read-receipt-server.md`)
Checklist: "Server function, key server-side only".
Files: `api/read-receipt.js`, `api/ai-clients.js`, `api/validate.js`, `package.json`, `.gitignore`, `.env.example`.
QA checkpoint:
- [ ] `grep -r NEBIUS_API_KEY` finds it only in `api/` and `.env.example` (no value)
- [ ] `api/ai-clients.js` shows `api.tokenfactory.nebius.com/v1` and reads `NEBIUS_MODEL_ID` from env
- [ ] Response is only `{ store, item, purchaseDate, purchaseDateRaw, total, telemetry }`, each field null if unreadable
- [ ] `telemetry` = `{ model, latencyMs, tokensPerSec }` from the real response, never a constant
- [ ] Bad input gets 400, provider down gets 503, both with a friendly message
- [ ] Logs have no receipt text, no image, no IP
- [ ] One real call on a Vercel preview works with a fixture image
PASS / FAIL

### Block V2-2: Input limits + rate limit (prompt `prompts/06-v2-limits.md`)
Checklist: "Input limits + rate limit".
Needs a counter store. See proposed checklist line P1 in `docs/CHECKLIST.md`.
QA checkpoint:
- [ ] Image over the limit or text over 4,000 chars gets 400 before any Nebius call
- [ ] Wrong `Origin` gets 403
- [ ] 11th call in an hour from one visitor gets 429 with `resting: true`
- [ ] Daily cap returns 429 with `resting: true`, manual entry still works in the app
- [ ] No raw IP stored, only a salted hash that expires in an hour
PASS / FAIL

### Block V2-3: Snap or upload, fields fill, user confirms (prompt `prompts/07-v2-snap-ui.md`)
Checklist: "Snap/upload, fields fill, user confirms".
Files: `lib/photo.js` (shrink on phone), `lib/api.js` (try/catch fetch, friendly errors), small hooks in `index.html`.
QA checkpoint:
- [ ] Snap on iPhone and Android, Check it screen fills store, item, date, total
- [ ] Every field editable, nothing saves without the user tapping Save
- [ ] Unreadable field shows "couldn't read this", empty, never guessed
- [ ] Airplane mode: friendly error plus manual entry, never a blank screen
- [ ] 429 shows the "resting" message plus manual entry
- [ ] The "Prototype: simulated" banner is removed for photo reading only (policy lookup is still simulated until v3, and the copy says so)
- [ ] Photo never stored
PASS / FAIL

### Block V2-4: Nebius badge (prompt `prompts/08-v2-nebius-badge.md`)
Checklist: "Nebius badge from real calls (model, ms, tokens/sec), never hardcoded".
QA checkpoint:
- [ ] Badge shows after a real read: `Nebius · <model id> · <ms> ms · <tok/s> tok/s`
- [ ] Badge hidden when there is no telemetry (manual entry, errors)
- [ ] `grep` for a hardcoded model ID or number in `ui/nebius-badge.js` finds none
- [ ] Rendered with `textContent`
PASS / FAIL

### Block V2-5: Prove it and log it (you)
Checklist: "Confirm usage in Nebius dashboard", "Log v2".
- [ ] Nebius dashboard shows token usage from today's real calls
- [ ] Repo is public and shows `api.tokenfactory.nebius.com/v1` + `NEBIUS_MODEL_ID`
- [ ] 11-point checklist pass on the new server function (architecture section 7)
- [ ] Logged v2 in the app with a journey note
PASS / FAIL

---

## Phase 4: v3, policy lookup

### Block 0-P: Policy spike, 15 minutes (prompt `prompts/09-spike-policy-lookup.md`)
Checklist: "Spike 15 min: 10 stores". Scratch folder outside the repo.
PASS if (architecture section 10): 7 of 10 stores land on a store or third-party source; holiday end dates come back when a store has one; the quote is found on the cited page for at least 5 of 10; real cost per lookup recorded.
Also records the OpenAI model ID picked from live docs (see proposed line P2).

### Block V3-1: Find-policy server function (prompt `prompts/10-v3-find-policy.md`)
Checklist: "Find-policy server function (OpenAI web search)".
QA checkpoint:
- [ ] Only the store name (trimmed, 80 chars max) goes to search
- [ ] Fixed output schema, at most 2 searches per lookup
- [ ] Same limits, origin check, and rate limit as read-receipt
- [ ] Days must be 1 to 365, else rejected
PASS / FAIL

### Block V3-2: Source label + quote check (prompt `prompts/11-v3-source-label-quote-check.md`)
Checklist: "Source label by code, quote check on real page".
QA checkpoint:
- [ ] Label comes from citation URLs in annotations, never model text. No citation means `notFound`
- [ ] `target.com` for Target is `store`; a coupon or "return policy guide" site is `thirdParty`
- [ ] Fake quote gets `quoteChecked: false` and the app says "Possibly X days, couldn't verify"
- [ ] Blocked or slow page (3 s timeout) gets `quoteChecked: false`, no crash
- [ ] The day count must appear in the checked quote
PASS / FAIL

### Block V3-3: Holiday end dates (prompt `prompts/12-v3-holiday-dates.md`)
Checklist: "Holiday end dates".
QA checkpoint:
- [ ] End date used only if the purchase date is inside the holiday window
- [ ] Later of the two deadlines wins
- [ ] Boundary checks: bought on window start, window end, day after; year rollover Dec to Jan
PASS / FAIL

### Block V3-4: Log it (you)
Checklist: "Log v3". Remove the last "simulated" copy, log v3 in the app with a journey note.

---

## Phases 5 and 6
Already on the checklist (launch, real users, submit Fri Dec 18). Prompts for those get written when you get there, as checklist lines, not before.

---

## Day plan (suggested, move freely)

| When | Blocks |
|---|---|
| Sat Dec 12, after DevFest | Phase 0, Blocks A, B, C, D (the fix ships today, which closes the "Ship 1" step) |
| Sun Dec 13 | Spike 0-N, V2-1 to V2-5. v2 live |
| Mon Dec 14 | Spike 0-P, V3-1, V3-2 |
| Tue Dec 15 | V3-3, V3-4. v3 live. Give 2 tester notes by Wed |
| Wed Dec 16 to Thu Dec 17 | Phase 5, real users, fix where they get stuck |
| Fri Dec 18 | Submit. Sat is a buffer, not a build day |

Fallback: if v3 runs long, v2 alone is a real Nebius entry and a real v1 to v2 story. v3 stays a STUB with notes and the app keeps saying "policy lookup is simulated".
