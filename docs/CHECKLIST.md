<!-- Mirror of Shara's living checklist (project files: not-quite/CHECKLIST.md). Keep both in sync. -->
# Not Quite: Merry Shipmas Checklist (living)
One list. Work top to bottom. Nothing new gets added without a line here first.
Final deadline: Sat Dec 19, 11:59 PM PST. Ship-by: Fri Dec 18 night.
Entry: Open build (main) + Nebius Power-Up. Updated Dec 12.
Plan + agent prompts: repo docs/BUILD-PLAN.md and prompts/ (mirror of this list: repo docs/CHECKLIST.md).

## Phase 0: Set up
- [x] Register on Luma
- [x] Sign the Santa letter
- [x] Pick Open build (Dec 12)
- [x] Add Nebius Power-Up (Dec 12)
- [x] Create app project, slug: not-quite
- [ ] Connect coding agent (Builder MCP, app.merryshipmas.com/api/mcp)
- [ ] Nebius Token Factory account + API key
- [ ] Nebius vision model ID from live catalog
- [ ] OpenAI key, $25 hard limit, $10 alert, prepaid
- [ ] Nebius spending limit/alert
- [x] Pick build tool: Antigravity on this repo (Dec 12)
- [~] Repo github.com/earlgreyhot1701D/not-quite exists, PRIVATE. Make public (Nebius requires)

## Phase 1: v1 live (built from Shara's own HTML, not the contract/fixtures path)
- [x] Manual entry, deadline math, urgency, calendar .ics + Google, phone storage
- [x] Deployed: https://not-quite.vercel.app, no login
- [x] /u.js with slug not-quite
- [x] v1 logged in app
- [x] Desktop phone outline, See an example, tagline, favicon, link preview
- [ ] About button -> clewlabs.org (standing rule)
- [ ] Contract (contract/receipt.js) + 2 fixtures (needed before v2)
- [ ] Reality check on own phone

## Phase 2: Feedback gate 2/2/1 (required)
- [ ] Give 2 tester notes (0/2, due Wed)
- [x] Receive 2 notes (app shows received 2/2, Dec 12; #2 not yet in docs/FEEDBACK.md)
- [ ] Ship 1 fix: "See an example first", linked to note

## Phase 3: v2 Nebius reads receipt
- [ ] Spike 15 min: 5 receipts, valid JSON, store+date right on 4/5
- [ ] Server function, key server-side only
- [ ] Input limits + rate limit
- [ ] Snap/upload, fields fill, user confirms
- [ ] Nebius badge from real calls (model, ms, tokens/sec), never hardcoded
- [ ] Confirm usage in Nebius dashboard
- [ ] Log v2

## Phase 4: v3 policy lookup
- [ ] Spike 15 min: 10 stores
- [ ] Find-policy server function (OpenAI web search)
- [ ] Source label by code, quote check on real page
- [ ] Holiday end dates
- [ ] Log v3

## Phase 5: Real users
- [ ] docs/LAUNCH.md
- [x] First X post with live link (Dec 12, @clewlabs)
- [ ] Outside-event users
- [ ] Fix where people get stuck

## Phase 6: Submit by Fri Dec 18
- [ ] Live URL, /u.js, public repo shows api.tokenfactory.nebius.com/v1 + NEBIUS_MODEL_ID
- [ ] Launch proof, new-this-week proof, lessons learned
- [ ] 2/2/1 complete
- [ ] Submit in app
- [ ] Tell X followers voting opens Sat Dec 19 midnight PST (never buy/fake votes)

## After
- [ ] Sat Dec 26: 25 receipts processed check
- [ ] Sat Jan 31: keep, v2, or tear down

## Proposed lines (NOT added until Shara approves)
- P1 (Phase 3, under "Input limits + rate limit"): Counter store for rate limits: Upstash Redis via Vercel Marketplace, free tier, longevity check first. If declined: limits stay per-instance best effort and the provider hard limits are the real cap.
- P2 (Phase 4, under "Spike 15 min: 10 stores"): OpenAI model ID from live docs (supports web_search, not deprecated), same rule as the Nebius line.
- P3 (Phase 5, as an "if ahead of schedule" shelf, ranked): privacy line on Add receipt; Tally feedback link; iPhone Add to Home Screen tip + manifest; Google Calendar link next to .ics. All are architecture MUSTs missing from this list.
- P4 (Phase 5): robots.txt (allow pages, Disallow /api/ so crawlers never trigger paid AI calls) + a short llms.txt. agents.txt skipped (only an IETF draft).
- P5 (Phase 3/4): tiny eval set. Keep the spike's 5 receipts and 10 stores as fixtures/eval/ with expected answers and one script that scores them. Rerun whenever NEBIUS_MODEL_ID or OPENAI_MODEL_ID changes.
- P6 (Phase 3): code first on pasted text. Regex finds store (first line), date, and total; only call Nebius for fields code can't find. Photos still go to Nebius.

Not now (v2 stubs): login/sync, export, per-item rules, caching policies, text reminders, Docker.
