import { PHRASE_BANK, selectPhrases } from "./phrase-bank.js";

export const FIELD_KEYS = [
  "icp",
  "headline",
  "subhead",
  "offer",
  "offerType",
  "price",
  "priceCurrency",
  "priceCadence",
  "cta",
  "proof",
  "objection",
];

const PRICE_CURRENCY_LABELS = {
  USD: "USD",
  EUR: "EUR",
  GBP: "GBP",
  JPY: "JPY",
  CNY: "CNY",
  AUD: "AUD",
  CAD: "CAD",
  CHF: "CHF",
  HKD: "HKD",
  SGD: "SGD",
};

const PRICE_CADENCE_LABELS = {
  weekly: "weekly",
  monthly: "monthly",
  quarterly: "quarterly",
  yearly: "yearly",
  "one-time-forever": "one-time / forever",
};

const DEFAULT_OFFER_TYPE = "saas-subscription";

const OFFER_TYPE_LABELS = {
  "saas-subscription": "SaaS subscription",
  "one-time-service": "One-time service",
  "agency-sprint": "Agency sprint",
  "course-coaching": "Course / coaching",
  "free-lead-magnet": "Free lead magnet",
  "enterprise-sales-led": "Enterprise / sales-led",
  "local-service": "Local service",
  "ecommerce-product": "Ecommerce product",
  "browser-tool": "Browser tool / extension",
};

const PRICE_CONTEXTS = {
  "saas-subscription": {
    recurringCaution: 300,
    recurringHigh: 1000,
    recurringEnterprise: 5000,
    recurringCatastrophic: 100000,
    oneTimeHigh: 5000,
    oneTimeCatastrophic: 50000,
  },
  "one-time-service": {
    recurringCaution: 500,
    recurringHigh: 1500,
    recurringEnterprise: 5000,
    recurringCatastrophic: 100000,
    oneTimeHigh: 3000,
    oneTimeCatastrophic: 50000,
  },
  "agency-sprint": {
    recurringCaution: 1500,
    recurringHigh: 5000,
    recurringEnterprise: 15000,
    recurringCatastrophic: 100000,
    oneTimeHigh: 12000,
    oneTimeCatastrophic: 75000,
  },
  "course-coaching": {
    recurringCaution: 250,
    recurringHigh: 1000,
    recurringEnterprise: 3000,
    recurringCatastrophic: 25000,
    oneTimeHigh: 1500,
    oneTimeCatastrophic: 15000,
  },
  "free-lead-magnet": {
    recurringCaution: 50,
    recurringHigh: 200,
    recurringEnterprise: 1000,
    recurringCatastrophic: 10000,
    oneTimeHigh: 500,
    oneTimeCatastrophic: 5000,
    freeFriendly: true,
  },
  "enterprise-sales-led": {
    recurringCaution: 10000,
    recurringHigh: 25000,
    recurringEnterprise: 100000,
    recurringCatastrophic: 1000000,
    oneTimeHigh: 50000,
    oneTimeCatastrophic: 1000000,
    allowsEnterprisePrice: true,
  },
  "local-service": {
    recurringCaution: 250,
    recurringHigh: 750,
    recurringEnterprise: 2500,
    recurringCatastrophic: 10000,
    oneTimeHigh: 750,
    oneTimeCatastrophic: 10000,
  },
  "ecommerce-product": {
    recurringCaution: 100,
    recurringHigh: 250,
    recurringEnterprise: 1000,
    recurringCatastrophic: 5000,
    oneTimeHigh: 250,
    oneTimeCatastrophic: 5000,
  },
  "browser-tool": {
    recurringCaution: 49,
    recurringHigh: 199,
    recurringEnterprise: 1000,
    recurringCatastrophic: 10000,
    oneTimeHigh: 500,
    oneTimeCatastrophic: 5000,
  },
};

const EUR_EXCHANGE_APPROXIMATION = {
  USD: 0.92,
  EUR: 1,
  GBP: 1.17,
  JPY: 0.006,
  CNY: 0.13,
  AUD: 0.61,
  CAD: 0.68,
  CHF: 1.05,
  HKD: 0.12,
  SGD: 0.69,
};

const SEVERITY_RANK = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const GENERIC_PHRASES = [
  "best",
  "platform",
  "business",
  "grow faster",
  "all in one",
  "ai powered",
  "content for every",
  "everyone",
  "anyone",
  "teams",
  "users",
  "instantly",
];

const AI_WRAPPER_PHRASES = [
  "ai powered",
  "ai writing",
  "generate blogs",
  "generate tweets",
  "generate ads",
  "generate emails",
  "all in one ai",
  "chatgpt",
  "wrapper",
];

const HOSTILE_PHRASES = [
  "dumbass",
  "dumb ass",
  "idiot",
  "idiots",
  "imbecile",
  "imbeciles",
  "lagard",
  "lagards",
  "moron",
  "stupid",
];

const BUYER_WORDS = [
  "founder",
  "founders",
  "agency",
  "agencies",
  "freelancer",
  "freelancers",
  "saas",
  "creator",
  "creators",
  "marketer",
  "marketers",
  "consultant",
  "consultants",
  "operator",
  "operators",
  "recruiter",
  "recruiters",
  "parent",
  "parents",
  "developer",
  "developers",
  "team",
  "teams",
];

