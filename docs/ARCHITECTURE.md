---
title: "Not Quite: Architecture"
type: reference
status: living
project: "[[Not Quite]]"
created: 2026-12-06
updated: 2026-12-06
tags:
  - not-quite
  - architecture
  - merry-shipmas
---

# Not Quite: Architecture

Version 0.2, Dec 6 2026 (Dr. Kahlo design review applied). Written with Claude. Decisions here are locked. If something conflicts later, say so in one line and follow this doc. Changes are dated edits in the changelog at the bottom.

Build tool: Lovable if sponsor credits come through, else Antigravity. Decided Dec 12. Everything below works with either.

---

## 0. Done line

**Done sentence:** Done is when a friend can snap a receipt on their phone at the live URL, see it in their returns list, add its deadline to their calendar, and mark it Returned or Keeping it, all without me.

**Judge path** (under 3 minutes, cold phone browser)
1. Open the live URL. Empty Home screen.
2. Tap + Add receipt, then Snap receipt. Photograph a real receipt.
3. "Looking it up" screen, then Check it with store, date, and policy source filled in.
4. Tap Save, then Add to calendar. Pick Apple/Outlook or Google.
5. Back on Home, the receipt is a card with its deadline color.
6. Tap Keeping it. The card moves into Done.

**Done is not** (each is a STUB)
| Item | Goes to |
|---|---|
| Login and sync across phones | STUB, v2 (Neon) |
| Export the list (survives a phone change) | STUB, v2 |
| Per-item return rules on one receipt | STUB, v2 |
| Caching policies by store | STUB, v2 |
| Text or email reminders | STUB (Linq is the v2 candidate) |
| Chat agent front door (Fetch.ai / ASI:One) | STUB |
| Docker | STUB, only if v2 moves to a long-running server |

**Submission checklist:** blank until NERDCONF posts the rules.

**Ship-by**
| Date | Milestone |
|---|---|
| Sun Dec 13, night | First version live |
| Mon Dec 14 to Thu Dec 17, evenings | Real users, fixes |
| Fri Dec 18, night | Ship by. Done line met, submission drafted |
| Sat Dec 19, 11:59 PM PT | Deadline. Submit, don't build |

---

## 1. Locked decisions

