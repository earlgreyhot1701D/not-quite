# Not Quite: Merry Shipmas Checklist (living)
One list. Work top to bottom. Nothing new gets added without a line here first.
Final deadline: Sat Dec 19, 11:59 PM PST. Ship-by: Fri Dec 18 night.
Entry: Open build (main) + Nebius Power-Up. Updated Dec 13.
Plan + agent prompts: repo docs/BUILD-PLAN.md and prompts/ (mirror of this list: repo docs/CHECKLIST.md).

## Phase 0: Set up
- [x] Register on Luma
- [x] Sign the Santa letter
- [x] Pick Open build (Dec 12)
- [x] Add Nebius Power-Up (Dec 12)
- [x] Create app project, slug: not-quite
- [x] Connect coding agent (Builder MCP, app.merryshipmas.com/api/mcp) (Antigravity, Dec 12)
- [x] Nebius Token Factory account + API key (Dec 12; key in password manager, goes into Vercel at Block 05)
- [x] Nebius vision model ID from live catalog (nvidia/Nemotron-3.5-Super-VL, spike compares DeepSeek-V4.1-Flash-1017; why in docs/DECISIONS.md, Dec 12)
- [x] OpenAI key, $25 hard limit, $10 alert, prepaid (confirmed by Shara Dec 13)
- [x] Nebius spending limit/alert ($5 prepaid balance, budget "Not Quite" $5/month, alerts 50/80/100%, Dec 12)
- [x] Pick build tool: Antigravity on this repo (Dec 12)
- [x] Repo github.com/earlgreyhot1701D/not-quite is PUBLIC (Dec 12)
- [x] Repo URL saved as Nebius proof on the app project (Dec 12, staff check pending; Nebius code lands in v2)