const MECHANISM_PHRASES = [
  "before",
  "after",
  "without",
  "with",
  "so",
  "that",
  "find",
  "fix",
  "map",
  "scan",
  "scorecard",
  "teardown",
  "workflow",
  "dataset",
  "constraint",
  "calculator",
  "template",
  "report",
  "specific",
];

const OUTCOME_PHRASES = [
  "revenue",
  "conversion",
  "checkout",
  "paid users",
  "buyers",
  "leak",
  "risk",
  "raise",
  "saved",
  "reduce",
  "repair",
  "slot",
  "shortlist",
];

const PROOF_CONTEXT_PHRASES = [
  "used by",
  "verified",
  "stars",
  "customers",
  "founders",
  "teams",
  "parents",
  "beta",
  "case study",
  "pages",
  "proposal",
  "rating",
  "repairs",
  "libraries",
  "shipped",
  "last month",
  "last 12 months",
  "before launch",
];

const ACTIVITY_PROOF_PHRASES = [
  "generations created",
  "words generated",
  "emails generated",
  "tweets generated",
  "prompts run",
];

const CTA_VERBS = [
  "generate",
  "get",
  "start",
  "fix",
  "score",
  "show",
  "audit",
  "find",
  "roast",
  "unlock",
  "book",
  "request",
  "check",
  "join",
  "install",
  "subscribe",
  "build",
];

const GENERIC_CTA_PHRASES = [
  "learn more",
  "get started",
  "start now",
  "subscribe",
  "click here",
];

