# 01 · About button

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Working.
**Checklist line:** About button -> clewlabs.org (standing rule).

## Goal
Add a small, always-visible "About" link on the Home screen that opens https://clewlabs.org.

## Stage 1 pre-check: read
- `index.html` (find `render()`, the Home `foot` area, the `h()` helper, and the header)
- `docs/BUILD-PLAN.md` Block A

## Scope
- MUST: one link, text "About", in the Home footer area (or header, your suggestion), `target="_blank" rel="noopener noreferrer"`, built with `h()`.
- MUST: looks like the existing small/link buttons. Works inside the desktop phone frame.
- NEVER: a modal, a new screen, new colors.
- Allowed file: `index.html` only, smallest possible edit.

## Mock-to-build map (live v1 is the look)
- Home header, list, footer, Manage data: keep as is
- About link: new, styled like the existing small link button

## QA checkpoint (report PASS/FAIL on each)
- About link visible on Home on phone width and in the desktop phone frame
- Opens clewlabs.org in a new tab with noopener noreferrer
- No `innerHTML` added
- Nothing else on the page moved (compare before/after screenshot)
- Side-by-side screenshot of the changed screen next to the live v1 screen
