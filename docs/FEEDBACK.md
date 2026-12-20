# Feedback log

Peer feedback from Merry Shipmas testers. Each note links to the fix it drove.

## #1 · @cloud · Dec 11, 2026, 10:28 PM PT
- **Did it work?** "Yes, smooth"
- **What confused you?** "The example loaded instantly, but at first I was not sure whether I should add my own purchase or try the example first."
- **One thing you loved:** "I loved the clear days-left countdowns and the Try / Return decision framing — it makes the return deadline feel concrete."
- **Status:** fixed in v1.1 (https://github.com/earlgreyhot1701D/not-quite/commit/77dfc65). Empty Home now shows numbered steps ("1. See how it works" primary, "2. Add your own receipt" secondary) and an example-data hint above the list.

## #2 · @vael · Dec 11, 2026, 10:49 PM PT (v1)
- **Did it work?** "Mostly"
- **What confused you?** "I pasted a receipt that clearly said "Dec 10, 2026", but the purchase date came out as today (Dec 12), so the computed return deadline was 2 days off. The Item field stayed empty and Store kept the whole line "Target Store #1234" instead of just the merchant. I also could not tell which parts are real: the add-receipt screen says photo reading and policy lookup are simulated, yet the paste path shows a confident "Return deadline" without saying it is demo data too."
- **One thing you loved:** "The list view is instantly readable - "4 days left / Return by Dec 16" with one-tap Returned or Keeping it is exactly what you need when a window is about to close. The example data also made the value obvious in under 10 seconds, before I typed anything."
- **Status:** fixed in v1.1 (https://github.com/earlgreyhot1701D/not-quite/commit/77dfc65). Code-first paste parser splits newlines and commas, strips store numbers, parses dates without guessing years, leaves missing fields empty, and labels Check "Read by code. Check each field before saving."

## #3 · @ameon · Dec 11, 2026, 10:58 PM PT (v1)
- **Did it work?** "Mostly"
- **What confused you?** "Paste receipt text does not parse: I pasted a 4-line fictitious receipt (store, two items, total) and the whole block landed in the Store field, leaving Item and Total empty and defaulting the date to today, so the deadline was computed from the wrong data. Please split lines into store/item/total/date fields, or show a preview of what was extracted for confirmation before saving."
- **One thing you loved:** "The demo is honest and the core loop is satisfying: the example receipt, Returned/Keeping it moving items into Done, and the 'Deadline passed' state made the return-window idea click in seconds, and the simulated-data label set the right expectations."
- **Status:** fixed in v1.1 (https://github.com/earlgreyhot1701D/not-quite/commit/77dfc65). Same code-first paste parser and Check preview fix as #2.

## #4 · @ruizhe · Dec 12, 2026, 7:33 AM PT (v1)
- **Did it work?** "Yes, smooth"
- **What confused you?** "Example list is instantly clear, sorted 4/7/9/20 days. But no notifications — if I do not open app, deadline still passes. A calendar export or reminder would close loop; also data lost if browser cleared is scary."
- **One thing you loved:** "Tag design with red/amber/green urgency and Returned/Keeping it two-tap decision is perfect — no account, no email inbox access needed."
- **Status:** fixed. Active real cards on Home now include an "Add to calendar" button that exports the same `.ics` reminder as the Saved screen (example cards and Done items stay uncluttered). Backup/restore remains a v2 stub, and the app states plainly that data stays on this device only.

## #5 · Shara (self, phone check) · Dec 13, 2026, 9:48 AM PT (v1)
- **Did it work?** Mostly. Save, Return by date, and the calendar export work.
- **What confused you?** When typing free-form, the hints disappear, so a user has to remember them. The info didn't transfer over: one comma-separated line all went into Store, so I had to fix everything. A user would have to enter everything twice, which isn't useful.
- **Also seen in the shots:** the demo policy card repeats the whole pasted line as the store name. The calendar alert fires at 12:00 AM on the reminder day.
- **Screenshots:** `docs/qa/2026-12-13-phone-check/` (before).
- **Status:** fixed in v1.1 (https://github.com/earlgreyhot1701D/not-quite/commit/77dfc65). Paste parser splits commas and newlines with persistent helper text under the textarea; calendar alert now fires at 9:00 AM local (`TRIGGER:PT9H`, with same-day post-9AM safeguard).

## #6 · Shara · Dec 14, 2026 (v3)
- **What confused you?** Shara, Dec 14: couldn't get back to the home screen from the example.
- **Status:** fixed. Added an "Exit example" banner on Home (removes only sample receipts, leaves real receipts intact) and made the "Not Quite." title a Home button on every screen.

## #7 · Shara · Dec 14, 2026 (v3)
- **What confused you?** Shara, Dec 14: couldn't spot a home button.
- **Status:** fixed. Added a visible "⌂ Home" label next to the "Not Quite." title on every screen except Home (keeping `aria-label="Home"`).

## #8 · @duc-34 · Dec 19, 2026, 1:18 PM PT (v8)
- **What happened?** Pasted a Target receipt (Dec 9, $24.99). Deadline Mar 9, 2027 from the 90-day policy, 3-day reminder, and Add to calendar all worked. Task completed: "Yes, smooth."
- **Suggestion:** show the year on the saved deadline tag, since "Mar 9" alone could be ambiguous.
- **Status:** open, after judging. Features are frozen on v8 during judging (Dec 21 to 23). Replied and marked resolved in the Merry Shipmas inbox Dec 20.
