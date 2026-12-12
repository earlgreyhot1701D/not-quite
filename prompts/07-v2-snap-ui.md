# 07 · v2: snap or upload, fields fill, user confirms

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Full.
**Checklist line:** Snap/upload, fields fill, user confirms.
**Needs:** Block 02 fixtures. Contract first: this block can be built against `fixtures/` in parallel with Blocks 05 and 06, with `lib/api.js` returning the fixture until the server is live. Wiring to the real server needs 05 and 06 PASS on a preview.

## Stage 1 pre-check: read
- `index.html`: the `add` screen (`#photo` input, `photo` and `readtext` actions), `start()`, the `loading` and `check` screens, the "Prototype: simulated" banner, `draft` shape
- `contract/receipt.js`, `api/read-receipt.js` response shape
- Tell me in Stage 2 exactly which lines of `index.html` you need to hook, and keep that list short.

## Files
- `lib/photo.js`: Job: shrink a photo on the phone before upload. Canvas, max 1280 px long edge, JPEG quality 0.8, step down to stay under 1.5 MB. Handles HEIC by letting the browser decode; if decode fails, return a friendly error.
- `lib/api.js`: Job: call the server with try/catch and friendly errors. `readReceipt({ image } | { text })` -> `{ ok, fields, telemetry }` or `{ ok: false, resting, message }`. 20 s timeout. Never throws to the caller. Validates input size client-side first.
- `index.html` hooks only: load the two scripts (`<script type="module">` or plain, your suggestion), replace the simulated path in the `photo` change handler and `readtext` action with `readReceipt`, map fields into `draft` (`purchaseDate` -> `purchase`), then go to `check`.
- Unreadable fields: empty input with a muted "couldn't read this" note. Never fill a guess.
- Errors and `resting`: friendly message on the Add screen plus a "Type it in" button that calls the existing manual path.
- Copy: the banner changes to "Receipt reading is live. Store policy lookup is still simulated." until v3.
- Keep `telemetry` on `draft` (not saved to storage) for Block 08.

## NEVER
- Storing the photo anywhere (no localStorage, no IndexedDB).
- Saving without the user tapping Save on the Check screen.
- Rewriting `render()` or other screens.

## Mock-to-build map (live v1 is the look)
- Add screen camera art, Snap and Paste buttons: keep as is
- Loading screen: keep, swap simulated wait for the real call
- Check screen fields: keep, swap in real data
- Prototype banner: keep style, change copy (see below)
- "couldn't read this" note: new, `.muted` style

## QA checkpoint
- Snap on iPhone Safari and one Android Chrome: Check screen fills
- Every field editable before save
- Unreadable field shows "couldn't read this"
- Airplane mode -> friendly error + Type it in, never blank
- 429 -> resting copy + Type it in
- No photo data in storage (check devtools Application tab)
- Side-by-side screenshot of the changed screen next to the live v1 screen
