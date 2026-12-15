# Not Quite: Launch and Feedback Plan (Phase 5)

Live URL: https://not-quite.vercel.app/
Repo: https://github.com/earlgreyhot1701D/not-quite

## 1. Who to reach

- **X (`@clewlabs`):** Short launch thread and voting-open reminder for followers.
- **dev.to post:** Build story covering the real-receipt reading (Nebius), cited policy lookup + quote check (OpenAI), and what broke along the way, with the live link.
- **People Shara asks directly:** Friends, family, and colleagues holding real holiday receipts who can test cold on their own phones (iPhone and Android).
- **Merry Shipmas gallery:** Builders and testers browsing the event gallery once it opens.

## 2. What to send

**For Merry Shipmas testers** (v5 `try_message`):

> https://not-quite.vercel.app/
> Try Not Quite. Can you check this change? “Return policy lookup is live: Not Quite searches the store's own site, shows the quote and link, checks it on the page, and handles holiday windows. Says so when it can't verify.”

**For friends, family, and X:**

> Got a gift or purchase that's not quite right? Snap or paste the receipt and Not Quite finds the store's return policy, shows where it found it, and sets your return deadline. No login, everything stays on your phone. https://not-quite.vercel.app/

Please describe what happened instead of sending receipt photos. Receipts carry names and card digits.

Ask three quick questions in reply:
1. Did it work on your phone?
2. What confused you, if anything?
3. Which store did you try?

## 3. When

- **Mon Dec 14 to Thu Dec 17:** Share with direct contacts, X, and dev.to. Collect feedback and fix where people get stuck.
- **Wed Dec 16, 9:00 AM PT:** Merry Shipmas gallery opens. Share the live link there and check incoming tester notes.
- **Fri Dec 18 (night):** Ship-by target. Stop feature work, verify the live flow, and submit in the Merry Shipmas app (final deadline: Sat Dec 19, 11:59 PM PT).
- **Sat Dec 19:** Voting opens. Post one honest reminder on `@clewlabs`.
- **Voting rule:** Never buy or fake votes. No vote-swapping, paid promotion, incentives, or duplicate accounts.

## 4. How feedback comes back and gets logged

Feedback arrives through direct messages/texts, X replies, dev.to comments, Merry Shipmas tester notes, and any in-app feedback link if added.

Every usable note gets added to `docs/FEEDBACK.md` using the existing format:
- Next `#N` heading with name/handle, date and time (PT), and app version tested.
- **Did it work?** / **What confused you?** / **One thing you loved:** (exact words when possible).
- **Status:** `open` while unaddressed, updated to `fixed in <version> (<commit link>)` once shipped.

When a fix lands, reply to the person who reported it with what changed.

## 5. What counts as stuck ("Fix where people get stuck")

Done line: a friend can snap or paste a receipt on their phone, check the fields and policy, save it, add the deadline to their calendar, and mark it Returned or Keeping it without help.

Fix right away if someone hits:
- **A blocker:** blank screen, crash, dead button, or an API/photo error that does not fall back to manual entry.
- **Repeated confusion:** two or more people miss the same button (like Add to calendar), misread a label, or pause unsure what to tap next.
- **Wrong or misleading data:** bad deadline math, a guessed date, or an unverified quote shown as verified.
- **Phone friction:** cut-off mobile layout, photo resize/upload failure, or calendar `.ics` / Google link failing on iOS or Android.

Do **not** build v2 stubs during Phase 5 (login/sync, export, per-item rules, policy caching, text reminders). Log those as open notes for after the hackathon.
