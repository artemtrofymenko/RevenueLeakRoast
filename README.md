# Revenue Leak Roast

[Try the live demo](https://revenueleakroast.netlify.app/)

Paste English landing page copy, find weak spots in the offer and compare two drafts. The [scoring rules](src/core/scoring.js) run in your browser with plain JavaScript. No account, API key or build step required.

![The invoice reminder example scores 64 out of 100. The review suggests stronger evidence, a more specific headline and a clearer deliverable.](docs/offer-review.jpg)

## Compare two drafts

1. Choose the offer type. Paste one offer into **Landing page copy** and select **Analyze offer**. Separate the sections with line breaks. Labels such as `Headline:`, `Price:`, `Proof:` and `CTA:` help the parser.
2. Open **Review individual fields** to check the inferred amount, currency and billing period. Correct any mistakes before saving the first draft.
3. Select **Save as Before**. Edit the copy, analyze it again and open **Before / After** to see how each category changed and which issues remain.

To try the built-in example, select **Invoice reminders**, open **Before / After** and choose **Try the example rewrite**. The [fictional invoice reminder service](src/data/example.js) keeps the same $19 monthly price and the same evidence in both versions.

| | Before | After |
| --- | --- | --- |
| Headline | Get paid faster | Follow up on overdue invoices without chasing every client |
| Call to action | Get started | Start my trial |
| Proof | 6/14 | 6/14 |
| **Overall clarity** | **64/100** | **87/100** |

The rewrite also explains when reminders go out and when they stop. It resolves four issues. Proof stays at 6/14 because “Used by 120 freelancers” leaves one question open. Did those freelancers get paid sooner?

## How to read the score

Open **Breakdown** to inspect each category. The same fields and offer type produce the same result.

| Category | Points | What the rules look for |
| --- | ---: | --- |
| Audience | 12 | A specific buyer and buying context |
| Headline | 12 | A concrete promise |
| Subhead | 10 | An explanation of how the offer works |
| Offer | 12 | What the buyer receives |
| Price fit | 16 | Amount, currency, billing period and supporting evidence |
| Proof | 14 | A number, context, timeframe or outcome |
| Call to action | 10 | An action with a clear next step |
| Objection | 8 | A buyer concern stated in enough detail to review |
| Differentiation | 6 | A specific feature or workflow |
| **Total** | **100** | |

Hostile wording costs points. A high price with weak evidence can cap the total. The breakdown lists these adjustments separately.

The checklist uses English phrases, text length and number patterns. It can miss relevant wording or misread a page with several pricing tiers. [Price thresholds and currency factors](src/data/rules.js) are fixed estimates. The app cannot verify claims, measure conversions or predict lost revenue.

## Privacy and exports

The browser loads static files. The app keeps drafts and comparisons in tab memory, with no analytics, remote inference or persistent storage. Reloading clears the comparison.

- **Copy report** includes the offer type and price. Review it before sharing.
- **Export card** creates a 1080 × 1350 PNG. The card and **Copy summary** omit the original text and prices.

## Run locally

From the repository root in PowerShell, use Node.js 24 for tests and Python 3 for the local server. No package installation is required.

```powershell
node --test
python -m http.server 4177 --bind 127.0.0.1
```

Open [http://127.0.0.1:4177](http://127.0.0.1:4177). Press Ctrl+C to stop the server.

## Verify a change

[CI](.github/workflows/ci.yml) checks JavaScript syntax and runs the test suite on pull requests and pushes to master. For a quick browser check, open [the layout test page](http://127.0.0.1:4177/tests/viewport.html) with the local server running.

- Switch between 375, 768 and 1366 px. The example comparison should improve by 23 points, with four resolved issues and no new ones.
- Use **Copy report** inside the test frame to exercise manual copying in browsers that enforce the clipboard policy. With **Disable JavaScript** selected, the submit button should be disabled and pressing Enter in a field should leave the URL unchanged.
- On the main page, test **Export card** and open the downloaded PNG. Check its dimensions and confirm that it omits the original copy and price.

## Code map

- [Parser](src/parsers/landing-page.js) extracts editable fields from plain text.
- [Core](src/core/) scores each field, ranks issues and compares drafts by stable identifiers.
- [Data](src/data/) contains phrase lists, pricing rules and fictional examples.
- [UI](src/ui/) manages drafts, formats reports and draws the share card with Canvas.
- [Tests](tests/) cover parsing, scoring, comparison, card layout and privacy safeguards using Node’s built-in test runner.

Created by [Artem Trofymenko](https://github.com/artemtrofymenko) with AI assistance. [MIT license](LICENSE).
