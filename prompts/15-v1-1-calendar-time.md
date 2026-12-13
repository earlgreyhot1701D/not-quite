# 15 · v1.1: calendar reminder at 9:00 AM, not 12:00 AM (P12, runs with 03 and 14)

Read `prompts/README.md` first and follow its staged flow and guardrails. Send ONE reply with pre-check, risks (with risk level), numbered suggestions, and proposal, then STOP and wait for `APPROVED`. DO NOT refactor other code. End with a recap I can paste back.

**Rigor tier:** Working.
**Checklist line:** P12, proposed Dec 13. Shara's `APPROVED` on this block moves it into Phase 2.
**Feedback:** `docs/FEEDBACK.md` #5 (calendar alert fired at 12:00 AM). Screenshot: `docs/qa/2026-12-13-phone-check/5-calendar-event.jpg`.

## Root cause (Claude read the code, Dec 13)
`calendar(r)` in `index.html` writes an all-day event (`DTSTART;VALUE=DATE`) with `TRIGGER:PT0M`. For an all-day event the alarm is relative to local midnight, so it fires at 12:00 AM.

## Stage 1 pre-check: read
- `index.html` `calendar(r)` and the Google Calendar link, if there is one. Tell me what each does today.

## Scope
- MUST: the reminder alert fires at 9:00 AM local time on the reminder day. Smallest change, for example `TRIGGER:PT9H` on the all-day event. Say in the pre-check whether you recommend that or a timed 9:00 AM event, and why, with risk level.
- MUST: the event still lands on the right day, and "Return by" text is unchanged.
- MUST: if the reminder day is today and 9:00 AM has passed, the alert must not be silently lost. Propose the simplest fix.
- NEVER: time zone libraries, new dependencies, or a time picker (STUB comment only).
- Allowed files: `index.html` (`calendar(r)` only), `docs/FEEDBACK.md` (status line).

## After implementing
Update `docs/FEEDBACK.md` #5 calendar item: `Status: fixed in v1.1 (<commit link>)`.

## QA checkpoint
- Downloaded .ics opens on Android Google Calendar with the alert at 9:00 AM (Shara checks on her phone; agent checks the file text)
- Event date matches the reminder day for 1, 3 and 7 days before
- Reminder day already today: behavior matches what was approved
- No other calendar fields changed (diff shows only the trigger lines)
