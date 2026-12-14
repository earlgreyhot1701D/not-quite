# 11 · v3: source label by code + quote check on the real page

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Full.
**Checklist line:** Source label by code, quote check on real page.
**Needs:** Block 10 PASS.

## Stage 1 pre-check: read
- `docs/ARCHITECTURE.md` section 5 guard table (Source label, Quote is real, Days, End date)
- `api/find-policy.js`, `fixtures/`

## Files
- `api/_source-label.js`: Job: decide the source label from API `url_citation` URLs (query/hash stripped; prefer path containing `return|refund|holiday|policy|faq`). No citation -> `notFound`. Exact main domain label match -> `store`. `startsWith` match -> `store` only if `quoteChecked` is true, else `thirdParty` (catches lookalikes). Any domain containing `return`, `policy`, `coupon`, `deal`, or `guide` -> `thirdParty`. Short built-in two-part public-suffix list (limit noted in code).
- `api/_verify-quote.js`: Job: check the policy quote appears on the cited page. One GET, 3 s timeout, honest user agent `NotQuitePolicyCheck/0.1 (+https://not-quite.vercel.app)`, skip if `robots.txt` disallows (1s budget), cap response at 2 MB, strip tags as text. Normalize case, spacing, punctuation. **SSRF guard:** only `https:` URLs, DNS lookup refusing private/loopback/link-local/ULA/reserved IPs, at most 2 redirects re-checked per hop, no cookies. Returns `true` only on match; any error -> `false`.
- `api/find-policy.js`: runs `verifyQuote` and `classifySourceLabel`; `days` must appear in `quote` else dropped.
- App (`lib/api.js` + `index.html`): go to Check right after receipt read and show `"Looking up the return policy…"` while `find-policy` runs (cancelled via `AbortController` on Back/new read). Never default to 30 days (`deadline = purchase + days` only when `days` came back; `notFound`/error/resting leaves deadline empty with `"Enter the deadline"`). Map `sourceLabel` to saved `mode` (`store -> official`, `thirdParty -> third`, `notFound -> none`), cap shown quote at 300 chars, render `https:`-only links (`rel="noopener noreferrer"`), show `"Possibly X days, couldn't verify. Check the store's site."` when `quoteChecked` is false, and add a `"Look up policy"` button on Check.
- `scripts/check-policy.mjs`: tests label rule both ways (including lookalike), no citation, fake quote, `127.0.0.1` and `169.254.169.254` refused, `javascript:` URL rejected, `days` 0/900/not-in-quote dropped, bad JSON block handled, and endpoint guards. Zero live OpenAI calls.

## QA checkpoint
- Label never read from model text
- Fake quote -> "couldn't verify" copy
- Slow or blocked page -> false, no crash
- `http://127.0.0.1/` and `http://169.254.169.254/` citations -> refused, false
- `javascript:` source URL -> shown as plain text, not a link
- `node scripts/check-policy.mjs` passes
