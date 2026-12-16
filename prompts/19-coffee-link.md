# Prompt 19: Coffee link

Branch: `coffee-link` from `main` (`3bb5a8f`). Rigor: Light.

## Scope
1. `index.html`: on the Home screen, below "Manage data", add a small muted text link `"Like Not Quite? Buy me a coffee"` to `https://buymeacoffee.com/earlgreyhot1701d` with `target="_blank"` and `rel="noopener noreferrer"`. Built with `h()` and `textContent`. No button styling, no icons, no external scripts or widgets. Home only (not on Add, Check, or Saved).
2. `README.md`: add the same link in the footer line next to `About`.
3. `docs/CHECKLIST.md`: add and tick `"Small Buy me a coffee link on Home + README (no payments in app)"` after QA passes.

## QA
- `npm test` passes (64 checks including `axe-core` with zero WCAG 2.2 AA violations).
- Link opens in a new tab (`target="_blank"`, `rel="noopener noreferrer"`), is Home-only, and both "Manage data" and the link are visible without clipping at 320px.
- GitHub Actions runs green on the PR.
- No Merry Shipmas log for this alone (fold into the next version's note).
