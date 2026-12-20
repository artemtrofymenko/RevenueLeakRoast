import test from "node:test";
import assert from "node:assert/strict";

import { inferLandingPageFields } from "../src/landing-page-parser.js";

test("infers editable fields from a pasted landing page block", () => {
  const inferred = inferLandingPageFields(`
    AI Launch Copilot for solo SaaS founders
    Turn messy product notes into a checkout-ready buyer argument before launch week.
    Offer: A browser-only teardown with 5 rewritten headline and CTA options.
    Price: 49 EUR one-time
    CTA: Get my launch teardown
    Proof: Used by 37 founders before launch week.
    Objection: Buyers worry this is just another ChatGPT wrapper.
  `);

  assert.equal(inferred.icp, "solo SaaS founders");
  assert.equal(inferred.headline, "AI Launch Copilot for solo SaaS founders");
  assert.equal(inferred.subhead, "Turn messy product notes into a checkout-ready buyer argument before launch week.");
  assert.equal(inferred.offer, "A browser-only teardown with 5 rewritten headline and CTA options.");
  assert.equal(inferred.price, "49");
  assert.equal(inferred.priceCurrency, "EUR");
  assert.equal(inferred.priceCadence, "one-time-forever");
  assert.equal(inferred.cta, "Get my launch teardown");
  assert.equal(inferred.proof, "Used by 37 founders before launch week.");
  assert.equal(inferred.objection, "Buyers worry this is just another ChatGPT wrapper.");
});

test("keeps inference partial when the paste is thin", () => {
  const inferred = inferLandingPageFields(`
    Growth tools for everyone
    Learn more
  `);

  assert.equal(inferred.headline, "Growth tools for everyone");
  assert.equal(inferred.cta, "Learn more");
  assert.equal(Object.hasOwn(inferred, "price"), false);
  assert.equal(Object.hasOwn(inferred, "proof"), false);
});

test("a paid plan takes precedence over a free trial, metrics and other marketing numbers", () => {
  const page = inferLandingPageFields([
    "Save 5 hours a week on payroll",
    "Start your 14-day free trial",
    "Used by 250 customers last month",
    "Save $100 in setup fees",
    "Price: $49/month",
  ].join("\n"));
  assert.equal(page.price, "49");
  assert.equal(page.priceCurrency, "USD");
  assert.equal(page.priceCadence, "monthly");
  assert.equal(page.proof, "Used by 250 customers last month");
  assert.equal(page.cta, "Start your 14-day free trial");
});

test("labeled prices outrank earlier currency mentions and support local number formats", () => {
  for (const [priceLine, amount, code] of [
    ["€19,99/month", "19.99", "EUR"],
    ["$1,299.99/mo", "1299.99", "USD"],
    ["CHF 1.299,99 monthly", "1299.99", "CHF"],
    ["1 299,99 CAD per month", "1299.99", "CAD"],
    ["14-day trial, then £49/mo", "49", "GBP"],
  ]) {
    const page = inferLandingPageFields("Add-ons $8/month\nPrice: " + priceLine);
    assert.deepEqual(page, { price: amount, priceCurrency: code, priceCadence: "monthly" });
  }
});

test("prices remain unset when the plan is ambiguous or a number is not a price", () => {
  for (const text of [
    "Start your 14-day free trial",
    "Used by 250 customers last month",
    "Save 5 hours a week",
    "Save $200 per month",
    "Price: 14-day free trial",
    "Starter $9/mo\nPro $49/mo",
    "Price: €29-99/month",
  ]) {
    assert.equal(inferLandingPageFields(text).price, undefined, text);
  }
});

test("a single unmarked price is enough and a free offer can be explicit", () => {
  assert.deepEqual(inferLandingPageFields("€49/mo"), {
    price: "49", priceCurrency: "EUR", priceCadence: "monthly",
  });
  assert.equal(inferLandingPageFields("Price: Free").price, "Free");
});

