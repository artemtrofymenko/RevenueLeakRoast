import assert from "node:assert/strict";
import test from "node:test";

import { invoiceRewrite } from "../src/data/example.js";
import { analyzeSubmission } from "../src/scoring.js";

function review(proof, price = "499") {
  const analysis = analyzeSubmission({ ...invoiceRewrite, price, priceCurrency: "EUR", priceCadence: "monthly", proof });
  const points = analysis.scoreBreakdown.find(row => row.id === "proof").points;
  return { points, score: analysis.score, tags: analysis.tags };
}

test("zero paid and paying users give the same weak proof and price warning", () => {
  const reference = review("0 paying users in 3 months");
  assert.equal(reference.points, 2);
  assert.ok(reference.tags.includes("no-proof"));
  assert.ok(reference.tags.includes("price-value-mismatch"));
  assert.ok(!reference.tags.includes("credible-proof"));
  for (const count of ["0", "zero", "no", "0.00", "0,0"]) {
    assert.deepEqual(review(`${count} paid users in 3 months`), reference, count);
  }
});

test("a zero baseline is distinct from ending at zero paid users", () => {
  for (const proof of [
    "Increased from 0 paid users to 500 paid users in 3 months",
    "Increased from zero paid users to 500 paid users in 3 months",
    "Averaged 1.0 paid users in 3 months",
  ]) {
    assert.ok(review(proof).tags.includes("credible-proof"), proof);
  }
  assert.ok(review("Dropped from 500 paid users to 0 paid users in 3 months").tags.includes("no-proof"));
});

test("zero churn preserves an independently measured customer outcome", () => {
  const proof = "With 200 customers, reduced revenue loss by 40% last month.";
  const first = review(proof, "1500");
  assert.equal(first.points, 14);
  assert.ok(first.tags.includes("credible-proof"));
  assert.deepEqual(review(proof + " No customers churned.", "1500"), first);
});

test("negated calls and losses preserve usage without overriding actual zero adoption", () => {
  for (const [usage, extra] of [
    ["Used by 1,200 founders in 30 days", "no sales calls"],
    ["Used by 1,200 founders over 90 days", "zero clients lost"],
  ]) {
    const result = review(`${usage}, ${extra}`);
    assert.equal(result.points, 12);
    assert.ok(result.tags.includes("credible-proof"));
    assert.deepEqual(result, review(usage));
    assert.ok(review(`${usage}, ${extra}, 0 paid users`).tags.includes("no-proof"));
  }
  for (const proof of ["No sales last month", "Zero clients in 90 days", "Used by 0 customers, no sales calls"]) {
    assert.equal(review(proof).points, 2, proof);
  }
});

test("a time window alone adds no measured result to a negated count", () => {
  const alone = review("No sales calls");
  assert.ok(alone.tags.includes("no-proof"));
  for (const proof of [
    "No sales calls in the last 12 months",
    "In the last 12 months, no sales calls",
    "0 customers were lost in 90 days",
    "0 paid users churned last month",
  ]) {
    assert.deepEqual(review(proof), alone, proof);
  }
});

test("a measured result alongside a negated count still earns credit", () => {
  for (const proof of [
    "Used by 1,200 founders in the last 12 months",
    "Saved 15 days for customers last month",
  ]) {
    assert.ok(review(proof).tags.includes("credible-proof"), proof);
    assert.deepEqual(review(proof + ", no sales calls"), review(proof), proof);
  }
});
