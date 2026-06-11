import test from "node:test";
import assert from "node:assert/strict";

import {
  FIELD_KEYS,
  analyzeSubmission,
  buildPackRequest,
  buildCopyReport,
  getTopIssueBadge,
  normalizeSubmission,
} from "../src/scoring.js";
import { PHRASE_BANK, selectPhrases } from "../src/phrase-bank.js";

const weakSubmission = {
  offerType: "saas-subscription",
  icp: "everyone",
  headline: "Grow faster",
  subhead: "The best platform for your business",
  offer: "AI tools",
  price: "",
  cta: "Learn more",
  proof: "",
  objection: "",
};

const strongSubmission = {
  offerType: "one-time-service",
  icp: "solo SaaS founders charging 49-199 EUR/month",
  headline: "Find the pricing leak that keeps trials from becoming paid users",
  subhead: "Paste your offer, price, CTA, proof, and main objection to get a blunt checkout-focused teardown in 60 seconds.",
  offer: "A browser-only revenue leak scorecard with specific rewrite prompts",
  price: "49",
  priceCurrency: "EUR",
  priceCadence: "one-time-forever",
  cta: "Generate my leak report",
  proof: "Used on 5 indie SaaS pricing pages before launch",
  objection: "I am not sure if people trust an unknown tool with pricing copy",
};

test("normalizeSubmission keeps only supported fields and trims values", () => {
  const normalized = normalizeSubmission({
    icp: "  indie hackers  ",
    headline: "  Stop leaking revenue  ",
    ignored: "do not keep me",
  });

  assert.deepEqual(Object.keys(normalized), FIELD_KEYS);
  assert.equal(normalized.icp, "indie hackers");
  assert.equal(normalized.headline, "Stop leaking revenue");
  assert.equal(normalized.price, "");
  assert.equal(normalized.offerType, "saas-subscription");
  assert.equal(normalized.priceCurrency, "");
  assert.equal(Object.hasOwn(normalized, "ignored"), false);
});

test("analysis gives a weak vague page a low score and three actionable bullets", () => {
  const result = analyzeSubmission(weakSubmission);

  assert.equal(result.bullets.length, 3);
  assert.equal(result.fixes.length, 3);
  assert.equal(typeof result.roast, "string");
  assert.match(result.roast, /\S/);
  assert.ok(result.score <= 45, `expected weak score <= 45, got ${result.score}`);
  assert.ok(result.tags.includes("vague-icp"));
  assert.ok(result.tags.includes("missing-price"));
  assert.ok(result.tags.includes("weak-cta"));
  assert.match(result.fixes.join("\n"), /Rewrite|Replace|Add|Name|Move|Turn/);
});

test("analysis rewards specific pricing copy more than vague copy", () => {
  const weak = analyzeSubmission(weakSubmission);
  const strong = analyzeSubmission(strongSubmission);

  assert.ok(strong.score >= 75, `expected strong score >= 75, got ${strong.score}`);
  assert.ok(
    strong.score - weak.score >= 30,
    `expected strong copy to beat weak copy by at least 30, got ${strong.score} vs ${weak.score}`,
  );
  assert.ok(strong.tags.includes("specific-icp"));
  assert.ok(strong.tags.includes("has-price"));
  assert.ok(strong.tags.includes("handles-objection"));
});

test("selectPhrases is deterministic and returns category-matched content", () => {
  const phrasesA = selectPhrases(["missing-price", "weak-cta", "no-proof"], PHRASE_BANK);
  const phrasesB = selectPhrases(["missing-price", "weak-cta", "no-proof"], PHRASE_BANK);

  assert.deepEqual(phrasesA, phrasesB);
  assert.equal(phrasesA.length, 3);
  assert.equal(new Set(phrasesA.map((phrase) => phrase.tag)).size, 3);
});

