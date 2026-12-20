import test from "node:test";
import assert from "node:assert/strict";
import { Drafts, exampleText } from "../src/ui/drafts.js";
import { invoiceExample, invoiceRewrite } from "../src/data/example.js";

const source = exampleText(invoiceExample);

test("an empty editor or select-only form has no analysis to pin", () => {
  const drafts = new Drafts();
  assert.equal(drafts.analyze("  \n", "agency-sprint"), false);
  drafts.edit({ headline: " ", offerType: "agency-sprint", priceCurrency: "EUR", priceCadence: "weekly" });
  drafts.saveBefore();
  assert.equal(drafts.current, null);
  assert.equal(drafts.before, null);
  assert.equal(drafts.comparison(), null);
});

test("a new paste replaces the demo and drops every field missing from the new offer", () => {
  const drafts = new Drafts();
  drafts.load(source, invoiceExample);
  drafts.edit({ ...drafts.current.submission, cta: "Start my trial" });
  const pasted = "Headline: Book a bicycle repair";
  assert.ok(drafts.pending(pasted));
  assert.equal(drafts.comparison(), null);
  assert.ok(drafts.analyze(pasted, "local-service"));
  assert.equal(drafts.pending(pasted), false);
  assert.equal(drafts.edited, false);
  const input = drafts.current.submission;
  assert.equal(input.headline, "Book a bicycle repair");
  assert.equal(input.offerType, "local-service");
  for (const key of ["icp", "subhead", "offer", "price", "priceCurrency", "priceCadence", "cta", "proof", "objection"]) {
    assert.equal(input[key], "", key);
  }
});

test("blank input and reanalyzing unchanged copy preserve manual corrections", () => {
  const drafts = new Drafts();
  drafts.analyze(source, invoiceExample.offerType);
  drafts.saveBefore();
  drafts.edit({ ...invoiceExample, price: " 25 ", cta: "Start my trial" });
  const corrected = structuredClone(drafts.current);
  assert.equal(corrected.submission.price, "25");
  assert.equal(drafts.pending(""), true);
  assert.equal(drafts.analyze("", invoiceExample.offerType), false);
  assert.deepEqual(drafts.current, corrected);
  const same = `  ${source}\n `;
  assert.equal(drafts.pending(same), false);
  assert.ok(drafts.analyze(same, invoiceExample.offerType));
  assert.deepEqual(drafts.current, corrected);
  assert.ok(drafts.edited);
  assert.deepEqual(drafts.before.submission, invoiceExample);
});

test("clearing all fields suspends comparison without destroying the saved draft", () => {
  const drafts = new Drafts();
  drafts.edit(invoiceExample);
  drafts.saveBefore();
  const baseline = structuredClone(drafts.before);
  drafts.edit(invoiceRewrite);
  assert.ok(drafts.comparison().delta > 0);
  drafts.edit({});
  drafts.saveBefore();
  assert.equal(drafts.current, null);
  assert.equal(drafts.comparison(), null);
  assert.deepEqual(drafts.before, baseline);
  drafts.edit({ headline: "A new headline" });
  assert.equal(drafts.comparison().before, baseline.score);
  assert.equal(drafts.current.submission.proof, "");
  assert.equal(drafts.current.submission.price, "");
});

test("the invoice walkthrough round-trips both versions and improves copy without changing evidence or price", () => {
  const drafts = new Drafts();
  drafts.analyze(source, invoiceExample.offerType);
  assert.deepEqual(drafts.current.submission, invoiceExample);
  drafts.saveBefore();
  const revised = exampleText(invoiceRewrite);
  assert.ok(drafts.pending(revised));
  drafts.analyze(revised, invoiceRewrite.offerType);
  assert.deepEqual(drafts.current.submission, invoiceRewrite);
  assert.deepEqual(drafts.before.submission, invoiceExample);
  for (const key of ["price", "priceCurrency", "priceCadence", "proof", "icp", "offerType", "objection"]) {
    assert.equal(invoiceExample[key], invoiceRewrite[key], key);
  }
  const diff = drafts.comparison();
  assert.ok(diff.delta > 0);
  assert.ok(diff.rows.find(row => row.id === "cta").delta > 0);
  for (const id of ["price-fit", "proof"]) {
    assert.equal(diff.rows.find(row => row.id === id).delta, 0);
  }
  drafts.saveBefore();
  assert.equal(drafts.comparison().delta, 0);
  assert.deepEqual(drafts.before.submission, invoiceRewrite);
});

test("structured-only edits use the selected billing terms and leave the prior price intact", () => {
  const drafts = new Drafts();
  const values = { offerType: "one-time-service", price: "49", priceCurrency: "EUR", priceCadence: "one-time-forever" };
  drafts.edit(values);
  drafts.saveBefore();
  Object.assign(values, { offerType: "browser-tool", price: "0", priceCurrency: "GBP", priceCadence: "monthly" });
  drafts.edit(values);
  assert.equal(drafts.before.submission.price, "49");
  assert.equal(drafts.before.submission.priceCadence, "one-time-forever");
  for (const [key, value] of Object.entries(values)) {
    assert.equal(drafts.current.submission[key], value, key);
  }
  assert.equal(drafts.comparison().after, drafts.current.score);
});

test("clearing all reviewed fields does not resurrect the previous offer on submit", () => {
  const drafts = new Drafts();
  drafts.load(source, invoiceExample);
  drafts.saveBefore();
  drafts.edit({});
  assert.equal(drafts.analyze(source, invoiceExample.offerType), false);
  assert.equal(drafts.current, null);
  assert.ok(drafts.analyze("Headline: Edited", invoiceExample.offerType));
  assert.equal(drafts.current.submission.headline, "Edited");
  assert.deepEqual(drafts.before.submission, invoiceExample);
});

test("reparsing any example preserves the score and free offers do not need billing terms", async () => {
  const { DEMO_PRESETS } = await import("../src/data/demo-presets.js");
  const { formatPriceSummary } = await import("../src/core/pricing.js");
  for (const { name, values } of DEMO_PRESETS) {
    const drafts = new Drafts();
    drafts.load(exampleText(values), values);
    drafts.saveBefore();
    drafts.analyze(exampleText(values) + "\n# ", values.offerType);
    assert.equal(drafts.comparison().delta, 0, name);
    if (values.price === "Free") {
      assert.equal(formatPriceSummary(drafts.current.submission), "Free");
      assert.deepEqual(drafts.current.missingFields, []);
      assert.deepEqual(drafts.current.submission, drafts.before.submission);
    }
  }
});

test("explaining plan limits in a rewrite does not change price fit or add a missing-price issue", () => {
  for (const [base, note, type, points] of [
    ["$49/month", " for 1-5 seats", "saas-subscription", 16],
    ["€1,500/month", " for 1–5 users", "saas-subscription", 2],
    ["€4,500 one-time", ", delivered in 7-10 days", "agency-sprint", 14],
    ["Free", " (no credit card required)", "free-lead-magnet", 8],
  ]) {
    const drafts = new Drafts();
    const text = exampleText(invoiceRewrite).replace(/^Price: .*$/m, "Price: " + base);
    drafts.analyze(text, type);
    drafts.saveBefore();
    drafts.analyze(text.replace(/^Price: .*$/m, "Price: " + base + note), type);
    const diff = drafts.comparison();
    const price = diff.rows.find(row => row.id === "price-fit");
    assert.deepEqual([price.before, price.after], [points, points], base);
    assert.equal(diff.delta, 0, base);
    assert.deepEqual(diff.added, [], base);
    assert.deepEqual(diff.resolved, [], base);
  }
});
