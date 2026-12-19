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
