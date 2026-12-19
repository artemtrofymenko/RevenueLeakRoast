import {
  AI_WRAPPER_PHRASES, BUYER_WORDS, CTA_VERBS, GENERIC_CTA_PHRASES, GENERIC_PHRASES,
  HOSTILE_PHRASES, MECHANISM_PHRASES, OUTCOME_PHRASES,
} from "../data/phrases.js";
import { clamp, countPhraseHits, hasConcreteNumber, hasPhrase, normalizeForMatching, unique } from "./normalization.js";
import { addIssue } from "./rubric.js";

export function scoreAudience(value, tags, issues) {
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
      message: "The description does not narrow down who would buy this.",
      fix: "Name the buyer, stage, budget, and urgent buying moment.",
      scoreDelta: points - 12,
    });
  }

  return { points, detail: points >= 8 ? "Buyer and buying context are specific." : "Buyer context is still broad." };
}

const COPY_EDITS = {
  Headline: "Name the outcome and the work your buyer can skip. Keep it specific to this offer.",
  Subhead: "Explain how the product delivers on the headline. Include one concrete step.",
  Offer: "List what the buyer gets, when it arrives and what is included in the price.",
};

export function scoreCopyText({ value, max, targetLength, genericPenaltyTag, strongTag, dimension, tags, issues }) {
  if (!value) {
    tags.push(genericPenaltyTag);
    addIssue(issues, {
      id: genericPenaltyTag,
      tag: genericPenaltyTag,
      severity: "medium",
      dimension,
      evidence: "Missing field.",
      message: `${dimension} is missing.`,
      fix: COPY_EDITS[dimension],
      scoreDelta: -max,
    });
    return { points: 0, detail: `${dimension} is missing.` };
  }

  const words = new Set(normalizeForMatching(value).split(" "));
  const lengthRatio = clamp(value.length / targetLength, 0, 1);
  const generic = hasPhrase(value, GENERIC_PHRASES);
  const mechanismHits = countPhraseHits(value, MECHANISM_PHRASES);
  const outcomeHits = countPhraseHits(value, OUTCOME_PHRASES);
  let points = max * (0.2 + lengthRatio * 0.55);

  if (hasConcreteNumber(value)) points += 1;
  if (mechanismHits > 0) points += 2;
  if (outcomeHits > 0) points += 1;
  if (generic) points -= max * 0.35;
  if (words.size < 3) points = Math.min(points, 3);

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
      message: `${dimension} needs a more specific description.`,
      fix: COPY_EDITS[dimension],
      scoreDelta: points - max,
    });
  }

  return {
    points,
    detail: generic ? "Generic wording reduced this score." : points >= max * 0.62
      ? "The wording meets the checklist threshold." : "Explain what changes for the buyer.",
  };
}

export function scoreCta(value, tags, issues) {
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
  const words = new Set(normalized.split(" "));
  const hasVerb = CTA_VERBS.some((verb) => words.has(verb));
  const generic = hasPhrase(value, GENERIC_CTA_PHRASES);
  const outcomeHits = countPhraseHits(value, OUTCOME_PHRASES) + countPhraseHits(value, ["report", "review", "slot", "cohort", "kit", "extension", "trial", "demo", "quote", "cart", "appointment", "sample"]);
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
      message: "The call to action leaves the next step unclear.",
      fix: "Name the result of the click, such as a trial, sample or quote.",
      scoreDelta: points - 10,
    });
  }

  return { points, detail: points >= 8 ? "CTA previews a payoff." : "CTA is generic or low-commitment." };
}

export function scoreObjection(value, tags, issues) {
  if (value && value.length >= 28 && new Set(normalizeForMatching(value).split(" ")).size >= 4) {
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

export function scoreDifferentiation(submission, tags, issues) {
  if (hasAiWrapperRisk(submission)) {
    tags.push("ai-wrapper-risk");
    addIssue(issues, {
      id: "ai-wrapper-risk",
      tag: "ai-wrapper-risk",
      severity: "high",
      dimension: "Differentiation",
      evidence: [submission.headline, submission.subhead, submission.offer].filter(Boolean).join(" "),
      message: "AI features dominate the pitch. The buyer’s workflow is hard to identify.",
      fix: "Show which step the tool completes and what the user receives.",
      scoreDelta: -6,
      scoreCeiling: 45,
    });
    return { points: 0, detail: "Several generic AI claims appear together." };
  }

  const combined = [submission.headline, submission.subhead, submission.offer].join(" ");
  if (!combined.trim()) return { points: 0, detail: "No offer copy to evaluate." };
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

export function evaluateTone(submission, tags, issues) {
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
    fix: "Describe the problem without insulting the reader.",
    scoreDelta: penalty,
    scoreCeiling: 58,
  });

  return { points: penalty, detail: `Hostile wording detected: ${hostileHits.join(", ")}.` };
}

function hasAiWrapperRisk(submission) {
  const text = [submission.headline, submission.subhead, submission.offer].join(" ");
  // A single brand name or a privacy disclaimer is not a product category.
  return countPhraseHits(text, AI_WRAPPER_PHRASES) >= 2 ||
    (hasPhrase(text, ["ai powered", "ai writing"]) && hasPhrase(text, GENERIC_PHRASES.filter(p => p !== "ai powered")));
}