## Phase 1: v1 live (built from Shara's own HTML, not the contract/fixtures path)
- [x] Manual entry, deadline math, urgency, calendar .ics + Google, phone storage
- [x] Deployed: https://not-quite.vercel.app, no login
- [x] /u.js with slug not-quite
- [x] v1 logged in app
- [x] Desktop phone outline, See an example, tagline, favicon, link preview
- [x] About button -> clewlabs.org (standing rule) (live Dec 12, PR 3)
- [x] Contract (contract/receipt.js) + 2 fixtures (needed before v2) (PR 6, Dec 12)
- [x] Reality check on own phone (Dec 13, Android; paste bug confirmed, note #5, shots in docs/qa/2026-12-13-phone-check/)

## Phase 2: Feedback gate 2/2/1 (required)
- [x] Give 2 tester notes (2/2 Dec 13: PatchPilot, Gaokao Sleigh; app shows 2/2 given, 2/2 received, 1/1 linked)
- [x] Receive 2 notes (4 received, all 4 logged in docs/FEEDBACK.md Dec 12; #5 is Shara's own phone check)
- [x] Ship 1 fix: "See an example first", linked to note
- [x] Fix paste parsing by code: split on new lines and commas, store without "#1234", hints stay visible, check before save, "read by code" label; ships with the see-example fix as v1.1, linked to notes #2, #3, #5 (approved Dec 13, prompt 14)
- [x] Calendar alert fires at 9:00 AM on the reminder day, not 12:00 AM (P12, approved Dec 13, prompt 15)
- [x] Reply to the 4 testers in the app saying what changed (Claude drafts, Shara sends; approved Dec 13)
- [x] Log v1.1 in app via Builder MCP by Antigravity, never by hand (About link, Home gap fix, see-example, paste by code), Shara OKs the text first (logged Dec 13 10:41 as app "v2", linked to @vael, gate 1/1)

## Phase 3: v2 Nebius reads receipt
- [x] Spike 15 min: 5 receipts, valid JSON, store+date right on 4/5 (PASS Dec 13, PR 11: nvidia/Nemotron-3.5-Super-VL with enable_thinking=false, JSON 5/5, store+date 4/5; see docs/LEDGER.md)
- [x] Server function, key server-side only (PR 12, Dec 13; Preview-only Nebius env vars until Block 06 rate limit merges)
- [x] Input limits + rate limit (PR 13, Dec 13; Preview QA passed)
  - [x] P1: Counter store for rate limits: Upstash Redis via Vercel Marketplace, free tier (500k cmds/mo), REST API via fetch (zero new deps)
  - [x] P14: Production gets the Nebius key only after rate limits merge; verified Dec 13: calls 1-10 = 200, call 11 = 429 resting
- [x] Snap/upload, fields fill, user confirms (PR 14, Dec 13; photo path wired to /api/read-receipt)
- [x] Code first on pasted text: store, date, total by code; Nebius only for what code can't find (approved Dec 12; PR 15, Dec 13)
- [x] Nebius badge from real calls (model, ms, tokens/sec), never hardcoded (PR 16, Dec 13)
- [x] Confirm usage in Nebius dashboard (verified by Claude Dec 13: Nemotron listed, $0.02 used)
- [x] Log v2 (logged Dec 13 19:09 as app "v4", v2 complete)

## Phase 4: v3 policy lookup
- [x] OpenAI model ID from live docs: gpt-6-luna + web_search (DEC-002, Dec 12)
- [x] Spike 15 min: 10 stores (PASS Dec 13, PR 17: gpt-6-luna 10/10 sourced, 5/5 holidays, citation retest 3/3 exact own domain via Option A; quote check: couldn't verify is the common path)
- [x] Find-policy server function (OpenAI web search) (PR 18, Dec 13; Preview-only OpenAI env vars until preview QA passes)
- [x] Source label by code, quote check on real page (PR 18, Dec 13; SSRF + robots.txt + lookalike guards)
- [x] Holiday end dates (PR 19, Dec 14; lib/deadline.js + parallel holidayQuote check + returns.<store> subdomain fix)
- [x] Log v3 (logged Dec 14 16:11 as app "v5", v3 complete)

## Phase 5: Real users
- [x] docs/LAUNCH.md (PR 20, Dec 14)
- [x] First X post with live link (Dec 12, @clewlabs)
- [x] Outside-event users (X post + friends/family email Dec 14; 31 real users at submit)
- [x] Fix where people get stuck (PR 21, Dec 14: Exit example + Home label, notes #6 and #7)
- [x] Add to calendar on every card (P9, PR 22, Dec 15; answers note #4)
- [x] robots.txt (P4, PR 22, Dec 15; Allow /, Disallow /api/, Content-Signal)
- [x] UI smoke test committed + GitHub Action runs all tests on every PR (Dec 15; Playwright + axe-core WCAG 2.2 AA)
- [x] Small Buy me a coffee link on Home + README (no payments in app) (Dec 15)
- [x] v8: Home Screen app (manifest), clean ALL-CAPS store names, Export my list (CSV); import stays a stub (Dec 15)

## Phase 6: Submit by Fri Dec 18
- [x] Live URL, /u.js, public repo shows api.tokenfactory.nebius.com/v1 + NEBIUS_MODEL_ID
- [x] Launch proof, new-this-week proof, lessons learned
- [x] 2/2/1 complete
- [x] Submit in app (sealed Wed Dec 16, 7:55 PM PST, receipt NOT-QUITE-R1, judging v8; demo https://youtu.be/CZFse2Gw6Qg)
- [x] Tell X followers voting opens Sat Dec 19 midnight PST (never buy/fake votes) (done Dec 20)

## After
- [ ] Sat Dec 26: 25 receipts processed check
- [ ] Sat Jan 31: keep, v2, or tear down

## Proposed lines (NOT added until Shara approves)
- P3 (Phase 5, as an "if ahead of schedule" shelf, ranked): privacy line on Add receipt; Tally feedback link; iPhone Add to Home Screen tip + manifest; Google Calendar link next to .ics. All are architecture MUSTs missing from this list.
- P4 (Phase 5): short llms.txt (robots.txt shipped in PR 22). agents.txt skipped (only an IETF draft).
- P10 (Phase 2 or shelf, answers note #4): backup file. Manage data gets "Save a backup" and "Restore backup" (JSON), plus a plain line that data lives only in this browser.
- P5 (Phase 3/4): tiny eval set. Keep the spike's 5 receipts and 10 stores as fixtures/eval/ with expected answers and one script that scores them. Rerun whenever NEBIUS_MODEL_ID or OPENAI_MODEL_ID changes.

Not now (v2 stubs): login/sync, export, per-item rules, caching policies, text reminders, Docker.
