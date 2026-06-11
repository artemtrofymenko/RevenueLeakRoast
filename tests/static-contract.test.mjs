import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const fullPath = join(dir, entry.name);
      return entry.isDirectory() ? listFiles(fullPath) : fullPath;
    }),
  );

  return files.flat();
}

test("app source does not persist pasted text or send it over the network", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const files = (await listFiles(join(root, "src"))).filter((file) => /\.(js|css|html)$/.test(file));
  const source = (await Promise.all(files.map((file) => readFile(file, "utf8")))).join("\n");

  const forbiddenPatterns = [
    /\blocalStorage\b/,
    /\bsessionStorage\b/,
    /\bindexedDB\b/,
    /\bdocument\.cookie\b/,
    /\bfetch\s*\(/,
    /\bXMLHttpRequest\b/,
    /\bsendBeacon\b/,
    /\baxios\b/,
    /\banalytics\b/i,
  ];

  for (const pattern of forbiddenPatterns) {
    assert.doesNotMatch(source, pattern);
  }
});

test("index.html is static and does not load third-party scripts", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const html = await readFile(join(root, "index.html"), "utf8");

  assert.match(html, /<script type="module" src="\.\/src\/app\.js"><\/script>/);
  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(html, /<script[^>]+src=["'](?!\.\/src\/app\.js)/);
});

test("diagnostic workspace layout keeps form compact and result payoff first", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const html = await readFile(join(root, "index.html"), "utf8");

  const expectedHooks = [
    "data-workspace-header",
    "data-input-panel",
    "data-whole-page-paste",
    "data-quick-start",
    "data-result-panel",
    "data-score-summary",
    "data-top-issue",
    "data-live-card-preview",
    "data-score-breakdown",
    "data-leak-list",
    "data-fix-list",
    "data-rewrite-suggestions",
    "data-paid-offer",
    "data-pack-request",
    "data-share-card",
  ];

  for (const hook of expectedHooks) {
    assert.match(html, new RegExp(`\\b${hook}\\b`));
  }

  assert.match(html, /class="app-shell diagnostic-workspace"/);
  assert.match(html, /Audience/);
  assert.match(html, /Offer/);
  assert.match(html, /Conversion proof/);

  assert.ok(
    html.indexOf("data-fix-list") < html.indexOf("data-paid-offer"),
    "paid offer should appear after practical fixes",
  );
  assert.ok(
    html.indexOf("data-paid-offer") < html.indexOf("data-share-card"),
    "share card should be secondary to the paid offer CTA",
  );
});

test("share text stays privacy-safe and does not include pasted submission fields", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const appSource = await readFile(join(root, "src", "app.js"), "utf8");

  const shareHandlerStart = appSource.indexOf('shareButton.addEventListener("click"');
  assert.notEqual(shareHandlerStart, -1);
  const shareHandler = appSource.slice(shareHandlerStart, appSource.indexOf("});", shareHandlerStart) + 3);

  assert.match(appSource, /function buildShareText\(analysis\)/);
  assert.match(appSource, /analysis\.score/);
  assert.match(appSource, /analysis\.roast/);
  assert.match(shareHandler, /buildShareText\(currentAnalysis\)/);
  assert.match(shareHandler, /navigator\.clipboard\.writeText/);
  assert.doesNotMatch(shareHandler, /currentAnalysis\.submission/);
  assert.doesNotMatch(shareHandler, /copyReport\.value/);
  assert.doesNotMatch(shareHandler, /getFormSubmission/);
  assert.doesNotMatch(appSource, /window\.open/);
  assert.doesNotMatch(appSource, /twitter\.com|intent\/tweet/);
});

test("conversion handoff surfaces the card preview and manual pack request", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const html = await readFile(join(root, "index.html"), "utf8");

  assert.match(html, /data-quick-start/);
  assert.match(html, /Paste these 5 bits/);
  assert.match(html, /data-live-card-preview/);
  assert.match(html, /Copy pack request/);
  assert.match(html, /Get the 49 EUR teardown/);
  assert.match(html, /Copy share text/);
  assert.ok(
    html.indexOf("data-live-card-preview") < html.indexOf("data-score-breakdown"),
    "share card preview should be visible before detailed diagnostic sections",
  );
  assert.ok(
    html.indexOf("data-pack-request") < html.indexOf("data-share-card"),
    "manual pack request should be primary and export tools secondary",
  );
});

