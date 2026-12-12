# 11 · v3: source label by code + quote check on the real page

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Full.
**Checklist line:** Source label by code, quote check on real page.
**Needs:** Block 10 PASS.

## Stage 1 pre-check: read
- `docs/ARCHITECTURE.md` section 5 guard table (Source label, Quote is real, Days, End date)
- `api/find-policy.js`, `fixtures/`

## Files
- `api/source-label.js`: Job: decide the source label from citation URLs. No citation -> `notFound`. `store` only if the main domain label (before the public suffix) equals the store name with spaces and symbols removed, or starts with it. Any domain containing return, policy, coupon, deal, or guide -> `thirdParty`. Everything else -> `thirdParty`. Say in Stage 3 how you will find the public suffix without a big dependency (a short list of common suffixes is fine; note the limit).
- `api/verify-quote.js`: Job: check the policy quote appears on the cited page. One GET, 3 s timeout, honest user agent, skip if robots.txt disallows, cap response at 2 MB, strip tags as text (no HTML parser needed, never render it). Normalize case, spacing, punctuation. **SSRF guard:** only `https:` URLs, refuse hostnames that resolve to private, loopback, or link-local addresses (10.x, 172.16-31.x, 192.168.x, 127.x, 169.254.x, ::1, fc00::/7), at most 2 redirects and re-check each hop, never send cookies or env values. Returns `true` only on a match. Any error -> `false`.
- `api/find-policy.js`: replace the Block 10 STUBs. `days` must appear in the checked quote, else dropped.
- App: on the `check` screen, show the source label, link (`rel="noopener noreferrer"`, only if the URL parses with `https:` scheme, so a `javascript:` URL can never render as a link), and quote with `textContent`. If `quoteChecked` is false: "Possibly X days, couldn't verify. Check the store's site." regardless of label. Replace the `data-demo-source` alert path for real lookups only.
- `fixtures/`: add one fixture per caught bad output.
- `scripts/check-policy.mjs`: label rule both ways (`target.com` + Target -> store, `returnpolicyguide.com` -> thirdParty, no citation -> notFound), fake quote -> false. Prove each guard fails once.

## QA checkpoint
- Label never read from model text
- Fake quote -> "couldn't verify" copy
- Slow or blocked page -> false, no crash
- `http://127.0.0.1/` and `http://169.254.169.254/` citations -> refused, false
- `javascript:` source URL -> shown as plain text, not a link
- `node scripts/check-policy.mjs` passes
