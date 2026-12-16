# Prompt 20: v8 Home Screen app, clean store names, Export CSV

Branch: `v8-home-export` from `main` (`573c7e7`). Rigor: Working.

## Scope
1. **Home Screen app:**
   - Add `manifest.webmanifest` (`name: "Not Quite."`, `short_name: "Not Quite"`, `start_url: "/"`, `display: "standalone"`, `theme_color` and `background_color` `#d8aa72`, icons `/icon-180.png` and `/icon-512.png`).
   - Link in `<head>` + add `mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, and `apple-mobile-web-app-title` (existing `apple-touch-icon` kept). No service worker.
2. **Clean store names (`lib/clean-store.js`):**
   - Pure function `cleanStoreName(name)`: only when the whole string is uppercase (`[A-Z]`, no `[a-z]`) and at least one word has 5+ letters, title-case every word of 4+ letters and leave words of 3 letters or fewer as-is.
   - Applied only to store names coming from a photo or paste read before Check so the user can still edit.
   - Unit script `scripts/check-clean-store.mjs` added to `npm test`.
3. **Export my list (`lib/export-csv.js` + Home `Manage data`):**
   - "Export my list (CSV)" button in Home's `Manage data`, shown only when real records exist.
   - Downloads `not-quite-returns-YYYY-MM-DD.csv` with columns `store,item,purchase_date,total,return_by,status,reminder_days`, excluding `sample*` records.
   - RFC 4180 quoting + formula-injection guard (prefix leading `=`, `+`, `-`, `@`, or `\t` with `'`). Read-only, never modifies `localStorage`.
   - `// STUB: import from CSV` comment with implementation notes (no import built).
4. **Smoke test & Docs:**
   - Add manifest + CSV export checks to `scripts/smoke-ui.mjs` (0 `axe-core` violations).
   - Update `README.md` (v8 in version history, test count, "Export to CSV; no import yet") and `docs/CHECKLIST.md`.
   - `api/`, `lib/deadline.js`, `lib/parse-text.js`, and `save()` stay untouched.