test("copy report includes the score, bullets, and productized paid offer", () => {
  const analysis = analyzeSubmission(strongSubmission);
  const report = buildCopyReport(analysis);

  assert.match(report, /Revenue Leak Score:/);
  assert.match(report, /Offer type: One-time service/);
  assert.match(report, /Price: 49 EUR \(one-time \/ forever\)/);
  assert.match(report, /Top leaks:/);
  assert.match(report, /Practical fixes:/);
  assert.match(report, /Revenue Leak Pack/);
  assert.match(report, /49 EUR/);
  assert.match(report, /1-page human teardown/);
  assert.match(report, /5 rewritten headline\/CTA options/);
  assert.match(report, /pasted text only/);
});

test("analysis returns deterministic rewrite suggestions for the highest-risk leaks", () => {
  const analysis = analyzeSubmission({
    offerType: "saas-subscription",
    icp: "busy founders who want AI to write marketing copy",
    headline: "AI-powered content for everyone",
    subhead: "Generate blogs, tweets, ads, and emails instantly with the best AI platform",
    offer: "All-in-one AI writing tools",
    price: "499",
    priceCurrency: "EUR",
    priceCadence: "monthly",
    cta: "Get started",
    proof: "10,000 generations created",
    objection: "Buyers worry this is just another thin wrapper around ChatGPT",
  });
  const report = buildCopyReport(analysis);

  assert.ok(Array.isArray(analysis.rewriteSuggestions));
  assert.ok(analysis.rewriteSuggestions.length >= 4);
  assert.ok(analysis.rewriteSuggestions.some((suggestion) => suggestion.label === "Headline formula"));
  assert.ok(analysis.rewriteSuggestions.some((suggestion) => suggestion.label === "Proof upgrade"));
  assert.match(analysis.rewriteSuggestions.map((suggestion) => suggestion.text).join("\n"), /AI wrapper|workflow|proof|price/i);
  assert.match(report, /Rewrite suggestions:/);
  assert.match(report, /Headline formula:/);
});

test("rewrite suggestions are copy-ready drafts without placeholder brackets", () => {
  const analysis = analyzeSubmission({
    offerType: "saas-subscription",
    icp: "busy founders who want AI to write marketing copy",
    headline: "AI-powered content for everyone",
    subhead: "Generate blogs, tweets, ads, and emails instantly with the best AI platform",
    offer: "All-in-one AI writing tools",
    price: "29",
    priceCurrency: "EUR",
    priceCadence: "monthly",
    cta: "Get started",
    proof: "10,000 generations created",
    objection: "Buyers worry this is just another thin wrapper around ChatGPT",
  });
  const joinedSuggestions = analysis.rewriteSuggestions.map((suggestion) => suggestion.text).join("\n");

  assert.match(joinedSuggestions, /Try:/);
  assert.match(joinedSuggestions, /busy founders/i);
  assert.match(joinedSuggestions, /29 EUR \(monthly\)/);
  assert.doesNotMatch(joinedSuggestions, /\[[^\]]+\]/);
});

test("pack request stays productized and manual", () => {
  const analysis = analyzeSubmission(strongSubmission);
  const request = buildPackRequest(analysis);

  assert.match(request, /I want the 49 EUR Revenue Leak Pack/);
  assert.match(request, /Revenue Leak Score:/);
  assert.match(request, /1-page human teardown/);
  assert.match(request, /pasted text only/);
  assert.match(request, /manual checkout/i);
  assert.match(request, /No upload/);
  assert.match(request, /no account/);
  assert.match(request, /no call/);
});

test("top issue badge names the first action instead of repeating the whole report", () => {
  const weak = analyzeSubmission(weakSubmission);
  const strong = analyzeSubmission(strongSubmission);

  assert.deepEqual(getTopIssueBadge(weak), {
    label: "Add price anchor first",
    detail: "Add a simple amount, currency, and cadence near the CTA.",
  });
  assert.equal(getTopIssueBadge(strong).label, "Tighten the strongest proof");
});

