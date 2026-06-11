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
