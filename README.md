# Not Quite.

Track return deadlines from receipt photos or pasted text, check store return policies, and export calendar reminders.

Live app: https://not-quite.vercel.app/

Demo video (55 s): https://youtu.be/CZFse2Gw6Qg

No login. Your list stays on your phone. Built for **Merry Shipmas 2026** (NERDCONF), Open build + Nebius Power-Up.

## How it works

1. **Snap a receipt:** Photo is shrunk on your phone and read by Nebius Token Factory (`nvidia/Nemotron-3.5-Super-VL`, with `enable_thinking: false`).
2. **Or paste text:** Read by code first (`lib/parse-text.js`). Nebius fills only the gaps, and code values win on conflicts for store, purchase date, and total.
3. **Policy lookup:** OpenAI (`gpt-6-luna` via the Responses API with `web_search`, max 2 tool calls) finds the store's return policy and returns a cited link. The server fetches the cited page to check that the quote appears on it, and code labels the source as store or third party.
4. **Holiday windows:** When both a regular return window and a holiday window apply, the later date is used only if it is verified on the store's page; otherwise the earlier date is used and the later one is shown as possible (`DEC-003`).
5. **Check, save, and add to calendar:** You review or edit every field, save the card to your phone, and export an `.ics` reminder (9:00 AM local time) from the Saved screen or any active card.

## What's real and what isn't

- Every real Nebius call displays a live badge with the model name, response time (`ms`), and speed (`tok/s`) from that call. Nothing is hardcoded.
- "Couldn't verify" is common on policy lookups because many retail sites block automated page checks (403, 429, timeouts, or JS-only pages).
- You always confirm or edit the fields and deadline before saving.

## Privacy

- Your receipt photo or pasted text is sent once to Nebius to read it. Not Quite does not store or log it. The policy lookup sends only the store name and purchase date to OpenAI.
- Your saved list lives only in browser storage (`localStorage`) on one device.
- No accounts and no ad or analytics trackers. The only external script is the Merry Shipmas event's usage counter (`https://app.merryshipmas.com/u.js` with `data-project="not-quite"`).

## Security

- API keys live only in server-side environment variables (`api/_ai-clients.js`).
- Input size and schema validation run on both client and server (`contract/receipt.js`, `api/_validate.js`).
- Rate limits (`api/_rate-limit.js`, backed by Upstash Redis): 10 calls per visitor per hour (salted SHA-256 hash of IP, raw IPs never stored) and 150 calls per day overall per endpoint, failing closed to a `429` resting state with manual entry still available.
- SSRF guard on the quote check (`api/_verify-quote.js`): `https:` only, DNS lookup blocks loopback, private, link-local, and metadata addresses, max 2 redirects (each re-checked), 3-second timeout, 2 MB cap, no cookies, and `robots.txt` respected.
- All DOM rendering uses `textContent` only (no `innerHTML`, no `eval`).
- `/api/` is disallowed in `robots.txt` (`Content-Signal: search=yes, ai-input=no, ai-train=no`).

## Tests

`npm test` runs **73 checks** with zero real AI calls (mocked APIs):
- 5 unit scripts: receipt contract (`10`), paste parser and merge (`14`), policy source/SSRF/quote guards (`14`), deadline math (`9`), and store-name cleaning + CSV export (`7`).
- Headless Playwright UI smoke test (`scripts/smoke-ui.mjs`, `19` checks at `390px`) including `axe-core` on Home, Add, Paste, Check, and Saved, manifest check, and CSV export.
- Accessibility: passes automated WCAG 2.2 AA checks (`axe-core`).
- Deliberate breakage (missing card calendar button, blank empty-paste error, and `aria-label` mismatch before fixing WCAG 2.5.3) was shown to fail the suite.
- GitHub Actions (`.github/workflows/test.yml`) runs `npm test` on every pull request and push to `main`.

## Version history

- **v1 (Dec 11):** Manual entry, deadline math, urgency colors, `.ics` calendar export, and phone-only storage.
- **v2 (Dec 13, PRs #3, #4, #10):** About link, Home gap fix, first-visit steps, code-first paste parser, and 9:00 AM calendar alerts.
- **v3 (Dec 13, PRs #11-#14):** Live photo receipt reading on Nebius Token Factory with Upstash Redis rate limits.
- **v4 (Dec 13, PRs #15-#16):** Code-first paste with Nebius gap-fill fallback and live Nebius telemetry badge.
- **v5 (Dec 14, PRs #17-#19):** Live OpenAI policy lookup, code-assigned source label, server-side quote check, and holiday return windows (`DEC-003`).
- **v6 (Dec 14, PR #21):** "Exit example" banner on Home and tappable "Not Quite." title to return home.
- **v7 (Dec 15, PR #22):** "Add to calendar" on every active card, visible "⌂ Home" cue, policy lookup working state, `robots.txt`, and search metadata.
- **v8 (Dec 15):** Home Screen app (`manifest.webmanifest`), cleaner ALL-CAPS store names on receipt reads, Export my list (CSV) with formula-injection protection, and Buy me a coffee link.

## Run it yourself

```bash
git clone https://github.com/earlgreyhot1701D/not-quite.git
cd not-quite
npm ci
npx playwright install chromium
npm test
```

Deploys on Vercel. Required environment variable names (see `.env.example`):
- `NEBIUS_API_KEY`
- `NEBIUS_BASE_URL`
- `NEBIUS_MODEL_ID`
- `ALLOWED_ORIGIN`
- `RATE_SALT`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `OPENAI_API_KEY`
- `OPENAI_MODEL_ID`

With Vercel's Upstash integration, the Redis variables may be named `KV_REST_API_URL` and `KV_REST_API_TOKEN`; the code accepts either.

## Known limitations

- Photo reading is not yet tested on every phone
- Export to CSV; no import yet
- The list stays on one device (browser storage only)
- Store names keep the receipt's capitalization (for example, "ZAPPOS")
- Calendar reminders fire at 9:00 AM local time

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Decisions log](docs/DECISIONS.md)
- [Feedback log](docs/FEEDBACK.md)
- [Launch plan](docs/LAUNCH.md)
- [Build prompts](prompts/README.md)

[About](https://clewlabs.org) · [Like Not Quite? Buy me a coffee](https://buymeacoffee.com/earlgreyhot1701d) · AI assisted. Human approved. Built by [@earlgreyhot1701D](https://github.com/earlgreyhot1701D).