test("paste inference and per-item copy controls are wired in static source", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const html = await readFile(join(root, "index.html"), "utf8");
  const appSource = await readFile(join(root, "src", "app.js"), "utf8");

  assert.match(html, /data-whole-page-paste/);
  assert.match(html, /name="landingPaste"/);
  assert.match(html, /id="inferButton"/);
  assert.match(html, /Infer fields/);
  assert.match(html, /data-top-issue/);
  assert.match(appSource, /inferLandingPageFields/);
  assert.match(appSource, /getTopIssueBadge/);
  assert.match(appSource, /resetFormValues\(\)/);
  assert.match(appSource, /resetFormValues\(\);\s*setFormValues\(inferred\);/);
  assert.match(appSource, /createCopyButton/);
  assert.match(appSource, /data-copy-kind/);
  assert.match(appSource, /copyReport\.value = packRequest/);
});

test("manual launch experiment log tracks learning without analytics", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const log = await readFile(join(root, "launch", "experiment-log.md"), "utf8");

  assert.match(log, /Manual Launch Experiment Log/);
  assert.match(log, /No analytics/);
  assert.match(log, /\| Date \| Channel \|/);
  assert.match(log, /pack requests/i);
});

test("manual fulfillment and phrase tuning templates exist", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const fulfillment = await readFile(join(root, "launch", "fulfillment-template.md"), "utf8");
  const tuning = await readFile(join(root, "launch", "phrase-bank-tuning.md"), "utf8");

  assert.match(fulfillment, /49 EUR Revenue Leak Pack Fulfillment Template/);
  assert.match(fulfillment, /5 rewritten headline\/CTA options/);
  assert.match(fulfillment, /No upload/);
  assert.match(tuning, /Phrase Bank Tuning Notes/);
  assert.match(tuning, /3-5 real uses/);
  assert.match(tuning, /painfully true/i);
});

test("price section separates amount from billing cadence", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const html = await readFile(join(root, "index.html"), "utf8");

  assert.match(html, /name="price"/);
  assert.match(html, /name="offerType"/);
  assert.match(html, /value="saas-subscription">SaaS subscription/);
  assert.match(html, /value="one-time-service">One-time service/);
  assert.match(html, /value="agency-sprint">Agency sprint/);
  assert.match(html, /value="course-coaching">Course \/ coaching/);
  assert.match(html, /value="free-lead-magnet">Free lead magnet/);
  assert.match(html, /value="enterprise-sales-led">Enterprise \/ sales-led/);
  assert.match(html, /value="local-service">Local service/);
  assert.match(html, /value="ecommerce-product">Ecommerce product/);
  assert.match(html, /value="browser-tool">Browser tool \/ extension/);
  assert.match(html, /name="priceCurrency"/);
  assert.match(html, /name="priceCadence"/);
  assert.match(html, /value="USD">USD/);
  assert.match(html, /value="EUR">EUR/);
  assert.match(html, /value="GBP">GBP/);
  assert.match(html, /value="JPY">JPY/);
  assert.match(html, /value="CNY">CNY/);
  assert.match(html, /value="AUD">AUD/);
  assert.match(html, /value="CAD">CAD/);
  assert.match(html, /value="CHF">CHF/);
  assert.match(html, /value="HKD">HKD/);
  assert.match(html, /value="SGD">SGD/);
  assert.match(html, /value="weekly">Weekly/);
  assert.match(html, /value="monthly">Monthly/);
  assert.match(html, /value="quarterly">Quarterly/);
  assert.match(html, /value="yearly">Yearly/);
  assert.match(html, /value="one-time-forever">One-time \/ forever/);
});

test("app recalculates the diagnostic as form fields change", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const appSource = await readFile(join(root, "src", "app.js"), "utf8");

  assert.match(appSource, /function updateFromForm\(/);
  assert.match(appSource, /form\.addEventListener\("input", updateFromForm\)/);
  assert.match(appSource, /form\.addEventListener\("change", updateFromForm\)/);
});

test("app renders the deterministic score breakdown", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const appSource = await readFile(join(root, "src", "app.js"), "utf8");

  assert.match(appSource, /scoreBreakdownList/);
  assert.match(appSource, /analysis\.scoreBreakdown/);
});

test("app renders deterministic rewrite suggestions", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const appSource = await readFile(join(root, "src", "app.js"), "utf8");

  assert.match(appSource, /rewriteSuggestionsList/);
  assert.match(appSource, /analysis\.rewriteSuggestions/);
});

test("card renderer includes fixes and the pre-ads positioning line", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const cardSource = await readFile(join(root, "src", "card.js"), "utf8");

  assert.match(cardSource, /FIX BEFORE ADS/);
  assert.match(cardSource, /analysis\.fixes/);
  assert.match(cardSource, /1080/);
  assert.match(cardSource, /1350/);
});
