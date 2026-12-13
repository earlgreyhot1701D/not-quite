# Feedback log

Peer feedback from Merry Shipmas testers. Each note links to the fix it drove.

## #1 · @cloud · Dec 11, 2026, 10:28 PM PT
- **Did it work?** "Yes, smooth"
- **What confused you?** "The example loaded instantly, but at first I was not sure whether I should add my own purchase or try the example first."
- **One thing you loved:** "I loved the clear days-left countdowns and the Try / Return decision framing — it makes the return deadline feel concrete."
- **Status:** open. Candidate fix: make the empty screen's order obvious (one clear first step).

## #2 · @vael · Dec 11, 2026, 10:49 PM PT (v1)
- **Did it work?** "Mostly"
- **What confused you?** "I pasted a receipt that clearly said "Dec 10, 2026", but the purchase date came out as today (Dec 12), so the computed return deadline was 2 days off. The Item field stayed empty and Store kept the whole line "Target Store #1234" instead of just the merchant. I also could not tell which parts are real: the add-receipt screen says photo reading and policy lookup are simulated, yet the paste path shows a confident "Return deadline" without saying it is demo data too."
- **One thing you loved:** "The list view is instantly readable - "4 days left / Return by Dec 16" with one-tap Returned or Keeping it is exactly what you need when a window is about to close. The example data also made the value obvious in under 10 seconds, before I typed anything."
- **Status:** open. Real bug in v1 paste parsing (date, item, store). Candidate fix: code-first paste parsing plus a check-before-save preview and an honest label on the paste result.

## #3 · @ameon · Dec 11, 2026, 10:58 PM PT (v1)
- **Did it work?** "Mostly"
- **What confused you?** "Paste receipt text does not parse: I pasted a 4-line fictitious receipt (store, two items, total) and the whole block landed in the Store field, leaving Item and Total empty and defaulting the date to today, so the deadline was computed from the wrong data. Please split lines into store/item/total/date fields, or show a preview of what was extracted for confirmation before saving."
- **One thing you loved:** "The demo is honest and the core loop is satisfying: the example receipt, Returned/Keeping it moving items into Done, and the 'Deadline passed' state made the return-window idea click in seconds, and the simulated-data label set the right expectations."
- **Status:** open. Same bug as #2. Same candidate fix.

## #4 · @ruizhe · Dec 12, 2026, 7:33 AM PT (v1)
- **Did it work?** "Yes, smooth"
- **What confused you?** "Example list is instantly clear, sorted 4/7/9/20 days. But no notifications — if I do not open app, deadline still passes. A calendar export or reminder would close loop; also data lost if browser cleared is scary."
- **One thing you loved:** "Tag design with red/amber/green urgency and Returned/Keeping it two-tap decision is perfect — no account, no email inbox access needed."
- **Status:** open. v1 already has a calendar export, but only right after saving a receipt, so it was missed. Candidate fixes: an Add to calendar button on every card, and a backup/restore file (or an honest storage line) for the data-loss worry.

## #5 · Shara (self, phone check) · Dec 13, 2026, 9:48 AM PT (v1)
- **Did it work?** Mostly. Save, Return by date, and the calendar export work.
- **What confused you?** When typing free-form, the hints disappear, so a user has to remember them. The info didn't transfer over: one comma-separated line all went into Store, so I had to fix everything. A user would have to enter everything twice, which isn't useful.
- **Also seen in the shots:** the demo policy card repeats the whole pasted line as the store name. The calendar alert fires at 12:00 AM on the reminder day.
- **Screenshots:** `docs/qa/2026-12-13-phone-check/` (before).
- **Status:** open. Same paste bug as notes #2 and #3, now confirmed on a real phone with a comma-separated line. Candidate fix: proposed line P8 (code-first paste parsing that also splits on commas, plus a check-before-save preview), and hints that stay visible while typing.
