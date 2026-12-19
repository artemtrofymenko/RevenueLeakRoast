import assert from "node:assert/strict";
import test from "node:test";
import { analyzeSubmission, normalizeSubmission } from "../src/scoring.js";
import { DEMO_PRESETS } from "../src/demo-presets.js";

test("the ledger sums to the displayed score across price bands, ceilings and the zero floor", () => {
  for (const { values } of DEMO_PRESETS) {
    for (const price of ["", "Free", "12,99", "5700", "999999"]) {
      const result = analyzeSubmission({ ...values, price });
      assert.equal(result.scoreBreakdown.reduce((sum, row) => sum + row.points, 0), result.score);
      assert.equal(result.scoreBreakdown.reduce((sum, row) => sum + row.max, 0), 100);
      assert.ok(result.score >= 0 && result.score <= result.scoreCeiling);
    }
  }
  const floor = analyzeSubmission({ headline: "idiot" });
  assert.equal(floor.score, 0);
  assert.equal(floor.scoreBreakdown.reduce((sum, row) => sum + row.points, 0), 0);
  assert.equal(analyzeSubmission({}).score, 0);
});

test("incomplete billing details do not silently become a one-off EUR purchase", () => {
  for (const input of [{ price: "99" }, { price: "99", priceCurrency: "USD" }, { price: "99", priceCadence: "weekly" }]) {
    assert.ok(analyzeSubmission(input).tags.includes("unclear-price"));
  }
  const x = normalizeSubmission({ offerType: "constructor", priceCurrency: "unknown", priceCadence: "bad" });
  assert.equal(x.offerType, "saas-subscription");
  assert.equal(x.priceCurrency, "");
  assert.equal(x.priceCadence, "");
});

test("an isolated brand name, length padding and meaningful CTA text have distinct signals", () => {
  const result = analyzeSubmission({ headline: "How to use ChatGPT", offer: "fast ".repeat(100),
    objection: "no ".repeat(40), cta: "Start my trial" });
  assert.ok(!result.tags.includes("ai-wrapper-risk"));
  assert.ok(result.tags.includes("thin-offer"));
  assert.ok(result.tags.includes("missing-objection"));
  assert.ok(result.tags.includes("strong-cta"));
});

test("the public share summary omits even derived price information", async () => {
  const { buildShareText } = await import("../src/scoring.js");
  const result = analyzeSubmission({ price: "234567", priceCurrency: "EUR", priceCadence: "monthly" });
  assert.doesNotMatch(buildShareText(result), /EUR|234,?567/);
});

test("an explicit zero baseline can still have a positive measured outcome", () => {
  const growth = analyzeSubmission({ proof: "Increased from 0 customers to 500 customers in 3 months" });
  const loss = analyzeSubmission({ proof: "Dropped from 500 customers to 0 customers last month" });
  assert.ok(growth.tags.includes("credible-proof"));
  assert.ok(loss.tags.includes("no-proof"));
});
