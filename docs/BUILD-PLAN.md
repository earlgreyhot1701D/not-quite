# Not Quite: Build Plan (Merry Shipmas)

Written Dec 12, 2026 with Claude. Follows `docs/CHECKLIST.md` top to bottom. Nothing gets built that isn't a line on the checklist. If this plan and the checklist disagree, the checklist wins and this file gets fixed.

Deadline: Sat Dec 19, 11:59 PM PT. Ship-by: Fri Dec 18 night.
Entry: Open build (main) + Nebius Power-Up.
Live: https://not-quite.vercel.app (Vercel, auto-deploys from `main`).
Visual reference: the live v1. New screens match it, nothing gets restyled.

---

## How to use this plan

1. Work the blocks in order. Each block has one prompt in `prompts/`.
2. Paste the prompt into the build agent. In ONE reply the agent gives its pre-check, risks with a risk level for each change, numbered suggestions, and its proposal, then STOPS.
3. You reply `APPROVED`, or mark suggestions ("incorporate 1, 3; ignore 2").
4. The agent implements only what was approved and ends with a recap you can paste back to Claude.
5. Run the block's QA checkpoint (the agent runs the checks, you decide). PASS: tick the checklist line, commit the prompt with the code, move on. FAIL: fix inside the same block, never start the next one on a FAIL.

Shared rules every prompt points to: `prompts/README.md`.

---

## Decisions this plan makes (say so if you disagree)

| # | Decision | Why |
|---|---|---|
| D1 | Keep `index.html` as is. New code goes in new files (`lib/`, `ui/`, `api/`, `contract/`) loaded by `<script>` tags. `index.html` only gets small hook edits | v1 works and is live. One file, one job, without a risky rewrite mid-week |
| D2 | Server functions are plain Vercel functions in `/api` (no framework). `package.json` gets `"type": "module"` | Vercel docs: with no framework, any file in `/api` deploys as a function, and plain `.js` needs `"type": "module"` |
| D3 | Call Nebius and OpenAI with `fetch`, no SDK | Fewer dependencies to longevity-check. The Nebius URL `api.tokenfactory.nebius.com/v1` sits in plain sight in `api/ai-clients.js`, which judges look for |
| D4 | The Phase 2 fix is logged as **v1.1**, so **v2** stays the Nebius release and **v3** the policy lookup | Matches the checklist's "Log v2" and "Log v3" lines, and gives judges a clean v1 to v3 story (40% of the score is "how far did you move") |
| D5 | Build tool: **Antigravity on this repo** (Shara picked Dec 12) | Lovable defaults to React + Vite and Supabase functions. That means rebuilding a working app and moving server code off Vercel. |
| D6 | The Nebius badge is computed on the server from each real response and rendered with `textContent`. No response, no badge | The Nebius brief disqualifies hardcoded or faked badges |

---

## Build principles check (audited against your ways-of-working, Dec 12)

| Principle | Where the plan follows it |
|---|---|
| PRD/architecture before code | `docs/ARCHITECTURE.md` is the source; prompts point to its sections |
| Contract first, fixture + ugly fixture before UI or backend | Block B comes before every v2 block. UI (V2-3) can build against the fixtures in parallel with the server (V2-1, V2-2) |
| MUST / STUB / NEVER, stub don't build | Every prompt lists NEVERs and leaves `// STUB:` notes for later blocks |
| One file, one job, Ponytail lean, never at the cost of UI | `// Job:` line on every new file; `index.html` gets hook edits only |
| Pre-review folded into the proposal, one reply, not a separate stop | `prompts/README.md` step 1 |
| Numbered suggestions you mark incorporate or ignore | `prompts/README.md` step 1 |
| Risk level asked for | Every prompt header and README step 1 |
| "DO NOT refactor other code" | Every prompt header and the guardrails |
| Recap at the end to paste back | Every prompt header and README step 5 |
| Light prompts for chores | README: chores have no approval gate |
| Rigor tiers set before building | Each block has a tier; spikes are spike rigor, not production rigor |
| Rate limiting + try/catch never deferred by tier | README guardrails; V2-1 ships with a STUB that V2-2 must close before v2 goes live |
| Spikes 15 min with pass/fail | Blocks 0-N and 0-P |
| QA PASS/FAIL after every block | Every block |
| Like-for-like design, mock-to-build map, side-by-side screenshot | README "UI blocks" section; maps are in prompts 01, 03, 07, 08 |
| Verify against files, not memory | Every prompt starts by reading named files; Nebius and OpenAI facts rechecked live at each spike |
| Tool longevity check | Verified table above; prompts 04, 06, 09 recheck before use |
| No model-generated dates; every result carries a page-cited receipt | Code computes deadlines (V3-3); source label + quote check (V3-2) |
| Present options, wait for your decision, then write the prompt | Prompts were pre-written before the pick; you picked Antigravity, which they were written for. Prompt 06 still waits on your P1 answer |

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
| 0.1 | Pick build tool. Done Dec 12: Antigravity | Done |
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
Rigor tier: Working.
Checklist: "About button -> clewlabs.org (standing rule)".
QA checkpoint:
- [ ] About link visible on Home on phone and in the desktop phone frame
- [ ] Opens clewlabs.org in a new tab with `rel="noopener noreferrer"`
- [ ] Built with `textContent`/`h()`, no `innerHTML`
- [ ] Nothing else on the page moved
PASS / FAIL