| Decision | Choice |
|---|---|
| Name | Not Quite |
| Core input | Snap a photo. Paste text is secondary. Desktop falls back to a file picker |
| Return window source | Live web lookup per store, not a fixed list. User always confirms |
| Policy shape | Days, or a fixed end date (holiday windows), or not found |
| AI vs code | AI reads and finds. Code does dates, labels, colors, calendar |
| Reminder | Calendar, two options: .ics file (Apple/Outlook, 3-day alert) and Google Calendar link. No calendar permission ever requested |
| Where the list lives | On the phone (browser storage). Said plainly in the app. Safari can clear a site's storage after 7 days of Safari use without visiting it, so iPhone users get an "Add to Home Screen" tip (home screen web apps keep their own counter), and the calendar entry is pushed as the durable copy |
| Stack | Lovable path: React + Vite (Lovable's default). Antigravity path: plain HTML, CSS, and JS, no framework. Same file jobs either way |
| Card actions | Returned / Keeping it. Both move the card to a collapsed Done section |
| Look | Shopping bag: kraft, black, off-white hang tags, bold sans-serif. Evergreen. One holiday touch on the empty state, removed in January |
| Photos | Read and thrown away. Never stored |
| Providers | Nebius reads the receipt (if it passes the spike), OpenAI finds the policy |
| Spend cap | $25 hard limit per provider project, prepaid credits only, no auto-recharge |
| Analytics | Vercel Web Analytics if on Vercel (cookieless page views) |

---

## 2. Features: MUST / STUB / NEVER

| Feature | Label |
|---|---|
| Snap or upload a receipt photo | MUST |
| Paste receipt text | MUST |
| AI reads store, item, purchase date, total | MUST |
| Live policy lookup with source label and quote | MUST |
| Server checks the quote is really on the cited page | MUST |
| "Add to Home Screen" tip for iPhone, web app manifest (standalone) | MUST |
| Holiday end-date windows | MUST |
| User confirms or edits everything before saving | MUST |
| Deadline math, urgency colors, "window closed" state | MUST |
| Add to calendar, two options | MUST |
| Home list sorted by soonest deadline, Done section | MUST |
| Privacy line on Add receipt | MUST |
| Feedback link (Tally) on Home | MUST |
| "Resting" state when the daily cap is hit, manual entry still works | MUST |
| Login and cloud sync (Neon) | STUB, v2 |
| Export the list so it survives a phone change | STUB, v2 |
| Per-item return rules on one receipt | STUB, v2 |
| Caching policies by store | STUB, v2 |
| Text or email reminders | STUB |
| Closing banner for teardown | STUB (`ui/closing-banner.js`) |
| Storing receipts, photos, or personal data on a server | NEVER |
| Asking for calendar, contacts, or location permission | NEVER |
| Sending receipt text to web search | NEVER (only the store name goes) |
| Model-generated deadlines | NEVER (code computes every date) |
| Rendering model output as HTML | NEVER (textContent only) |

---

## 3. System shape

```
Phone browser (the app)                     Server functions (no storage of user data)
-----------------------                     -------------------------------------------
screens, list in browser storage            read-receipt  -> Nebius vision model
date math, calendar files       --HTTPS-->  find-policy   -> OpenAI + web search tool
shrinks photo before upload                 validate, rate-limit, counter
```

- Stack by path: Lovable builds React + Vite; Antigravity builds plain HTML, CSS, and JS (no framework needed for 4 screens). Either way, no date or calendar library: both are browser-native or a few lines.
- Server functions: Vercel functions (Antigravity path) or Supabase edge functions (Lovable path). Same jobs, different folders.
- The only server-side state is a small counter store (per-visitor hourly count and a global daily count). It holds no receipts and no raw IPs.
- Keys live only in server environment variables. The phone never sees a key.

**Wrapper test:** remove both AI calls and a working deadline tracker remains (manual entry, list, calendar). Not a wrapper.

---

## 4. Data contract (written first, Block 1)

### Saved receipt (phone only)

| Field | Type | Notes |
|---|---|---|
| `id` | string | Random, made on the phone |
| `store` | string | Required to save |
| `item` | string or null | |
| `purchaseDate` | ISO date | Required to save |
| `total` | number or null | |
| `policy.kind` | `days` / `endDate` / `manual` | |
| `policy.days` | integer 1 to 365, or null | |
| `policy.endDate` | ISO date or null | Holiday window end |
| `policy.windowStart`, `policy.windowEnd` | ISO dates or null | Purchase range the holiday window covers |
| `policy.sourceLabel` | `store` / `thirdParty` / `notFound` / `manual` | Set by code, never by the model |
| `policy.sourceUrl` | string or null | From the search tool's citation |
| `policy.quote` | string or null | Short policy text shown to the user |
| `policy.quoteChecked` | boolean | True only if the server found the quote on the cited page. Set by code |
| `deadline` | ISO date | Computed by code. All-day date, see the counting rule below |
| `status` | `open` / `returned` / `kept` | |
| `createdAt` | ISO datetime | |

### API

| Endpoint | Input | Output |
|---|---|---|
| `POST read-receipt` | `{ image }` (JPEG, base64, max ~1.5 MB after shrink) or `{ text }` (max 4,000 chars) | `{ store, item, purchaseDate, purchaseDateRaw, total }`, each null if unreadable |
| `POST find-policy` | `{ store }` (max 80 chars), `{ purchaseDate }` | `{ kind, days, endDate, windowStart, windowEnd, quote, quoteChecked, sourceUrl, sourceLabel }` |

### Deadline counting rule (code, `lib/deadline.js`)
| Case | Rule |
|---|---|
| Days | Deadline = purchase date + days. Example: bought Dec 16, 30 days, deadline Jan 15 |
| End date | Deadline = the end date, if the purchase date falls inside the holiday window |
| Both apply | The later of the two only when the later one is verified on the store's page; otherwise the earlier, with the later shown as possible (DEC-003, Dec 14) |
| Event type | All-day date in the user's local calendar. No times, no time zones |
| Urgency | Over 14 days green, 7 to 14 amber, 1 to 6 red, 0 red "Last day", below 0 grey "Window closed" |
| Calendar | .ics is an all-day event (`VALUE=DATE`) with an alert 3 days before. Google link uses all-day dates |

Errors: `400` bad input, `429` with `resting: true` when a cap is hit, `503` when a provider is down. The app shows a friendly message for each and always offers manual entry.

Fixtures: one normal receipt, one ugly one (crumpled, no year, gift receipt with no price).

---

## 5. Model Authority Check

### Call 1: read-receipt

```
Responsibility:      Extract store, item, purchase date, total.
Role:                Investigator.
Why probabilistic:   Receipt layouts vary endlessly; photos are crumpled and skewed.
Stays deterministic: Date validity (real date, not in the future, within 2 years), total is a number,
                     date shown spelled out, everything the deadline depends on.
Verified by:         The user on Check it, against the receipt in hand.
On failure:          Unreadable fields return null and show "couldn't read this". Never guessed.
Ordinary software:   OCR plus regex considered; can't pick the store line or the purchase date
                     reliably across layouts.
Guard:               Structured output schema. Only these 5 fields can come back, so names,
                     card digits, loyalty numbers, and addresses have nowhere to go.
                     Nebius must return valid JSON for the schema (checked in the spike).
```

### Call 2: find-policy

```
Responsibility:      Find the store's return window and cite it.
Role:                Investigator. Highest risk of becoming a Creator (inventing "30 days").
Why probabilistic:   Every store words its policy differently.
Stays deterministic: Source label, deadline date, holiday window choice, urgency color, calendar event.
Verified by:         Source link and quote shown to the user before saving.
On failure:          notFound state; user enters the deadline.
Ordinary software:   Fixed store table, rejected as too small for "the whole internet".
```

**Guards (Porch Light lesson: check what the model can't restate)**
| Guard | Rule |
|---|---|
| Source label | Code reads the citation URLs from the search tool's annotations, not from model text. No citation means `notFound`. `store` only if the main part of the domain (the label before the public suffix, like `target` in `target.com`) equals the store name with spaces and symbols removed, or starts with it. Domains containing return, policy, coupon, deal, or guide are always `thirdParty`. Fixtures cover both |
| Quote is real | The model writes the quote, so the quote alone proves nothing. `api/verify-quote.js` makes one GET to the cited page (3 second timeout, honest user agent, skips if robots.txt disallows) and checks the quote appears on it, ignoring case, spacing, and punctuation. Found: `quoteChecked: true`. Not found, blocked, or timed out: `quoteChecked: false`, and the app shows "Possibly X days, couldn't verify" no matter the source label |
| Days | Integer 1 to 365, and the number must appear in the checked quote. Else rejected |
| End date | Must parse, be after the purchase date, be within 400 days, and its month must appear in the checked quote. Else rejected |
| Holiday choice | Code uses the end date only if the purchase date falls inside `windowStart` to `windowEnd`, and picks the later of the two deadlines |
| Search input | Only the store name, trimmed, 80 chars max. Receipt text never reaches web search |
| Output | Model fills a fixed schema. The app renders every field with textContent |

Every bad model output caught in testing is saved as a fixture (caught or strict-xfail limit).

---

## 6. File map (one file, one job)

Every code file starts with a one-sentence `Job:` comment. CI fails without it.

### App
| File | Job |
|---|---|
| `contract/receipt.js` | Defines the saved receipt shape and its validator |
| `ui/home.js` | Renders the list, Done section, and feedback link |
| `ui/install-tip.js` | Shows the iPhone "Add to Home Screen" tip once, dismissible |
| `manifest.webmanifest` | Web app manifest, display standalone (config, no Job line) |
| `ui/add.js` | Snap, upload, or paste a receipt; shows the privacy line |
| `ui/check.js` | Editable fields and one policy state |
| `ui/saved.js` | Result and the two calendar options |
| `ui/closing-banner.js` | STUB: teardown notice |
| `lib/storage.js` | Reads and writes the list in browser storage |
| `lib/deadline.js` | Computes deadline, days left, and urgency |
| `lib/format-date.js` | Formats dates spelled out, US default |
| `lib/calendar-ics.js` | Builds the .ics file with a 3-day alert |
| `lib/calendar-google.js` | Builds the Google Calendar link |
| `lib/photo.js` | Shrinks the photo before upload |
| `lib/api.js` | Calls the server with try/catch and friendly errors, including "resting" |

### Server
| File | Job |
|---|---|
| `api/read-receipt.js` | AI call 1 |
| `api/find-policy.js` | AI call 2 |
| `api/source-label.js` | Decides the source label from citation URLs |
| `api/verify-quote.js` | Checks the policy quote really appears on the cited page |
| `api/ai-clients.js` | Builds the Nebius and OpenAI clients from server-side keys |
| `api/validate.js` | Input size and type limits |
| `api/rate-limit.js` | Per-visitor hourly limit and global daily cap |
| `api/counter.js` | Reads and writes the shared counter store |

Lovable path: server files live at `supabase/functions/<name>/index.ts`. Same jobs.

### Build and ops
| File | Job |
|---|---|
| `.github/workflows/ci.yml` | Runs checks on Luxor runners |
| `scripts/check-job-lines.js` | Fails if a code file has no `Job:` line |
| `docs/TEARDOWN.md` | Teardown checklist and check dates |
| `docs/LAUNCH.md` | Launch and feedback plan |
| `docs/LEDGER.md` | Findings, spikes, and decisions |
| `prompts/` | Every build prompt, committed with the code it produced |

Ponytail (MIT, github.com/dietrichgebert/ponytail) steers the build agent toward less code. Shara's rules outrank it. It never cuts validation, error handling, security, or accessibility, and it never trims the UI below the mockup.

---

## 7. Security, privacy, and cost

### Cost layers (worst case is a number Shara picked: $25)
| Layer | Rule |
|---|---|
| 1. Small calls | Photo shrunk on the phone; server size limits; short max output; at most 2 web searches per lookup |
| 2. Per visitor | About 10 receipts an hour. Visitor = salted hash of IP, rotated daily, expires in 1 hour. Raw IPs never stored |
| 3. Global daily cap | About 150 receipts a day, then "resting" with manual entry |
| 4. Provider hard limits | $25 hard limit on each project (OpenAI and Nebius), plus key limits where offered, and spend alerts at $10. Limits can land slightly late |
| 5. Prepaid only | No auto-recharge |

Worst case under abuse at the daily cap:
| Cost per receipt | Per day | Days until $25 |
|---|---|---|
| 3 cents | $4.50 | About 5 |
| 1 cent | $1.50 | About 16 |

Hard limits reset monthly, so a December lockout ends Jan 1. The app keeps working with manual entry the whole time.

Rough cost: 1 to 3 cents a receipt (web search is the biggest part). Measured in the spike, not guessed.

### Privacy
- Photo: read, then discarded. Not stored, not logged.
- Only 5 fields come back from the receipt. Only the store name goes to search.
- Logs never contain receipt text, images, or IPs.
- In-app line: "Your photo is read and thrown away. We keep nothing." Plus "Saved on this phone only. On iPhone, add Not Quite to your Home Screen so Safari doesn't clear it. Your calendar keeps every deadline."
- Quote check: one GET to a public policy page per lookup. Sends nothing about the user.

### 11-point checklist mapping
| # | Item | Not Quite |
|---|---|---|
| 1 | Authorization | N/A (no accounts in v1) |
| 2 | Validation | Client and server, `api/validate.js` |
| 3 | CORS | Server functions accept only the app's origin |
| 4 | Rate limiting | Layers 2 and 3; outbound searches capped per lookup |
| 5 | Password reset | N/A (no auth) |
| 6 | Frontend errors | try/catch on every fetch, friendly states, never blank |
| 7 | DB indexes | N/A (counter store only) |
| 8 | Logging | Errors only, no user data |
| 9 | Alarms | Provider spend alerts below the hard limit; daily cap |
| 10 | Rollback | Previous deploy one click back on the host |
| 11 | Prompt injection | Schema-only output, textContent rendering, search gets store name only |

Floor items live from the first run: 2, 4 (outbound), 6, 8, 9, 11.

---

## 8. Sponsors and tooling

| Tool | Role |
|---|---|
| OpenAI | Policy web search (call 2) |
| Nebius Token Factory | Receipt reading (call 1), OpenAI-compatible API. Must pass the spike or OpenAI does both |
| Luxor | CI runners and Code Reviewer on pull requests |
| Lovable | Build tool if credits arrive. Use: Cloud/Supabase, Any API, Instructions (Ponytail + rules), GitHub sync, Automations (weekly lookup count). Skip: built-in AI, auth, payments |
| Aikido (free plan) | Security scanner: dependencies, SAST, secrets. Reports only on free; no open high findings before launch |
| Vercel Web Analytics | Page views, if on Vercel |
| Dr. Kahlo | Code QA at each checkpoint |

Not used in v1: Linq, Fetch.ai, Shelled AI, Docker.

Tool longevity check before Block 4: confirm the chosen Nebius and OpenAI models are current and not marked legacy.

---

## 9. CI and test harness

| Check | Runs |
|---|---|
| `Job:` line on every code file | Every PR |
| Lint, correctness rules only, pinned (ESLint recommended + Prettier, versions pinned in Block 1) | Every PR |
| Secrets check | Every PR |
| Tests | Every PR |
| Luxor Code Reviewer | Every PR |
| Aikido scan | On push, reports |

Tests earn their place only if they guard a user promise, a caught failure, or a floor item. Full suite once before each commit; only touched tests while iterating. Prove each new guard can fail once.

---

## 10. Spikes (short and sweet)

Scratch folder, no repo, no tests. Answer the question, write one ledger line, delete.

| Spike | Time | Pass if |
|---|---|---|
| Policy lookup | 15 min | 7 of 10 stores (5 big, 5 small online) land on store or thirdParty; holiday end dates come back when a store has one; quote found on the cited page for at least 5 of 10 (else the "couldn't verify" path is the common one, and the UI copy is planned for it); real cost per lookup recorded |
| Nebius vs OpenAI reading | 15 min | Nebius returns valid JSON for the schema and gets store and date right on 4 of 5 receipts. Else OpenAI does both |
| Calendar on phones | 5 min | Both options add an event on Shara's iPhone and one Android |

---

## 11. Build blocks

| Block | Scope | Disposition | Tier | Test budget | When |
|---|---|---|---|---|---|
| 0 | Spikes | discard | Spike | none | This week, evenings |
| 1 | Contract, fixtures, CI on Luxor, Aikido connected | promote | Working | fixtures only | Sat Dec 12 |
| 2 | 4 screens on mock data, list, Done, storage, feedback link, install tip, manifest | promote | Full | none, browser check | Sat Dec 12 |
| 3 | `deadline`, `format-date`, both calendar files | promote | Full | about 8, including the counting-rule boundaries (day 0, closed, year rollover) | Sat Dec 12 |
| 4 | `validate`, `rate-limit`, `counter`, `ai-clients`, `read-receipt` | promote | Full | about 5 | Sun Dec 13 |
| 5 | `find-policy`, `source-label`, `verify-quote`, guards | promote | Full | about 7: label rule both ways, fake quote rejected, blocked page goes to "couldn't verify", not-found state | Sun Dec 13 |
| 6 | `api`, `photo`, error and resting states | promote | Full | 1 promise test, run normal and all-AI-fails | Sun Dec 13 |
| 7 | Deploy, 11-point checklist, Aikido clear, reality check on 2 phones | promote | Full | reality check | Sun Dec 13 night |
| 8 | Launch plan, analytics, first posts | promote | Working | none | Mon Dec 14 |

Every QA checkpoint asks: PASS or FAIL? Anything from a spike still in here? Does this move toward the done line?

Fallback: if Sunday runs long, Blocks 1 to 3 are already a working app with manual entry. AI goes live Monday night.

Repo code starts Sat Dec 12 unless NERDCONF says otherwise.

---

## 12. Launch and feedback

Detailed in `docs/LAUNCH.md` (Block 8): X posts (@clewlabs), a dev.to post, people Shara asks directly, Tally feedback link on Home.

---

## 13. Teardown

| Check | Date | Question |
|---|---|---|
| Hackathon check | Sat Dec 26 | Real users at all? Starting bar: 25 receipts processed (adjust after week one). If far below, tear down |
| Season check | Sat Jan 31 | Keep, v2, or tear down |

Counted with the lookup counter (receipts, not people) and page analytics.

Steps: 7-day closing banner (calendar entries survive), delete OpenAI and Nebius keys, take down the deploy and counter store, remove Luxor runners and free the Aikido slot, archive the repo marked shelved, write the ledger entry before deleting anything.

---

## 14. Open questions

| Question | Owner | Due |
|---|---|---|
| Government-employee eligibility, solo entries | NERDCONF (emailed Dec 6) | Before Dec 12 |
| Submission requirements | NERDCONF rules | Kickoff |
| Lovable credits | Sponsor | Dec 12 |
| Counter store choice (Supabase table vs a key-value store on Vercel) | Follows the build tool | Dec 12 |
| Exact models | Spikes | Before Block 4 |

---

## Changelog
- **Dec 6 2026, v0.2.** Dr. Kahlo design review (FAIL by design, doc-only fixes). Applied all 7: server-side quote check (`api/verify-quote.js`, `quoteChecked`); tighter source-label rule; Safari storage risk handled with an install tip, manifest, and calendar as the durable copy; stack stated per build path; deadline counting rule and urgency states defined; global cap 150/day with $10 alerts and worst-case table; Nebius JSON check added to the spike. Lint tool named. v2 stubs listed: login and sync, export, per-item rules, caching policies by store.
- **Dec 6 2026, v0.1.** First version. All decisions from the kickoff chat.
