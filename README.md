# Revenue Leak Roast

Paste-only browser MVP for finding weak spots in offer, pricing, CTA, proof, and objection handling.

Positioning: "Paste your offer. Get a painfully specific Revenue Leak Score. Fix the leaks before you buy ads."

## Scope

- Static files only.
- No backend, auth, database, analytics, crawler, screenshot service, AI runtime, or payment runtime.
- No storage for pasted text: no localStorage, sessionStorage, IndexedDB, cookies, or remote persistence.
- No new dependencies.

## Files

- `index.html` - app shell.
- `src/app.js` - UI state, demo presets, and button handlers.
- `src/scoring.js` - scoring, report generation, and submission normalization.
- `src/landing-page-parser.js` - deterministic whole-page paste inference.
- `src/phrase-bank.js` - curated leak bullets and roast one-liners.
- `src/demo-presets.js` - launch-audience demo examples.
- `src/card.js` - native Canvas card renderer and PNG download.
- `src/styles.css` - responsive app styling.
- `tests/scoring.test.mjs` - scoring and report contract tests.
- `tests/static-contract.test.mjs` - no-storage, no-network, static HTML contract tests.
- `launch/launch-posts.md` - X posts and DM scripts.
- `launch/revenue-leak-pack.md` - first paid offer contents.
- `launch/experiment-log.md` - manual launch learning loop without analytics.
- `launch/fulfillment-template.md` - manual delivery template for the 49 EUR pack.
- `launch/phrase-bank-tuning.md` - real-use notes for improving roast/fix lines.

## Run Tests

```powershell
node --test tests/scoring.test.mjs tests/static-contract.test.mjs
```

## Local Preview

Use any static server from this folder. Do not install a package just to preview.

```powershell
python -m http.server 4177
```

Then open:

```text
http://127.0.0.1:4177
```

## Launch Rule

Ship the static MVP first. If 72 hours after launch produce no paid orders, buyer-intent replies, or organic shares, do not add backend or AI runtime. Change offer/copy or pivot to Launch Post Autopsy on the same scoring/card engine.

Track launch signals manually in `launch/experiment-log.md`. Keep checkout and delivery manual until the 49 EUR pack gets real demand.