test("repeat mentions of a single normalized plan are unambiguous", () => {
  const page = inferLandingPageFields("Price: $49/month\nPrice: USD 49.00 per month");
  assert.deepEqual(page, { price: "49", priceCurrency: "USD", priceCadence: "monthly" });
  assert.equal(inferLandingPageFields("$49/mo\n$49/year").price, undefined);
});

test("ranges of seats or delivery days leave a single price intact", () => {
  for (const [description, amount, code, period] of [
    ["$49/month for 1-5 seats", "49", "USD", "monthly"],
    ["€1,500/month for 1–5 users", "1500", "EUR", "monthly"],
    ["€4,500 one-time, delivered in 7-10 days", "4500", "EUR", "one-time-forever"],
    ["1–5 seats at $49/mo", "49", "USD", "monthly"],
    ["7-10 days for 4,500 EUR one-time", "4500", "EUR", "one-time-forever"],
  ]) {
    const fields = inferLandingPageFields("Price: " + description);
    assert.deepEqual([fields.price, fields.priceCurrency, fields.priceCadence], [amount, code, period], description);
  }
});

test("neither endpoint of an ambiguous price range is a single price", () => {
  for (const text of ["€29–99/month", "$29 - $99/month", "29–99 EUR monthly", "£29 to £99/mo", "EUR 49—149"]) {
    assert.equal(inferLandingPageFields("Price: " + text).price, undefined, text);
  }
});

test("a fee or saving cannot become the plan price beside a monetary range", () => {
  for (const text of [
    "Price: €29–99/month + €0 setup fee",
    "Price: €29–99/month (save €200/year)",
    "Price: 29-99 EUR per month + €0 setup fee",
    "Price: €0 setup fee\nPrice: €29–99/month",
    "Starter $29 to $99/mo\nSetup $0",
  ]) {
    const fields = inferLandingPageFields(text);
    for (const key of ["price", "priceCurrency", "priceCadence"]) assert.equal(fields[key], undefined, text);
  }
});

test("billing periods next to the amount take precedence over feature frequency", () => {
  for (const [text, cadence] of [
    ["€1,500/year plus weekly updates", "yearly"],
    ["1,500 EUR annually with monthly calls", "yearly"],
    ["Monthly $49 with weekly calls", "monthly"],
    ["Annual plan: $499 including monthly reports", "yearly"],
    ["Weekly updates for $499/year", "yearly"],
  ]) {
    assert.equal(inferLandingPageFields("Price: " + text).priceCadence, cadence, text);
  }
});

test("explicit free prices tolerate punctuation and card notes without accepting temporary offers", () => {
  for (const text of ["Free.", "Free forever!", "Free (no credit card required)", "Free, no card needed."]) {
    assert.deepEqual(inferLandingPageFields("Price: " + text), { price: "Free" }, text);
  }
  for (const text of ["Free trial", "Free for 14 days", "Free (14-day trial)", "Free shipping", "Free setup"]) {
    assert.equal(inferLandingPageFields("Price: " + text).price, undefined, text);
  }
  assert.deepEqual(inferLandingPageFields("Price: Free for 14 days, then $49/month"), {
    price: "49", priceCurrency: "USD", priceCadence: "monthly",
  });
});

test("a reserved CTA, proof or objection does not swallow an unlabeled headline", () => {
  for (const [labeled, key, heading] of [
    ["CTA: Get a demo", "cta", "Get paid faster"],
    ["Proof: Used by 50 teams", "proof", "Help 10 teams work together"],
    ["Objection: Is setup hard?", "objection", "Stop the worry about invoicing"],
  ]) {
    for (const lines of [[labeled, heading], [heading, labeled]]) {
      const fields = inferLandingPageFields(lines.join("\n"));
      assert.equal(fields[key], labeled.split(": ")[1]);
      assert.equal(fields.headline, heading);
    }
  }
  const labeled = inferLandingPageFields("Headline: Invoice reminders\nSend emails on a schedule\nOffer: Reminder service");
  assert.equal(labeled.subhead, "Send emails on a schedule");
});