### Block B: Contract + 2 fixtures (prompt `prompts/02-contract-fixtures.md`)
Rigor tier: Working.
Checklist: "Contract (contract/receipt.js) + 2 fixtures (needed before v2)".
QA checkpoint:
- [ ] `contract/receipt.js` exports the saved-receipt shape and a validator matching architecture section 4
- [ ] `fixtures/receipt-normal.json` and `fixtures/receipt-ugly.json` (crumpled, no year, gift receipt, no price) exist
- [ ] Validator accepts the normal fixture and flags the ugly one's missing fields as null, not guessed
- [ ] The validator is not wired into `index.html` yet (that happens in Block V2-3)
PASS / FAIL

### Block C: Reality check on your own phone (you, 10 minutes)
Rigor tier: Spike (you).
Checklist: "Reality check on own phone". Open the live URL on iPhone, add a receipt by hand, export to calendar, mark Keeping it. Note anything that confuses you in `docs/FEEDBACK.md` as a self note.
PASS / FAIL

---

## Phase 2: Feedback gate fix

### Block D: "See an example first" (prompt `prompts/03-see-example-first.md`)
Rigor tier: Working.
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
Rigor tier: Spike.
Checklist: "Spike 15 min: 5 receipts, valid JSON, store+date right on 4/5".
Runs in a scratch folder **outside the repo**. No tests, no commit of code. One ledger line in `docs/LEDGER.md`, then delete the scratch folder.
PASS if: the model returns valid JSON for the 5-field schema on 5 of 5, and store + purchase date are right on 4 of 5. Also record median latency, tokens/sec, and cost per receipt.
FAIL plan: try the next candidate model from the live catalog (one retry). If it still fails, stop and decide together. The Nebius Power-Up needs Nebius on the hot path, so "OpenAI does both" means dropping the Power-Up. That's a decision for you, not the agent.

### Block V2-1: Server function (prompt `prompts/05-v2-read-receipt-server.md`)
Rigor tier: Full.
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
Rigor tier: Full.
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
Rigor tier: Full.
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

### Block V2-3b: Code reads pasted text first (prompt `prompts/13-v2-paste-code-first.md`)
Rigor tier: Full.
Checklist: "Code first on pasted text". Purposeful determinism: code reads store, date, and total from pasted text; Nebius is only called for what code can't find. Photos still go to Nebius.
QA checkpoint:
- [ ] Clean pasted receipt fills Check with zero AI calls
- [ ] Messy one: one call, code values kept, model fills only the nulls
- [ ] No guessed year or total
- [ ] `node scripts/check-parse-text.mjs` passes
PASS / FAIL

### Block V2-4: Nebius badge (prompt `prompts/08-v2-nebius-badge.md`)
Rigor tier: Full.
Checklist: "Nebius badge from real calls (model, ms, tokens/sec), never hardcoded".
QA checkpoint:
- [ ] Badge shows after a real read: `Nebius · <model id> · <ms> ms · <tok/s> tok/s`
- [ ] Badge hidden when there is no telemetry (manual entry, errors)
- [ ] `grep` for a hardcoded model ID or number in `ui/nebius-badge.js` finds none
- [ ] Rendered with `textContent`
PASS / FAIL

