import {
  PRICE_CONTEXTS, OFFER_TYPE_LABELS, DEFAULT_OFFER_TYPE, EUR_EXCHANGE_APPROXIMATION,
  PRICE_CURRENCY_LABELS, PRICE_CADENCE_LABELS,
} from "../data/rules.js";
import { parsePriceAmount } from "./price-input.js";
import { normalizeSubmission } from "./normalization.js";
import { addIssue } from "./rubric.js";

// All thresholds are approximate EUR amounts. One-off purchases are compared
// at face value, while subscriptions use the monthly cost.
const MONTHLY_FACTORS = { weekly: 4.33, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };

function formatApproxEur(value) {
  if (!Number.isFinite(value)) {
    return "unknown";
  }

  return Math.round(value).toLocaleString("en-US");
}

function getPriceContext(offerType) {
  return PRICE_CONTEXTS[offerType] ?? PRICE_CONTEXTS[DEFAULT_OFFER_TYPE];
}

export function scorePrice(submission, proof, tags, issues) {
  const { price, priceCurrency, priceCadence, offerType } = submission;
  const context = getPriceContext(offerType);
  const type = OFFER_TYPE_LABELS[offerType];
  const amount = parsePriceAmount(price);

  function accept(points, detail) {
    tags.push("has-price");
    return { points, detail };
  }

  function flag(id, points, message, fix, { severity = "high", ceiling = 100, proofGap = false } = {}) {
    tags.push(id);
    if (id === "catastrophic-price") tags.push("price-value-mismatch");
    addIssue(issues, {
      id, tag: id, severity, dimension: "Price", evidence: formatPriceSummary(submission),
      message, fix, scoreDelta: points - 16, scoreCeiling: ceiling,
    });
    if (proofGap) {
      tags.push("proof-value-mismatch");
      addIssue(issues, {
        id: "proof-value-mismatch", tag: "proof-value-mismatch", severity: "high", dimension: "Proof",
        evidence: submission.proof, scoreDelta: -10,
        message: "The price calls for clearer evidence of a customer outcome.",
        fix: "Show the starting point, the result and the time it took for a comparable customer.",
      });
    }
    return { points, detail: message };
  }

  if (!price) {
    return flag("missing-price", 0, "The offer has no visible price.",
      "Add a simple amount, currency, and cadence near the CTA.");
  }
  if (amount === 0) {
    tags.push("free-price");
    const supported = context.freeFriendly && proof.tag === "credible-proof";
    return {
      points: supported ? 12 : 8,
      detail: supported ? "A free resource with supporting evidence." : "Explain what is free and when a payment might be due.",
    };
  }
  if (!Number.isFinite(amount) || !priceCurrency || !priceCadence) {
    return flag("unclear-price", 4, "The amount, currency or billing period is unclear.",
      "Enter a single amount and choose its currency and billing period.", { severity: "medium" });
  }

  const eur = amount * EUR_EXCHANGE_APPROXIMATION[priceCurrency];
  const strong = proof.strength >= 10;
  const outcome = proof.strength >= 12 && proof.outcomeBacked && !proof.activityOnly;
  const enterprise = context.allowsEnterprisePrice;
  const review = "Check the amount and billing period. Explain the scope and how the buyer gets a quote.";
  const justify = "Add a specific example of the value a customer received for this price.";

  if (priceCadence === "one-time-forever") {
    if (eur >= context.oneTimeCatastrophic && !outcome) {
      return flag("catastrophic-price", 0, "This one-time price exceeds the checklist range for " + type + ".",
        review, { severity: "critical", ceiling: 32, proofGap: true });
    }
    if (eur >= context.oneTimeHigh) {
      return outcome
        ? accept(12, "A high one-time price has supporting outcome evidence.")
        : flag("price-value-mismatch", 6, "The one-time price needs stronger evidence.", justify, { ceiling: 62 });
    }
    return accept(eur <= 1200 ? 16 : 14, "The one-time price is visible and within the checklist range.");
  }

  const monthly = eur * MONTHLY_FACTORS[priceCadence];
  const equivalent = "About " + formatApproxEur(monthly) + " EUR per month";
  if (monthly >= context.recurringCatastrophic) {
    return flag("catastrophic-price", 0, equivalent + " exceeds the checklist price range for " + type + ".",
      review, { severity: "critical", ceiling: 18, proofGap: true });
  }
  if (monthly >= context.recurringEnterprise) {
    if (enterprise && outcome) return accept(11, "The enterprise price has supporting outcome evidence.");
    return flag("catastrophic-price", enterprise ? 3 : 0, equivalent + " needs a clearer purchasing process.",
      review, { severity: "critical", ceiling: enterprise ? 42 : 28, proofGap: true });
  }
  if (monthly >= context.recurringHigh) {
    if (outcome) return accept(enterprise ? 12 : 9, "A high recurring price has supporting outcome evidence.");
    return flag("price-value-mismatch", 2, equivalent + " calls for a measurable customer result.",
      justify, { ceiling: enterprise ? 48 : 42, proofGap: true });
  }
  if (monthly >= context.recurringCaution) {
    if (!strong || (!enterprise && !proof.outcomeBacked)) {
      return flag("price-value-mismatch", enterprise ? 7 : 8, equivalent + " calls for stronger evidence.",
        justify, { severity: enterprise ? "medium" : "high", ceiling: enterprise ? 62 : 58 });
    }
    if (enterprise) {
      return flag("enterprise-trust-gap", 10, "Explain how enterprise buyers can verify the offer.",
        "Include procurement details or a verifiable customer example.", { severity: "low", ceiling: 82 });
    }
    return accept(13, "The recurring price has supporting evidence.");
  }
  return accept(monthly <= 100 ? 16 : 14, "The recurring price is visible and within the checklist range.");
}

export function formatPriceSummary(submission = {}) {
  const normalized = normalizeSubmission(submission);
  if (parsePriceAmount(normalized.price) === 0) return "Free";
  const currency = PRICE_CURRENCY_LABELS[normalized.priceCurrency] ?? normalized.priceCurrency;
  const cadence = PRICE_CADENCE_LABELS[normalized.priceCadence] ?? normalized.priceCadence;
  const amountHasCurrency = currency && new RegExp(`\\b${currency}\\b`, "i").test(normalized.price);
  const price = normalized.price && currency && !amountHasCurrency && !/\bfree\b/i.test(normalized.price)
    ? `${normalized.price} ${currency}`
    : normalized.price;

  if (price && cadence) {
    return `${price} (${cadence})`;
  }

  return price;
}

export function formatOfferTypeSummary(submission = {}) {
  const normalized = normalizeSubmission(submission);

  return OFFER_TYPE_LABELS[normalized.offerType] ?? OFFER_TYPE_LABELS[DEFAULT_OFFER_TYPE];
}
