# Revenue Leak Roast

**Try it:** [revenueleakroast.netlify.app](https://revenueleakroast.netlify.app)

Paste an offer or a landing page and get a leak score for its pricing, call to action, proof and objection handling, with a concrete fix for each weak spot. The scoring is deterministic: the same text always gets the same score, so a change you make shows up as a change in the result. Nothing you paste is stored or sent anywhere; the whole tool is static files in your browser.

A small experiment by [Artem Trofymenko](https://github.com/artemtrofymenko) in rule-based diagnostics, built with AI assistance and covered by contract tests that keep it free of network calls and storage.

## For developers

Paste-only browser MVP for finding weak spots in offer, pricing, CTA, proof, and objection handling.

### Scope

- Static files only.
- No backend, auth, database, analytics, crawler, screenshot service, AI runtime, or payment runtime.
- No storage for pasted text: no localStorage, sessionStorage, IndexedDB, cookies, or remote persistence.
- No new dependencies.

### Files

- `index.html` - app shell.
- `src/app.js` - UI state, demo presets, and button handlers.
- `src/scoring.js` - scoring, report generation, and submission normalization.
- `src/landing-page-parser.js` - deterministic whole-page paste inference.
- `src/phrase-bank.js` - curated leak bullets and roast one-liners.
- `src/demo-presets.js` - demo examples.
- `src/card.js` - native Canvas card renderer and PNG download.
- `src/styles.css` - responsive app styling.
- `tests/scoring.test.mjs` - scoring and report contract tests.
- `tests/static-contract.test.mjs` - no-storage, no-network, static HTML contract tests.

### Run Tests

```powershell
node --test tests/scoring.test.mjs tests/static-contract.test.mjs
```

### Local Preview

Use any static server from this folder. Do not install a package just to preview.

```powershell
python -m http.server 4177
```

Then open:

```text
http://127.0.0.1:4177
```