### Block V2-5: Prove it and log it (you)
Rigor tier: Full (you).
Checklist: "Confirm usage in Nebius dashboard", "Log v2".
- [ ] Nebius dashboard shows token usage from today's real calls
- [ ] Repo is public and shows `api.tokenfactory.nebius.com/v1` + `NEBIUS_MODEL_ID`
- [ ] 11-point checklist pass on the new server function (architecture section 7)
- [ ] Logged v2 in the app with a journey note
PASS / FAIL

---

## Phase 4: v3, policy lookup

### Block 0-P: Policy spike, 15 minutes (prompt `prompts/09-spike-policy-lookup.md`)
Rigor tier: Spike.
Checklist: "Spike 15 min: 10 stores". Scratch folder outside the repo.
PASS if (architecture section 10): 7 of 10 stores land on a store or third-party source; holiday end dates come back when a store has one; the quote is found on the cited page for at least 5 of 10; real cost per lookup recorded.
Also records the OpenAI model ID picked from live docs (see proposed line P2).

### Block V3-1: Find-policy server function (prompt `prompts/10-v3-find-policy.md`)
Rigor tier: Full.
Checklist: "Find-policy server function (OpenAI web search)".
QA checkpoint:
- [ ] Only the store name (trimmed, 80 chars max) goes to search
- [ ] Fixed output schema, at most 2 searches per lookup
- [ ] Same limits, origin check, and rate limit as read-receipt
- [ ] Days must be 1 to 365, else rejected
PASS / FAIL

### Block V3-2: Source label + quote check (prompt `prompts/11-v3-source-label-quote-check.md`)
Rigor tier: Full.
Checklist: "Source label by code, quote check on real page".
QA checkpoint:
- [ ] Label comes from citation URLs in annotations, never model text. No citation means `notFound`
- [ ] `target.com` for Target is `store`; a coupon or "return policy guide" site is `thirdParty`
- [ ] Fake quote gets `quoteChecked: false` and the app says "Possibly X days, couldn't verify"
- [ ] Blocked or slow page (3 s timeout) gets `quoteChecked: false`, no crash
- [ ] The day count must appear in the checked quote
PASS / FAIL

### Block V3-3: Holiday end dates (prompt `prompts/12-v3-holiday-dates.md`)
Rigor tier: Full.
Checklist: "Holiday end dates".
QA checkpoint:
- [ ] End date used only if the purchase date is inside the holiday window
- [ ] Later of the two deadlines wins
- [ ] Boundary checks: bought on window start, window end, day after; year rollover Dec to Jan
PASS / FAIL

### Block V3-4: Log it (you)
Rigor tier: Working (you).
Checklist: "Log v3". Remove the last "simulated" copy, log v3 in the app with a journey note.

---

## Security risks (per server function)

| Risk | Where | Guard | Block |
|---|---|---|---|
| API key leak | Nebius and OpenAI keys | Keys only in Vercel env and `api/`; `.env` ignored; grep check in QA; repo history checked clean before going public; rotate a key the moment it shows up anywhere else | V2-1, V3-1 |
| Prompt injection from the receipt image ("ignore your instructions...") | read-receipt | System prompt says receipt text is data; strict JSON schema, only 5 fields; server validator drops anything else; user confirms every field; rendered with `textContent` | V2-1, V2-3 |
| Prompt injection from policy pages | find-policy | The fetched page is never sent to a model. It is only string-matched for the quote. The model only sees the store name. Source label is code, not model text | V3-1, V3-2 |
| SSRF (server fetching an attacker-chosen URL) | verify-quote | `https:` only, private and metadata IPs refused, redirects capped and rechecked, no cookies or env sent | V3-2 |
| XSS through model output or a `javascript:` link | Check screen | `textContent` everywhere; source link rendered only for `https:` URLs | V2-3, V3-2 |
| Abuse and cost (bots hammering the AI) | both functions | Per-visitor 10/hour, global 150/day, then "resting" with manual entry; provider hard limits ($25) and $10 alerts; prepaid, no auto-recharge | V2-2, Phase 0 |
| Oversized or malformed input | both functions | Client shrinks photo; server rejects bad type, over 1.5 MB image, over 4,000 chars text, over 80 chars store, before any model call | V2-1, V2-2, V3-1 |
| Cross-site calls from other sites | both functions | Origin check against `ALLOWED_ORIGIN`, 403 otherwise. No cookies or auth exist, so CSRF has nothing to steal | V2-2 |
| Personal data | photo, receipt text | Photo read and thrown away; logs hold errors only, no receipt text, images, or IPs; IP only as a salted hash with 1 hour expiry | V2-1, V2-2 |
| Model invents a policy | find-policy | Days must be 1 to 365 and appear in a quote that was found on the cited page; otherwise "couldn't verify" | V3-2 |

