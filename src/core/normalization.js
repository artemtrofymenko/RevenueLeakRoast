import {
  FIELD_KEYS, DEFAULT_OFFER_TYPE, OFFER_TYPE_LABELS, PRICE_CURRENCY_LABELS, PRICE_CADENCE_LABELS,
} from "../data/rules.js";

export function normalizeSubmission(rawSubmission = {}) {
  const normalized = Object.fromEntries(
    FIELD_KEYS.map((key) => [key, String(rawSubmission[key] ?? "").trim()]),
  );

  if (!Object.hasOwn(OFFER_TYPE_LABELS, normalized.offerType)) {
    normalized.offerType = DEFAULT_OFFER_TYPE;
  }

  if (!Object.hasOwn(PRICE_CURRENCY_LABELS, normalized.priceCurrency)) normalized.priceCurrency = "";
  if (!Object.hasOwn(PRICE_CADENCE_LABELS, normalized.priceCadence)) normalized.priceCadence = "";
  return normalized;
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

export function normalizeForMatching(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function hasPhrase(value, phrases) {
  const normalized = ` ${normalizeForMatching(value)} `;

  return phrases.some((phrase) => normalized.includes(` ${normalizeForMatching(phrase)} `));
}

export function countPhraseHits(value, phrases) {
  const normalized = ` ${normalizeForMatching(value)} `;

  return unique(
    phrases.filter((phrase) => normalized.includes(` ${normalizeForMatching(phrase)} `)),
  ).length;
}

export function hasConcreteNumber(value) {
  return /\b\d+([.,]\d+)?\b/.test(value);
}
