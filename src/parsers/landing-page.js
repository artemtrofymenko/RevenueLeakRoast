import { parsePriceAmount } from "../core/price-input.js";

const FIELD_LABELS = {
  icp: /^(icp|audience|buyer|customer|for)\s*:\s*(.+)$/i,
  headline: /^(headline|title)\s*:\s*(.+)$/i,
  subhead: /^(subhead|subtitle|description)\s*:\s*(.+)$/i,
  offer: /^(offer|product|package|deliverable)\s*:\s*(.+)$/i,
  price: /^(price|pricing|cost)\s*:\s*(.+)$/i,
  cta: /^(cta|button|call to action)\s*:\s*(.+)$/i,
  proof: /^(proof|traction|results|credibility)\s*:\s*(.+)$/i,
  objection: /^(objection|concern|risk|worry)\s*:\s*(.+)$/i,
};

const CTA_START = /^(get|generate|start|book|request|join|install|subscribe|build|check|fix|find|learn)\b/i;
const PROOF_SIGNAL = /\b(used by|verified|stars?|customers?|founders?|teams?|parents?|beta|case study|rating|repairs?|shipped|raised?|reduced?|saved|increased?|roi|before launch)\b/i;
const OBJECTION_SIGNAL = /\b(worry|worried|concern|objection|afraid|not sure|hesitat|skeptic|doubt|just another)\b/i;

function clean(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function normalizeLines(rawText) {
  return String(rawText ?? "")
    .split(/\r?\n/)
    .map((line) => clean(line.replace(/^[-*#>\s]+/, "")))
    .filter(Boolean);
}

function setIfUseful(target, key, value) {
  const cleaned = clean(value);

  if (cleaned && !target[key]) {
    target[key] = cleaned;
  }
}

const CURRENCY = "(?:USD|EUR|GBP|JPY|CNY|AUD|CAD|CHF|HKD|SGD)";
const PREFIX = new RegExp(`(?:(?<![a-z])${CURRENCY}|[€£$])$`, "i");
const SUFFIX = new RegExp(`^(?:${CURRENCY}(?![a-z])|[€£$])`, "i");
const SYMBOLS = { "€": "EUR", "£": "GBP", "$": "USD" };
const CADENCES = [
  ["weekly", /\b(?:wk|week|weekly)\b/i],
  ["monthly", /\b(?:mo|month|monthly)\b/i],
  ["quarterly", /\b(?:qtr|quarter|quarterly)\b/i],
  ["yearly", /\b(?:yr|year|yearly|annual|annually)\b/i],
  ["one-time-forever", /\b(?:one[- ]?time|lifetime|forever)\b/i],
];

function samePlan(a, b) {
  return a.price === b.price && a.priceCurrency === b.priceCurrency && a.priceCadence === b.priceCadence;
}

function priceCandidates(line, labeled) {
  if (/^free(?: forever)?$/i.test(line)) {
    return [{ price: "Free", priceCadence: "one-time-forever" }];
  }
  if (!labeled && /^(?:save[ds]?|earn(?:s|ed)?|used by|reduce[ds]?|increased?)\b/i.test(line)) return [];
  if (/\d\s*[-\u2013\u2014]\s*\d/.test(line)) return [];

  const candidates = [];
  for (const match of line.matchAll(/\d+(?:[.,]\d+| \d{3}(?!\d))*/g)) {
    // Look only at the number's immediate context, even on a very long line.
    const end = match.index + match[0].length;
    const before = line.slice(Math.max(0, match.index - 16), match.index).trimEnd();
    const after = line.slice(end, end + 48).trimStart();
    const token = after.match(SUFFIX)?.[0] ?? before.match(PREFIX)?.[0];
    const perPeriod = /^(?:\/|per\s+)(?:wk|week|mo|month|quarter|yr|year)\b/i.test(after);
    const bareAmount = labeled && !before && !/^(?:%|[- ]?(?:days?|hours?|weeks?|months?|years?)\b)/i.test(after);
    if (!token && !perPeriod && !bareAmount) continue;
    if (/[-−]$/.test(before) || /^%/.test(after)) continue;

    const amount = parsePriceAmount(match[0]);
    if (!Number.isFinite(amount)) continue;
    const candidate = { price: String(amount) };
    if (token) candidate.priceCurrency = SYMBOLS[token] ?? token.toUpperCase();
    const cadence = CADENCES.find(([, pattern]) => pattern.test(after))
      ?? CADENCES.find(([, pattern]) => pattern.test(before));
    if (cadence) candidate.priceCadence = cadence[0];
    if (!candidates.some(item => samePlan(item, candidate))) candidates.push(candidate);
    if (candidates.length === 2) break;
  }
  return candidates;
}

function inferIcp(inferred) {
  if (inferred.icp) {
    return;
  }

  const source = [inferred.headline, inferred.subhead, inferred.offer].filter(Boolean).join(" ");
  const match = source.match(/\bfor\s+([^.,:;!?]+?(?:founders?|teams?|agencies|freelancers?|creators?|marketers?|consultants?|operators?|recruiters?|parents?|developers?))\b/i);

  if (match) {
    inferred.icp = clean(match[1]);
  }
}

export function inferLandingPageFields(rawText = "") {
  const inferred = {};
  const lines = normalizeLines(rawText);
  const unlabeled = [];
  const labeledPrices = [];
  const otherPrices = [];

  // Reserve explicit labels before trying to classify free-form content.
  const unmarked = [];
  for (const line of lines) {
    const key = Object.keys(FIELD_LABELS).find((name) => FIELD_LABELS[name].test(line));
    if (key) {
      const value = clean(line.match(FIELD_LABELS[key])[2]);
      if (key === "price") labeledPrices.push(value);
      else setIfUseful(inferred, key, value);
    } else {
      unmarked.push(line);
    }
  }

  for (const line of unmarked) {
    const prices = priceCandidates(line, false);
    if (prices.length) {
      otherPrices.push(...prices);
    } else if (CTA_START.test(line) && line.length <= 76) {
      setIfUseful(inferred, "cta", line);
    } else if (/\d/.test(line) && PROOF_SIGNAL.test(line)) {
      setIfUseful(inferred, "proof", line);
    } else if (OBJECTION_SIGNAL.test(line)) {
      setIfUseful(inferred, "objection", line);
    } else {
      unlabeled.push(line);
    }
  }

  // With multiple plans the buyer must choose which one to evaluate.
  const prices = labeledPrices.length ? labeledPrices.flatMap((line) => priceCandidates(line, true)) : otherPrices;
  if (prices.length && prices.every(plan => samePlan(plan, prices[0]))) Object.assign(inferred, prices[0]);

  setIfUseful(inferred, "headline", unlabeled[0]);
  setIfUseful(inferred, "subhead", unlabeled[1]);
  setIfUseful(inferred, "offer", unlabeled[2]);
  inferIcp(inferred);

  return inferred;
}