test("price cadence is normalized and reflected in the copy report", () => {
  const analysis = analyzeSubmission({
    ...strongSubmission,
    price: "29",
    priceCurrency: "EUR",
    priceCadence: "monthly",
  });
  const report = buildCopyReport(analysis);

  assert.equal(analysis.submission.priceCadence, "monthly");
  assert.equal(analysis.submission.priceCurrency, "EUR");
  assert.match(report, /Price: 29 EUR \(monthly\)/);
});

test("offer type changes recurring price expectations", () => {
  const saas = analyzeSubmission({
    ...strongSubmission,
    offerType: "saas-subscription",
    price: "499",
    priceCurrency: "EUR",
    priceCadence: "monthly",
    proof: "Used by 20 founders during private beta",
  });
  const enterprise = analyzeSubmission({
    ...strongSubmission,
    offerType: "enterprise-sales-led",
    price: "15000",
    priceCurrency: "EUR",
    priceCadence: "monthly",
    proof: "Used by 18 enterprise SaaS teams to reduce onboarding cost by 22% in 90 days",
    cta: "Request an enterprise review",
  });

  assert.ok(saas.tags.includes("price-value-mismatch"));
  assert.ok(saas.score < enterprise.score, `${saas.score} vs ${enterprise.score}`);
  assert.ok(enterprise.score >= 55, `expected enterprise score >= 55, got ${enterprise.score}`);
  assert.ok(!enterprise.tags.includes("catastrophic-price"));
  assert.match(enterprise.scoreBreakdown.find((item) => item.id === "price-fit").detail, /enterprise/i);
});

test("absurd recurring price lowers the score and becomes a top leak", () => {
  const normal = analyzeSubmission({
    icp: "busy founders who want AI to write marketing copy",
    headline: "AI-powered content",
    subhead: "Generate blogs, tweets, ads, and emails instantly with the best AI platform",
    offer: "All-in-one AI writing tools for dumbass and total idiots",
    price: "29",
    priceCurrency: "EUR",
    priceCadence: "monthly",
    cta: "Get started",
    proof: "10,000 generations created",
    objection: "Buyers worry this is just another thin wrapper around ChatGPT",
  });
  const absurd = analyzeSubmission({
    ...normal.submission,
    price: "100000",
    priceCurrency: "EUR",
    priceCadence: "monthly",
  });
  const joinedOutput = [absurd.roast, ...absurd.bullets, ...absurd.fixes].join("\n");

  assert.ok(
    absurd.score <= normal.score - 14,
    `expected absurd price to drop score by at least 14, got ${normal.score} vs ${absurd.score}`,
  );
  assert.ok(absurd.tags.includes("price-value-mismatch"));
  assert.match(joinedOutput, /100000|price|proof|value|monthly/i);
});

test("catastrophic recurring price creates a critical issue and caps the score", () => {
  const result = analyzeSubmission({
    icp: "Busy founders who want AI to write marketing copy for idiots",
    headline: "AI-powered content for every imbecile",
    subhead: "Generate blogs, tweets, ads, and emails instantly with the best AI platform",
    offer: "All-in-one AI writing tools for total lagards",
    price: "50000000",
    priceCurrency: "EUR",
    priceCadence: "monthly",
    cta: "Get started",
    proof: "10,000 generations created",
    objection: "Buyers worry this is just another thin wrapper around ChatGPT",
  });

  assert.ok(result.score <= 20, `expected catastrophic price score <= 20, got ${result.score}`);
  assert.equal(result.leakLevel, "Critical leak");
  assert.equal(result.issues[0].id, "catastrophic-price");
  assert.ok(result.tags.includes("catastrophic-price"));
  assert.ok(result.tags.includes("proof-value-mismatch"));
  assert.match(result.bullets[0], /price|monthly|enterprise|procurement/i);
});

