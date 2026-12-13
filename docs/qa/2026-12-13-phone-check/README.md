# Phone check, v1 (before), Dec 13, 2026

Shara's Block C reality check on an Android phone (Chrome), on the live v1 at not-quite.vercel.app. These are the "before" shots for the paste fix. Email address redacted in shot 5.

| Shot | What it shows |
|---|---|
| 1-paste-one-line.jpg | One line typed: `Zappos, Nike Shoes, 12/13/26, $44.96`. The placeholder hint ("Store, item, purchase date and total") disappears as soon as you type, so you have to remember the order. |
| 2-check-it-not-split.jpg | Check it: the whole line lands in Store. Item and Total are empty. The demo policy card then reads "from Zappos, Nike Shoes, 12/13/26, $44.96's site". |
| 3-check-it-fixed-by-hand.jpg | Every field retyped by hand. The user enters everything twice. |
| 4-saved.jpg | Saved, Return by Jan 12. Works. |
| 5-calendar-event.jpg | The calendar file opens as an all-day event on Sat Jan 9 (3 days before the deadline), titled "Return reminder: Nike Shoes", with the alert at 12:00 AM on the day. Works, but a midnight alert is easy to miss. |

Findings are logged as note #5 in `docs/FEEDBACK.md`.