export function normalizeSubmission(rawSubmission = {}) {
  const normalized = Object.fromEntries(
    FIELD_KEYS.map((key) => [key, String(rawSubmission[key] ?? "").trim()]),
  );

  if (!OFFER_TYPE_LABELS[normalized.offerType]) {
    normalized.offerType = DEFAULT_OFFER_TYPE;
  }

  return normalized;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function normalizeForMatching(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function hasPhrase(value, phrases) {
  const normalized = ` ${normalizeForMatching(value)} `;

  return phrases.some((phrase) => normalized.includes(` ${normalizeForMatching(phrase)} `));
}

function countPhraseHits(value, phrases) {
  const normalized = ` ${normalizeForMatching(value)} `;

  return unique(
    phrases.filter((phrase) => normalized.includes(` ${normalizeForMatching(phrase)} `)),
  ).length;
}

function hasConcreteNumber(value) {
  return /\b\d+([.,]\d+)?\b/.test(value);
}

function parsePriceAmount(value) {
  const lower = value.toLowerCase();

  if (/\bfree\b/.test(lower)) {
    return 0;
  }

  const compact = value.replace(/\s+/g, "");
  const match = compact.match(/\d+(?:[.,]\d+)?/);

  if (!match) {
    return Number.NaN;
  }

  return Number(match[0].replace(/,/g, ""));
}

function getMonthlyEquivalent(price, currency, cadence) {
  const amount = parsePriceAmount(price);
  const exchangeRate = EUR_EXCHANGE_APPROXIMATION[currency] ?? 1;

  if (!Number.isFinite(amount)) {
    return Number.NaN;
  }

  const eurAmount = amount * exchangeRate;

  if (cadence === "weekly") return eurAmount * 4.33;
  if (cadence === "quarterly") return eurAmount / 3;
  if (cadence === "yearly") return eurAmount / 12;
  if (cadence === "one-time-forever") return eurAmount / 12;
  return eurAmount;
}

function getDisplayMonthlyEquivalent(price, currency, cadence) {
  const amount = parsePriceAmount(price);
  const exchangeRate = EUR_EXCHANGE_APPROXIMATION[currency] ?? 1;

  if (!Number.isFinite(amount)) {
    return Number.NaN;
  }

  const eurAmount = amount * exchangeRate;

  if (cadence === "weekly") return eurAmount * 4.33;
  if (cadence === "quarterly") return eurAmount / 3;
  if (cadence === "yearly") return eurAmount / 12;
  if (cadence === "one-time-forever") return eurAmount;
  return eurAmount;
}

function isRecurringCadence(cadence) {
  return ["weekly", "monthly", "quarterly", "yearly"].includes(cadence);
}

function formatApproxEur(value) {
  if (!Number.isFinite(value)) {
    return "unknown";
  }

  return Math.round(value).toLocaleString("en-US");
}

function getPriceContext(offerType) {
  return PRICE_CONTEXTS[offerType] ?? PRICE_CONTEXTS[DEFAULT_OFFER_TYPE];
}

function addIssue(issues, issue) {
  if (issues.some((existingIssue) => existingIssue.id === issue.id)) {
    return;
  }

  issues.push({
    scoreDelta: 0,
    scoreCeiling: 100,
    ...issue,
  });
}

function addBreakdown(scoreBreakdown, id, label, points, max, detail) {
  const roundedPoints = Math.round(points);

  scoreBreakdown.push({
    id,
    label,
    points: roundedPoints,
    max,
    detail,
  });

  return roundedPoints;
}

function scoreAudience(value, tags, issues) {
  if (!value) {
    tags.push("vague-icp");
    addIssue(issues, {
      id: "vague-icp",
      tag: "vague-icp",
      severity: "medium",
      dimension: "Audience",
      evidence: "No ICP pasted.",
      message: "The page does not name a buyer.",
      fix: "Name the buyer, buying moment, and expensive trigger.",
      scoreDelta: -12,
    });
    return { points: 0, detail: "No buyer named." };
  }

  const generic = hasPhrase(value, ["everyone", "anyone", "all businesses", "all teams"]);
  const buyerHits = countPhraseHits(value, BUYER_WORDS);
  let points = 3;

  if (value.length >= 24) points += 2;
  if (buyerHits > 0) points += 4;
  if (hasConcreteNumber(value) || /\b(early|busy|solo|bootstrapped|local|enterprise|technical|messy)\b/i.test(value)) points += 2;
  if (hasPhrase(value, OUTCOME_PHRASES)) points += 1;
  if (generic) points -= 6;

  points = clamp(points, 0, 12);

  if (points >= 8) {
    tags.push("specific-icp");
  } else {
    tags.push("vague-icp");
    addIssue(issues, {
      id: "vague-icp",
      tag: "vague-icp",
      severity: "medium",
      dimension: "Audience",
      evidence: value,
      message: "The ICP is too broad to make the offer feel made for one buyer.",
      fix: "Name the buyer, stage, budget, and urgent buying moment.",
      scoreDelta: points - 12,
    });
  }

  return { points, detail: points >= 8 ? "Buyer and buying context are specific." : "Buyer context is still broad." };
}

function scoreCopyText({ value, max, targetLength, genericPenaltyTag, strongTag, dimension, tags, issues }) {
  if (!value) {
    tags.push(genericPenaltyTag);
    addIssue(issues, {
      id: genericPenaltyTag,
      tag: genericPenaltyTag,
      severity: "medium",
      dimension,
      evidence: "Missing field.",
      message: `${dimension} is missing.`,
      fix: "Add the buyer, deliverable, and concrete before-after.",
      scoreDelta: -max,
    });
    return { points: 0, detail: `${dimension} is missing.` };
  }

  const lengthRatio = clamp(value.length / targetLength, 0, 1);
  const generic = hasPhrase(value, GENERIC_PHRASES);
  const mechanismHits = countPhraseHits(value, MECHANISM_PHRASES);
  const outcomeHits = countPhraseHits(value, OUTCOME_PHRASES);
  let points = max * (0.2 + lengthRatio * 0.55);

  if (hasConcreteNumber(value)) points += 1;
  if (mechanismHits > 0) points += 2;
  if (outcomeHits > 0) points += 1;
  if (generic) points -= max * 0.35;

  points = Math.round(clamp(points, value ? 1 : 0, max));

  if (points >= max * 0.62) {
    tags.push(strongTag);
  } else {
    tags.push(genericPenaltyTag);
    addIssue(issues, {
      id: genericPenaltyTag,
      tag: genericPenaltyTag,
      severity: "medium",
      dimension,
      evidence: value,
      message: `${dimension} relies on generic category language instead of a concrete buying argument.`,
      fix: "Add the buyer, specific workflow, and the change after paying.",
      scoreDelta: points - max,
    });
  }

  return {
    points,
    detail: generic ? "Generic wording reduced this score." : "Specificity and mechanism signals are present.",
  };
}

function evaluateProof(proof) {
  if (!proof) {
    return {
      points: 0,
      strength: 0,
      tag: "no-proof",
      detail: "No proof point pasted.",
      activityOnly: false,
      outcomeBacked: false,
    };
  }

  const hasNumber = hasConcreteNumber(proof);
  const contextHits = countPhraseHits(proof, PROOF_CONTEXT_PHRASES);
  const outcomeHits = countPhraseHits(proof, OUTCOME_PHRASES);
  const outcomeBacked = outcomeHits > 0 || /\b(raised?|reduced?|saved|increased?|decreased?|shipped|rating|repairs?|stars?|roi|cost|conversion|revenue)\b/i.test(proof);
  const activityOnly = hasPhrase(proof, ACTIVITY_PROOF_PHRASES);
  let points = 2;

  if (hasNumber) points += 4;
  points += Math.min(4, contextHits * 2);
  points += Math.min(3, outcomeHits * 2);
  if (/\b(before|after|last|month|year|weeks?|days?|private beta)\b/i.test(proof)) points += 2;

  if (activityOnly) {
    points = Math.min(points, 5);
  }

  points = clamp(points, 1, 14);

  if (points >= 9) {
    return {
      points,
      strength: points,
      tag: "credible-proof",
      detail: "Proof has number, context, or outcome signal.",
      activityOnly,
      outcomeBacked,
    };
  }

  points = Math.min(points, 6);

  return {
    points,
    strength: points,
    tag: activityOnly ? "activity-proof" : "no-proof",
    detail: activityOnly ? "Activity metrics are weaker than buyer-risk proof." : "Proof is present but not risk-reducing enough.",
    activityOnly,
    outcomeBacked,
  };
}

function scoreProof(submission, proofEvaluation, tags, issues) {
  tags.push(proofEvaluation.tag);

  if (
    proofEvaluation.tag === "credible-proof" &&
    submission.offerType === "browser-tool" &&
    !proofEvaluation.outcomeBacked &&
    /\bprivate beta\b/i.test(submission.proof)
  ) {
    addIssue(issues, {
      id: "beta-proof-gap",
      tag: "beta-proof-gap",
      severity: "low",
      dimension: "Proof",
      evidence: submission.proof,
      message: "Private beta usage helps, but it is not yet outcome proof.",
      fix: "Add what beta users saved, improved, or shipped after using the extension.",
      scoreDelta: -4,
      scoreCeiling: 88,
    });
  }

  if (proofEvaluation.tag !== "credible-proof") {
    addIssue(issues, {
      id: proofEvaluation.tag,
      tag: proofEvaluation.tag,
      severity: proofEvaluation.tag === "activity-proof" ? "medium" : "high",
      dimension: "Proof",
      evidence: submission.proof || "No proof pasted.",
      message: proofEvaluation.activityOnly
        ? "Activity volume is not the same as buyer trust or business outcome."
        : "The page has not reduced buyer risk with concrete proof.",
      fix: "Use a named context, before-after, timeframe, verified usage, or quantified outcome.",
      scoreDelta: proofEvaluation.points - 14,
    });
  }

  return { points: proofEvaluation.points, detail: proofEvaluation.detail };
}

function scorePrice(submission, proofEvaluation, tags, issues) {
  if (!submission.price) {
    tags.push("missing-price");
    addIssue(issues, {
      id: "missing-price",
      tag: "missing-price",
      severity: "high",
      dimension: "Price",
      evidence: "No price pasted.",
      message: "The buyer cannot evaluate value without a price anchor.",
      fix: "Add a simple amount, currency, and cadence near the CTA.",
      scoreDelta: -16,
    });
    return { points: 0, detail: "No price anchor." };
  }

  const amount = parsePriceAmount(submission.price);
  const context = getPriceContext(submission.offerType);
  const offerTypeLabel = OFFER_TYPE_LABELS[submission.offerType] ?? OFFER_TYPE_LABELS[DEFAULT_OFFER_TYPE];

  if (amount === 0) {
    tags.push("free-price");
    return {
      points: context.freeFriendly && proofEvaluation.tag === "credible-proof" ? 12 : 8,
      detail: context.freeFriendly && proofEvaluation.tag === "credible-proof"
        ? "Free matches this lead-magnet context and the proof makes it feel worth the time."
        : "Free lowers friction but needs an upgrade/value frame.",
    };
  }

  if (!Number.isFinite(amount)) {
    tags.push("unclear-price");
    addIssue(issues, {
      id: "unclear-price",
      tag: "unclear-price",
      severity: "medium",
      dimension: "Price",
      evidence: submission.price,
      message: "The price cannot be parsed cleanly.",
      fix: "Use one visible number, currency, and billing cadence.",
      scoreDelta: -12,
    });
    return { points: 4, detail: "Price is present but hard to parse." };
  }

  const recurring = isRecurringCadence(submission.priceCadence);
  const monthlyEquivalent = getMonthlyEquivalent(submission.price, submission.priceCurrency, submission.priceCadence);
  const displayMonthlyEquivalent = getDisplayMonthlyEquivalent(submission.price, submission.priceCurrency, submission.priceCadence);
  const proofIsStrong = proofEvaluation.strength >= 10;
  const proofIsEnoughForHighTicket = proofEvaluation.strength >= 12 && proofEvaluation.outcomeBacked && !proofEvaluation.activityOnly;
  const priceSummary = formatPriceSummary(submission);

  if (recurring && monthlyEquivalent >= context.recurringCatastrophic) {
    tags.push("catastrophic-price", "price-value-mismatch", "proof-value-mismatch");
    addIssue(issues, {
      id: "catastrophic-price",
      tag: "catastrophic-price",
      severity: "critical",
      dimension: "Price",
      evidence: `${priceSummary} is roughly ${formatApproxEur(displayMonthlyEquivalent)} EUR/month.`,
      message: `The monthly ask is beyond a plausible ${offerTypeLabel} buying path.`,
      fix: "Replace the public self-serve price with enterprise qualification or add named ROI, procurement context, security proof, and a sales path.",
      scoreDelta: -16,
      scoreCeiling: 18,
    });
    addIssue(issues, {
      id: "proof-value-mismatch",
      tag: "proof-value-mismatch",
      severity: "high",
      dimension: "Proof",
      evidence: submission.proof || "No proof pasted.",
      message: "The proof does not justify the price level.",
      fix: "Match the price with outcome proof: ROI, named segment, quantified savings, or contract-level credibility.",
      scoreDelta: -10,
    });
    return { points: 0, detail: `Catastrophic recurring price for ${offerTypeLabel}.` };
  }

  if (recurring && monthlyEquivalent >= context.recurringEnterprise) {
    if (context.allowsEnterprisePrice && proofIsEnoughForHighTicket) {
      tags.push("has-price");
      return {
        points: 11,
        detail: "Enterprise sales-led price is plausible because the proof is contract-grade.",
      };
    }

    tags.push("catastrophic-price", "price-value-mismatch", "proof-value-mismatch");
    addIssue(issues, {
      id: "catastrophic-price",
      tag: "catastrophic-price",
      severity: "critical",
      dimension: "Price",
      evidence: `${priceSummary} is roughly ${formatApproxEur(displayMonthlyEquivalent)} EUR/month.`,
      message: `The monthly ask needs a stronger ${offerTypeLabel} buying process and proof level.`,
      fix: "Make this an enterprise offer or add hard ROI, security, and procurement proof next to the CTA.",
      scoreDelta: -16,
      scoreCeiling: context.allowsEnterprisePrice ? 42 : 28,
    });
    addIssue(issues, {
      id: "proof-value-mismatch",
      tag: "proof-value-mismatch",
      severity: "high",
      dimension: "Proof",
      evidence: submission.proof || "No proof pasted.",
      message: "The proof does not justify the price level.",
      fix: "Use contract-grade proof instead of activity metrics.",
      scoreDelta: -10,
    });
    return { points: context.allowsEnterprisePrice ? 3 : 0, detail: `Enterprise-level recurring price for ${offerTypeLabel}.` };
  }

  if (recurring && monthlyEquivalent >= context.recurringHigh) {
    if (proofIsEnoughForHighTicket) {
      tags.push("has-price");
      return {
        points: context.allowsEnterprisePrice ? 12 : 9,
        detail: `High ${offerTypeLabel} price is partly supported by proof.`,
      };
    }

    tags.push("price-value-mismatch", "proof-value-mismatch");
    addIssue(issues, {
      id: "price-value-mismatch",
      tag: "price-value-mismatch",
      severity: "high",
      dimension: "Price",
      evidence: `${priceSummary} is roughly ${formatApproxEur(displayMonthlyEquivalent)} EUR/month.`,
      message: `The recurring ask is high for ${offerTypeLabel}, so weak proof will block warm buyers.`,
      fix: "Put named use case, quantified outcome, and why this is worth the monthly spend next to the price.",
      scoreDelta: -14,
      scoreCeiling: context.allowsEnterprisePrice ? 48 : 42,
    });
    addIssue(issues, {
      id: "proof-value-mismatch",
      tag: "proof-value-mismatch",
      severity: "high",
      dimension: "Proof",
      evidence: submission.proof || "No proof pasted.",
      message: "The proof does not justify the price level.",
      fix: "Use ROI or named customer-style proof instead of usage volume.",
      scoreDelta: -9,
    });
    return { points: 2, detail: `High recurring price needs stronger ${offerTypeLabel} proof.` };
  }

  if (recurring && monthlyEquivalent >= context.recurringCaution && (!proofIsStrong || (!context.allowsEnterprisePrice && !proofEvaluation.outcomeBacked))) {
    tags.push("price-value-mismatch");
    addIssue(issues, {
      id: "price-value-mismatch",
      tag: "price-value-mismatch",
      dimension: "Price",
      evidence: `${priceSummary} is roughly ${formatApproxEur(displayMonthlyEquivalent)} EUR/month.`,
      severity: context.allowsEnterprisePrice ? "medium" : "high",
      message: `This is above the easy-trust range for ${offerTypeLabel}.`,
      fix: "Add ROI, named context, a before-after, or a clear sales-assisted outcome near the price.",
      scoreDelta: -9,
      scoreCeiling: context.allowsEnterprisePrice ? 62 : 58,
    });
    return { points: context.allowsEnterprisePrice ? 7 : 8, detail: `Price needs stronger ${offerTypeLabel} proof.` };
  }

  if (recurring && monthlyEquivalent >= context.recurringCaution && proofIsStrong) {
    tags.push("has-price");
    if (context.allowsEnterprisePrice) {
      addIssue(issues, {
        id: "enterprise-trust-gap",
        tag: "enterprise-trust-gap",
        severity: "low",
        dimension: "Price",
        evidence: `${priceSummary} is roughly ${formatApproxEur(displayMonthlyEquivalent)} EUR/month.`,
        message: "The enterprise price is plausible, but still needs named trust markers before it feels launch-ready.",
        fix: "Add named customer context, security/procurement detail, or a quantified executive business case.",
        scoreDelta: -4,
        scoreCeiling: 82,
      });
      return {
        points: 10,
        detail: "Enterprise sales-led price is plausible, but not 90+ without named trust markers.",
      };
    }

    return {
      points: 13,
      detail: `${offerTypeLabel} price is above impulse-buy range but supported by proof.`,
    };
  }

  if (!recurring && amount >= context.oneTimeCatastrophic && !proofIsEnoughForHighTicket) {
    tags.push("catastrophic-price", "price-value-mismatch", "proof-value-mismatch");
    addIssue(issues, {
      id: "catastrophic-price",
      tag: "catastrophic-price",
      severity: "critical",
      dimension: "Price",
      evidence: priceSummary,
      message: `The one-time ask is too high for a self-serve ${offerTypeLabel} page without contract-grade proof.`,
      fix: "Make the offer sales-led or add contract-grade proof and qualification.",
      scoreDelta: -16,
      scoreCeiling: 32,
    });
    return { points: 0, detail: `Catastrophic one-time price for ${offerTypeLabel}.` };
  }

  if (!recurring && amount >= context.oneTimeHigh && !proofIsEnoughForHighTicket) {
    tags.push("price-value-mismatch");
    addIssue(issues, {
      id: "price-value-mismatch",
      tag: "price-value-mismatch",
      severity: "high",
      dimension: "Price",
      evidence: priceSummary,
      message: `The one-time ask is high for ${offerTypeLabel} and needs stronger proof before it feels safe.`,
      fix: "Add a scoped deliverable, outcome proof, and risk reversal next to the price.",
      scoreDelta: -9,
      scoreCeiling: 62,
    });
    return { points: 6, detail: `High one-time ${offerTypeLabel} price needs stronger proof.` };
  }

  if (!recurring && amount >= context.oneTimeHigh && proofIsEnoughForHighTicket) {
    tags.push("has-price");
    return { points: 12, detail: `High one-time ${offerTypeLabel} price is supported by proof.` };
  }

  tags.push("has-price");
  return { points: monthlyEquivalent <= 100 ? 16 : 14, detail: `Price is visible and plausible for ${offerTypeLabel}.` };
}

function scoreCta(value, tags, issues) {
  if (!value) {
    tags.push("weak-cta");
    addIssue(issues, {
      id: "weak-cta",
      tag: "weak-cta",
      severity: "medium",
      dimension: "CTA",
      evidence: "No CTA pasted.",
      message: "The page does not ask for a clear next step.",
      fix: "Use a verb that previews the payoff.",
      scoreDelta: -10,
    });
    return { points: 0, detail: "No CTA." };
  }

  const normalized = normalizeForMatching(value);
  const hasVerb = CTA_VERBS.some((verb) => normalized.split(" ").includes(verb));
  const generic = hasPhrase(value, GENERIC_CTA_PHRASES);
  const outcomeHits = countPhraseHits(value, OUTCOME_PHRASES) + countPhraseHits(value, ["report", "review", "slot", "cohort", "kit", "extension"]);
  let points = hasVerb ? 6 : 3;

  if (outcomeHits > 0) points += 4;
  if (generic) points -= 1;

  points = clamp(points, 1, 10);

  if (points >= 8) {
    tags.push("strong-cta");
  } else {
    tags.push("weak-cta");
    addIssue(issues, {
      id: "weak-cta",
      tag: "weak-cta",
      severity: "low",
      dimension: "CTA",
      evidence: value,
      message: "The CTA asks for motion but not a concrete payoff.",
      fix: "Name the result of the click, not just the action.",
      scoreDelta: points - 10,
    });
  }

  return { points, detail: points >= 8 ? "CTA previews a payoff." : "CTA is generic or low-commitment." };
}

function scoreObjection(value, tags, issues) {
  if (value && value.length >= 28) {
    tags.push("handles-objection");
    return { points: 8, detail: "Main objection is named." };
  }

  tags.push("missing-objection");
  addIssue(issues, {
    id: "missing-objection",
    tag: "missing-objection",
    severity: "medium",
    dimension: "Objection",
    evidence: value || "No objection pasted.",
    message: "The buyer's main doubt is not handled.",
    fix: "Name the objection as a question and answer it before the CTA.",
    scoreDelta: -8,
  });
  return { points: value ? 3 : 0, detail: "Objection is missing or too thin." };
}

function scoreDifferentiation(submission, tags, issues) {
  if (hasAiWrapperRisk(submission)) {
    tags.push("ai-wrapper-risk");
    addIssue(issues, {
      id: "ai-wrapper-risk",
      tag: "ai-wrapper-risk",
      severity: "high",
      dimension: "Differentiation",
      evidence: [submission.headline, submission.subhead, submission.offer].filter(Boolean).join(" "),
      message: "The offer sounds like generic AI generation rather than a specific workflow or opinion.",
      fix: "Name the non-generic edge: workflow, constraint, dataset, taste, speed, or decision support.",
      scoreDelta: -6,
      scoreCeiling: 45,
    });
    return { points: 0, detail: "AI wrapper risk is high." };
  }

  const combined = [submission.headline, submission.subhead, submission.offer].join(" ");
  const hasEdge = hasPhrase(combined, [
    "browser only",
    "scorecard",
    "teardown",
    "calculator",
    "workflow",
    "dataset",
    "specific",
    "certified",
    "same day",
    "private beta",
    "handoff",
  ]);

  return {
    points: hasEdge ? 6 : 3,
    detail: hasEdge ? "Specific mechanism or edge is visible." : "Differentiation is present but not sharp.",
  };
}

function evaluateTone(submission, tags, issues) {
  const buyerFacingText = [
    submission.icp,
    submission.headline,
    submission.subhead,
    submission.offer,
    submission.cta,
  ].join(" ");
  const hostileHits = unique(HOSTILE_PHRASES.filter((phrase) => hasPhrase(buyerFacingText, [phrase])));

  if (hostileHits.length === 0) {
    return { points: 0, detail: "No hostile buyer-facing language detected." };
  }

  const penalty = -clamp(8 + hostileHits.length * 4, 10, 18);
  tags.push("hostile-tone");
  addIssue(issues, {
    id: "hostile-tone",
    tag: "hostile-tone",
    severity: hostileHits.length >= 2 ? "high" : "medium",
    dimension: "Tone",
    evidence: hostileHits.join(", "),
    message: "Buyer-facing insults create distrust instead of urgency.",
    fix: "Keep the roast aimed at the offer leak, not at the buyer or audience.",
    scoreDelta: penalty,
    scoreCeiling: 58,
  });

  return { points: penalty, detail: `Hostile wording detected: ${hostileHits.join(", ")}.` };
}

function hasAiWrapperRisk(submission) {
  const text = Object.values(submission).join(" ");
  return hasPhrase(text, AI_WRAPPER_PHRASES);
}

function getSortedIssues(issues) {
  return [...issues].sort((a, b) => {
    const severityDifference = SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity];

    if (severityDifference !== 0) {
      return severityDifference;
    }

    return Math.abs(b.scoreDelta) - Math.abs(a.scoreDelta);
  });
}

function getScoreCeiling(issues) {
  return Math.min(100, ...issues.map((issue) => issue.scoreCeiling ?? 100));
}

function formatBreakdownLine(item) {
  const sign = item.points > 0 ? "+" : "";
  const max = item.max > 0 ? `/${item.max}` : "";

  return `${item.label}: ${sign}${item.points}${max} - ${item.detail}`;
}

function getSnippet(value, fallback, maxLength = 72) {
  const normalized = String(value || fallback).replace(/\s+/g, " ").trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength - 1).trim()}...`;
}

function getIssueSet(issues) {
  return new Set(issues.map((issue) => issue.id));
}

const TOP_ISSUE_LABELS = {
  "missing-price": "Add price anchor first",
  "price-value-mismatch": "Fix price proof first",
  "catastrophic-price": "Fix price path first",
  "proof-value-mismatch": "Proof must earn the price",
  "no-proof": "Proof is decorative",
  "activity-proof": "Proof is decorative",
  "weak-cta": "CTA is too soft",
  "generic-headline": "Headline is too vague",
  "thin-subhead": "Subhead is too thin",
  "thin-offer": "Offer is too blurry",
  "vague-icp": "Buyer is too broad",
  "missing-objection": "Objection is unanswered",
  "ai-wrapper-risk": "AI wrapper smell is strong",
  "hostile-tone": "Roast the leak, not buyer",
};

function buildRewriteSuggestions(submission, issues) {
  const issueIds = getIssueSet(issues);
  const buyer = getSnippet(submission.icp, "your exact buyer", 68);
  const offer = getSnippet(submission.offer, "the paid deliverable", 70);
  const offerType = OFFER_TYPE_LABELS[submission.offerType] ?? OFFER_TYPE_LABELS[DEFAULT_OFFER_TYPE];
  const price = formatPriceSummary(submission) || "the visible price";
  const headlineText = issueIds.has("ai-wrapper-risk")
    ? `Try: "${buyer}: turn messy marketing inputs into publish-ready copy with a workflow ChatGPT alone does not provide."`
    : `Try: "${buyer}: fix the buying leak before warm prospects bounce." Keep the mechanism visible, not just the category.`;
  const ctaText = issueIds.has("weak-cta")
    ? `Try: "Get my ${offerType.toLowerCase()} teardown" with helper text: "No upload, no account, result in 60 seconds."`
    : `Try: "Get the ${offerType.toLowerCase()} teardown" plus one line saying what happens next.`;
  const proofText = issueIds.has("proof-value-mismatch") || issueIds.has("activity-proof") || issueIds.has("no-proof")
    ? `Try: "Used by ${buyer} to turn ${offer} into a clearer buyer argument before launch." Then add the strongest number you can defend.`
    : `Try: "Before ${offer}, buyers stalled. After the teardown, the next click and objection became obvious."`;
  const priceText = issueIds.has("catastrophic-price") || issueIds.has("price-value-mismatch")
    ? `Try: "This costs ${price} because unclear positioning burns budget faster than one focused teardown."`
    : `Try: "For ${price}, get the leak, the rewrite angle, and the next CTA to test before buying traffic."`;

  return [
    {
      label: "Headline formula",
      text: headlineText,
    },
    {
      label: "CTA formula",
      text: ctaText,
    },
    {
      label: "Proof upgrade",
      text: proofText,
    },
    {
      label: "Price objection",
      text: priceText,
    },
  ];
}

export function analyzeSubmission(rawSubmission = {}, phraseBank = PHRASE_BANK) {
  const submission = normalizeSubmission(rawSubmission);
  const tags = [];
  const issues = [];
  const scoreBreakdown = [];
  const missingFields = FIELD_KEYS.filter((key) => !submission[key]);
  const proofEvaluation = evaluateProof(submission.proof);

  const audienceScore = scoreAudience(submission.icp, tags, issues);
  addBreakdown(scoreBreakdown, "audience", "Audience", audienceScore.points, 12, audienceScore.detail);

  const headlineScore = scoreCopyText({
    value: submission.headline,
    max: 12,
    targetLength: 44,
    genericPenaltyTag: "generic-headline",
    strongTag: "specific-headline",
    dimension: "Headline",
    tags,
    issues,
  });
  addBreakdown(scoreBreakdown, "headline", "Headline", headlineScore.points, 12, headlineScore.detail);

  const subheadScore = scoreCopyText({
    value: submission.subhead,
    max: 10,
    targetLength: 82,
    genericPenaltyTag: "thin-subhead",
    strongTag: "specific-subhead",
    dimension: "Subhead",
    tags,
    issues,
  });
  addBreakdown(scoreBreakdown, "subhead", "Subhead", subheadScore.points, 10, subheadScore.detail);

  const offerScore = scoreCopyText({
    value: submission.offer,
    max: 12,
    targetLength: 58,
    genericPenaltyTag: "thin-offer",
    strongTag: "specific-offer",
    dimension: "Offer",
    tags,
    issues,
  });
  addBreakdown(scoreBreakdown, "offer", "Offer", offerScore.points, 12, offerScore.detail);

  const priceScore = scorePrice(submission, proofEvaluation, tags, issues);
  addBreakdown(scoreBreakdown, "price-fit", "Price fit", priceScore.points, 16, priceScore.detail);

  const proofScore = scoreProof(submission, proofEvaluation, tags, issues);
  addBreakdown(scoreBreakdown, "proof", "Proof", proofScore.points, 14, proofScore.detail);

  const ctaScore = scoreCta(submission.cta, tags, issues);
  addBreakdown(scoreBreakdown, "cta", "CTA", ctaScore.points, 10, ctaScore.detail);

  const objectionScore = scoreObjection(submission.objection, tags, issues);
  addBreakdown(scoreBreakdown, "objection", "Objection", objectionScore.points, 8, objectionScore.detail);

  const differentiationScore = scoreDifferentiation(submission, tags, issues);
  addBreakdown(scoreBreakdown, "differentiation", "Differentiation", differentiationScore.points, 6, differentiationScore.detail);

  const toneScore = evaluateTone(submission, tags, issues);
  addBreakdown(scoreBreakdown, "tone-risk", "Tone risk", toneScore.points, 0, toneScore.detail);

  const rawScore = scoreBreakdown.reduce((total, item) => total + item.points, 0);
  const sortedIssues = getSortedIssues(issues);
  const scoreCeiling = getScoreCeiling(sortedIssues);
  const cappedScore = Math.max(0, Math.min(100, rawScore, scoreCeiling));

  if (cappedScore < rawScore) {
    addBreakdown(
      scoreBreakdown,
      "critical-cap",
      "Critical cap",
      cappedScore - rawScore,
      0,
      "A critical leak limits how high the total score can go.",
    );
  }

  const orderedTags = unique([...sortedIssues.map((issue) => issue.tag), ...tags]);
  const phrases = selectPhrases(orderedTags, phraseBank, 3);
  const roast = phrases[0]?.roast ?? "The page is not broken. It is just avoiding the hard sale.";
  const bullets = phrases.map((phrase) => phrase.bullet);
  const fixes = phrases.map((phrase) => phrase.fix);
  const rewriteSuggestions = buildRewriteSuggestions(submission, sortedIssues);

  return {
    submission,
    score: cappedScore,
    rawScore,
    scoreCeiling,
    leakLevel: getLeakLevel(cappedScore),
    estimatedLeak: estimateLeak(cappedScore),
    tags: orderedTags,
    issues: sortedIssues,
    scoreBreakdown,
    missingFields,
    bullets,
    fixes,
    rewriteSuggestions,
    roast,
  };
}

export function getLeakLevel(score) {
  if (score >= 80) return "Low leak";
  if (score >= 60) return "Medium leak";
  if (score >= 40) return "High leak";
  return "Critical leak";
}

export function estimateLeak(score) {
  if (score >= 85) return "Probably leaking 5-10% of warm buyers";
  if (score >= 65) return "Probably leaking 10-25% of warm buyers";
  if (score >= 40) return "Probably leaking 25-50% of warm buyers";
  return "Probably leaking more than half of warm buyers";
}

export function formatPriceSummary(submission = {}) {
  const normalized = normalizeSubmission(submission);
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

export function buildCopyReport(analysis) {
  const bullets = analysis.bullets.map((bullet, index) => `${index + 1}. ${bullet}`).join("\n");
  const fixes = analysis.fixes.map((fix, index) => `${index + 1}. ${fix}`).join("\n");
  const breakdown = analysis.scoreBreakdown.map((item) => `- ${formatBreakdownLine(item)}`).join("\n");
  const rewrites = analysis.rewriteSuggestions.map((suggestion) => `${suggestion.label}: ${suggestion.text}`).join("\n");
  const offerType = formatOfferTypeSummary(analysis.submission);
  const price = formatPriceSummary(analysis.submission) || "Not provided";

  return [
    `Revenue Leak Score: ${analysis.score}/100 (${analysis.leakLevel})`,
    `Estimated leak: ${analysis.estimatedLeak}`,
    `Offer type: ${offerType}`,
    `Price: ${price}`,
    "",
    "Score breakdown:",
    breakdown,
    "",
    `Roast: ${analysis.roast}`,
    "",
    "Top leaks:",
    bullets,
    "",
    "Practical fixes:",
    fixes,
    "",
    "Rewrite suggestions:",
    rewrites,
    "",
    "Paid offer:",
    "Revenue Leak Pack - 49 EUR one-off. Includes a 1-page human teardown, 5 rewritten headline/CTA options, 3 positioning angles, 1 polished share card, and delivery from pasted text only. No file upload required.",
  ].join("\n");
}

export function buildPackRequest(analysis) {
  return [
    "I want the 49 EUR Revenue Leak Pack.",
    "Please send the manual checkout for the 1-page human teardown, 5 rewritten headline/CTA options, 3 positioning angles, and 1 polished share card.",
    "Fulfillment: pasted text only. No upload, no account, no call.",
    "",
    buildCopyReport(analysis),
  ].join("\n");
}

export function getTopIssueBadge(analysis = {}) {
  const issue = analysis.issues?.[0];

  if (!issue) {
    return {
      label: "Tighten the strongest proof",
      detail: "Add one sharper before-after or risk-reversal line before launch.",
    };
  }

  return {
    label: TOP_ISSUE_LABELS[issue.id] ?? issue.dimension ?? "Fix the first leak",
    detail: issue.fix || issue.message || "Fix the highest-risk leak before buying traffic.",
  };
}
