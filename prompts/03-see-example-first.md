# 03 · "See an example first" (Phase 2 fix, logs as v1.1)

Read `prompts/README.md` first and follow its staged flow and guardrails. Do Stage 1 to 3, then STOP and wait for `APPROVED`.

**Checklist line:** Ship 1 fix: "See an example first", linked to note.
**Feedback:** `docs/FEEDBACK.md` #1: "at first I was not sure whether I should add my own purchase or try the example first."

## Goal
Make the empty Home screen say what to do first. Copy and layout only.

## Stage 1 pre-check: read
- `index.html` `render()` Home branch: the hero tag with "See an example", the `foot` with `addButton()`, and the `samples` action
- `docs/FEEDBACK.md`

## Scope
- MUST: empty Home shows two numbered steps in order: "1. See how it works" (primary, loads the example) and "2. Add your own receipt" (secondary). One primary button only.
- MUST: after the example loads, show one muted line above the list: "This is example data. Clear it in Manage data, then add your own." Hide the line once no `sample*` records remain.
- MUST: keep the existing `samples` action and `addButton()` behavior.
- NEVER: new screens, tours, or popups.
- Allowed files: `index.html` (Home branch only), `docs/FEEDBACK.md` (status line).

## After implementing
Update `docs/FEEDBACK.md` #1: `Status: fixed in v1.1 (<commit link>)`. Tell Shara to log v1.1 in the app linked to feedback #1.

## QA checkpoint
- Empty Home: step 1 then step 2, one primary button
- Example loaded: hint line shows; cleared: hint gone
- Add receipt still works from both empty and full Home
- FEEDBACK.md updated with commit link
