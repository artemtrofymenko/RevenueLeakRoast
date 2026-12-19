import test from "node:test";
import assert from "node:assert/strict";
import { compareAnalyses, formatComparison } from "../src/core/comparison.js";
import { analyzeSubmission } from "../src/scoring.js";

test("identical analyses have zero changes, even when some issues remain", () => {
  const original = analyzeSubmission({ cta: "Learn more" });
  const result = compareAnalyses(original, original);
  assert.equal(result.before, original.score);
  assert.equal(result.after, original.score);
  assert.equal(result.delta, 0);
  assert.equal(result.rows.length, original.scoreBreakdown.length);
  assert.ok(result.rows.every(row => row.delta === 0));
  assert.deepEqual(result.resolved, []);
  assert.deepEqual(result.added, []);
  assert.match(formatComparison(result), /Resolved issues \(0\): None/);
});

test("reordering dimensions, removing a cap and adding a tone penalty keep the total accurate", () => {
  const proof = { id: "proof", label: "Proof", points: 12, max: 14 };
  const price = { id: "price-fit", label: "Price fit", points: 10, max: 16 };
  const cap = { id: "critical-cap", label: "Critical cap", points: -4, max: 0 };
  const tone = { id: "tone-risk", label: "Tone risk", points: -12, max: 0 };
  const original = { score: 18, scoreBreakdown: [proof, price, cap], issues: [] };
  const updated = { score: 14, scoreBreakdown: [tone, { ...price, points: 14 }, proof], issues: [] };
  const diff = compareAnalyses(original, updated);
  assert.deepEqual(diff.rows, [
    { id: "proof", label: "Proof", max: 14, before: 12, after: 12, delta: 0 },
    { id: "price-fit", label: "Price fit", max: 16, before: 10, after: 14, delta: 4 },
    { id: "critical-cap", label: "Critical cap", max: 0, before: -4, after: 0, delta: 4 },
    { id: "tone-risk", label: "Tone risk", max: 0, before: 0, after: -12, delta: -12 },
  ]);
  assert.equal(diff.delta, -4);
  assert.equal(diff.rows.reduce((total, row) => total + row.delta, 0), diff.delta);
  const text = formatComparison(diff);
  assert.match(text, /Score: 18\/100 → 14\/100 \(-4\)/);
  assert.match(text, /Critical cap: -4 → 0 \(\+4\)/);
  assert.doesNotMatch(text, /\/0\b/);
});

test("issue identity is independent of evidence, severity or a shared dimension", () => {
  const persistent = { id: "weak-cta", dimension: "CTA", severity: "low" };
  const gone = { id: "missing-price", dimension: "Price", evidence: "PRIVATE OLD" };
  const fresh = { id: "unclear-price", dimension: "Price", evidence: "PRIVATE NEW" };
  const original = { score: 12, issues: [persistent, gone], scoreBreakdown: [] };
  const updated = {
    score: 16,
    issues: [fresh, { ...persistent, severity: "high", evidence: "PRIVATE CHANGE" }],
    scoreBreakdown: [{ id: "proof", label: "Proof", max: 14, points: 4, detail: "PRIVATE DETAIL" }],
  };
  const diff = compareAnalyses(original, updated);
  assert.equal(diff.resolved.length, 1);
  assert.equal(diff.added.length, 1);
  assert.equal(diff.resolved[0], gone);
  assert.equal(diff.added[0], fresh);
  const text = formatComparison(diff);
  assert.match(text, /Resolved issues \(1\): Price/);
  assert.match(text, /New issues \(1\): Price/);
  assert.doesNotMatch(text, /PRIVATE/);
});

test("editing a real draft leaves the baseline intact and emits an aggregate report", () => {
  const original = analyzeSubmission({ headline: "Private-Example-Product", price: "" });
  const snapshot = structuredClone(original);
  const updated = analyzeSubmission({
    ...original.submission,
    price: "29",
    priceCurrency: "EUR",
    priceCadence: "monthly",
  });
  const diff = compareAnalyses(original, updated);
  assert.deepEqual(original, snapshot);
  assert.ok(diff.delta > 0);
  assert.equal(diff.delta, updated.score - original.score);
  assert.ok(diff.resolved.some(issue => issue.id === "missing-price"));
  assert.doesNotMatch(formatComparison(diff), /Private-Example-Product|29 EUR/);
});
