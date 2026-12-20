import { inferLandingPageFields } from "../parsers/landing-page.js";
import { FIELD_KEYS } from "../data/rules.js";
import { normalizeSubmission } from "../core/normalization.js";
import { analyzeSubmission } from "../core/scoring.js";
import { compareAnalyses } from "../core/comparison.js";

export function exampleText(values) {
  const { price, priceCurrency, priceCadence } = values;
  const period = priceCadence === "one-time-forever" ? "one-time" : priceCadence;
  return [
    "Audience: " + values.icp,
    "Headline: " + values.headline,
    "Subhead: " + values.subhead,
    "Offer: " + values.offer,
    "Price: " + (price === "Free" ? "Free" : [price, priceCurrency, period].join(" ")),
    "CTA: " + values.cta,
    "Proof: " + values.proof,
    "Objection: " + values.objection,
  ].join("\n");
}

// The last analyzed source and field corrections are distinct. Invalidating
// a view never mutates the saved baseline or the user's last good draft.
export class Drafts {
  current = null;
  before = null;
  text = "";
  edited = false;

  pending(text) {
    return text.trim() !== this.text;
  }

  load(text, values) {
    this.text = text.trim();
    this.edited = false;
    this.current = analyzeSubmission(values);
  }

  analyze(text, offerType) {
    if (!text.trim() || (!this.current && this.edited && !this.pending(text))) return false;
    if (this.pending(text) || !this.current) {
      this.load(text, { ...inferLandingPageFields(text), offerType });
    }
    return true;
  }

  edit(values) {
    const input = normalizeSubmission(values);
    this.edited = true;
    const useful = FIELD_KEYS.some(key =>
      !["offerType", "priceCurrency", "priceCadence"].includes(key) && input[key]);
    this.current = useful ? analyzeSubmission(input) : null;
  }

  saveBefore() {
    if (this.current) this.before = this.current;
  }

  comparison() {
    return this.before && this.current ? compareAnalyses(this.before, this.current) : null;
  }
}