test("buyer-facing insults are treated as a conversion leak", () => {
  const hostile = analyzeSubmission({
    ...strongSubmission,
    headline: "Conversion teardown for total idiots",
    offer: "A blunt scorecard for dumbass founders who keep leaking revenue",
  });
  const clean = analyzeSubmission({
    ...strongSubmission,
    headline: "Conversion teardown for busy SaaS founders",
    offer: "A blunt scorecard for founders who keep leaking revenue",
  });

  assert.ok(hostile.tags.includes("hostile-tone"));
  assert.ok(hostile.issues.some((issue) => issue.id === "hostile-tone"));
  assert.ok(clean.score - hostile.score >= 10, `expected hostile tone to cost at least 10, got ${clean.score} vs ${hostile.score}`);
});

test("generic phrase matching is normalized across hyphens and spaces", () => {
  const hyphenated = analyzeSubmission({
    ...strongSubmission,
    offer: "All-in-one AI writing tools",
  });
  const spaced = analyzeSubmission({
    ...strongSubmission,
    offer: "All in one AI writing tools",
  });

  assert.ok(Math.abs(hyphenated.score - spaced.score) <= 2, `${hyphenated.score} vs ${spaced.score}`);
  assert.ok(hyphenated.tags.includes("thin-offer"));
  assert.ok(spaced.tags.includes("thin-offer"));
});

test("minor CTA punctuation does not create a score cliff", () => {
  const withoutBang = analyzeSubmission({
    ...strongSubmission,
    cta: "Get started",
  });
  const withBang = analyzeSubmission({
    ...strongSubmission,
    cta: "Get started!",
  });

  assert.ok(Math.abs(withBang.score - withoutBang.score) <= 2, `${withoutBang.score} vs ${withBang.score}`);
  assert.equal(withoutBang.tags.includes("weak-cta"), withBang.tags.includes("weak-cta"));
});

test("analysis exposes an explainable score breakdown in data and report text", () => {
  const analysis = analyzeSubmission(strongSubmission);
  const report = buildCopyReport(analysis);

  assert.ok(Array.isArray(analysis.scoreBreakdown));
  assert.ok(analysis.scoreBreakdown.length >= 8);
  assert.ok(analysis.scoreBreakdown.some((item) => item.id === "price-fit" && item.label === "Price fit"));
  assert.ok(analysis.scoreBreakdown.every((item) => typeof item.points === "number"));
  assert.match(report, /Score breakdown:/);
  assert.match(report, /Price fit:/);
});

test("AI wrapper copy gets painfully specific warnings instead of generic insults", () => {
  const aiWrapper = analyzeSubmission({
    icp: "busy founders who want AI to write marketing copy",
    headline: "AI-powered content for everyone",
    subhead: "Generate blogs, tweets, ads, and emails instantly with the best AI platform",
    offer: "All-in-one AI writing tools",
    price: "29",
    priceCurrency: "EUR",
    priceCadence: "monthly",
    cta: "Get started",
    proof: "10,000 generations created",
    objection: "Buyers worry this is just another thin wrapper around ChatGPT",
  });

  const joinedOutput = [aiWrapper.roast, ...aiWrapper.bullets, ...aiWrapper.fixes].join("\n");

  assert.ok(aiWrapper.score < 75, `expected AI wrapper score < 75, got ${aiWrapper.score}`);
  assert.ok(aiWrapper.tags.includes("ai-wrapper-risk"));
  assert.match(joinedOutput, /wrapper|ChatGPT|generic/i);
  assert.doesNotMatch(joinedOutput, /\bstupid|trash|garbage\b/i);
});

test("demo presets cover multiple launch audiences", async () => {
  const { DEMO_PRESETS } = await import("../src/demo-presets.js");
  const names = DEMO_PRESETS.map((preset) => preset.name);

  assert.ok(DEMO_PRESETS.length >= 8);
  assert.deepEqual(names.slice(0, 4), [
    "SaaS landing page",
    "AI wrapper",
    "RevOps consultant",
    "Newsletter",
  ]);
});