### 11-point checklist, applied

| # | Item | v2 (read-receipt) | v3 (find-policy) |
|---|---|---|---|
| 1 | Authorization | N/A, no accounts. Origin check + rate limit stand in for "who may call" | Same |
| 2 | Validation / sanitization | Client + server (`api/validate.js`), contract validator on output | Store name 1 to 80 chars, ISO date; days and end date checked against the quote |
| 3 | CORS / CSRF | `ALLOWED_ORIGIN` only; no cookies, so no CSRF surface | Same |
| 4 | Rate limiting | 10/hour per visitor, 150/day global, fail closed if the store is down | Shares the same counters; max 2 searches per lookup |
| 5 | Password reset expiry | N/A, no auth | N/A |
| 6 | Frontend error handling | try/catch on every fetch, friendly message + manual entry, never blank | Same, plus "couldn't verify" state |
| 7 | DB indexes | N/A, counter store only (key-value with TTL) | N/A |
| 8 | Logging | Errors only, no user data | Same, never log fetched page content |
| 9 | Alarms | Nebius $10 alert below the hard limit; daily cap acts as a tripwire | OpenAI $10 alert, $25 hard limit |
| 10 | Rollback | Vercel: Deployments, pick the last good one, Promote to Production. Keys can be removed in one step to force manual-only mode | Same |
| 11 | Prompt injection | Schema-only output, data-not-instructions system prompt, `textContent`, user confirms | Model sees only the store name; pages never reach a model; label and dates set by code |

---

## Scaling and cost (honest version)

This is a hackathon app. The goal is "works for a few dozen real people this week and can't run up a bill", not "handles a viral spike".

| Piece | Limit (checked Dec 12 where noted) | What happens when hit |
|---|---|---|
| Vercel functions, Hobby | 300 s max duration, 2 GB memory, request body 4.5 MB, response 4.5 MB (Vercel limits docs). Waiting on an AI call does not count as active CPU | Our image is capped at 1.5 MB (about 2 MB as base64), well under 4.5 MB. Timeouts are set at 15 to 20 s, far below 300 s |
| Vercel Hobby terms | Hobby is meant for personal, non-commercial use (check the current terms if you add a paid checkout for the First Dollar badge) | Not an issue for a free tool |
| Nebius spend | Your spending limit and $10 alert (Phase 0) | Calls fail, app shows "resting" and manual entry still works |
| OpenAI spend | $25 hard limit, $10 alert, prepaid | Same; architecture estimate is 1 to 3 cents per lookup, measured for real in Spike 0-P |
| Global daily cap | 150 receipts a day | "Resting" message, manual entry works. Worst case at the cap is about $1.50 to $4.50 a day (architecture section 7) |
| Rate-limit store | Free tier of whichever store you approve in P1 (numbers checked in Block V2-2) | Fail closed: AI calls rest, manual entry works |
| Provider latency | Measured in Spike 0-N (shown live on the badge) | 15 s timeout, then friendly error + manual entry |
| Phone storage | Data lives in the browser. Safari can clear it after 7 days without a visit | Calendar entry is the durable copy; install tip is on the shelf below |

**What breaks first:** the daily cap or a provider spend limit, by design. Both fail into manual entry, so the app never goes down for a user. Real scaling (accounts, sync, caching policies by store) is already a v2 STUB on the checklist.

---

## Ahead-of-schedule shelf (proposed, ranked, not on the checklist yet)

If you finish early, these are low risk and high impact. They are architecture MUSTs that never made it onto the checklist. Each needs a checklist line before anyone builds it.

1. Privacy line on Add receipt ("Your photo is read and thrown away. We keep nothing."), copy only
2. Tally feedback link on Home (one link, more peer and user notes)
3. iPhone "Add to Home Screen" tip + `manifest.webmanifest` (protects the list from Safari clearing it)
4. Google Calendar link next to the .ics button (checked: v1 only exports .ics today)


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
