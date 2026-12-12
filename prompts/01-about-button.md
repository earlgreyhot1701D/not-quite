# 01 · About button

Read `prompts/README.md` first and follow its staged flow and guardrails. Do Stage 1 to 3, then STOP and wait for `APPROVED`.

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

## QA checkpoint (report PASS/FAIL on each)
- About link visible on Home on phone width and in the desktop phone frame
- Opens clewlabs.org in a new tab with noopener noreferrer
- No `innerHTML` added
- Nothing else on the page moved (compare before/after screenshot)
