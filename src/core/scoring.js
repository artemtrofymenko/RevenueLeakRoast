import { FIELD_KEYS } from "../data/rules.js";
import { normalizeSubmission, unique } from "./normalization.js";
import { addBreakdown, getSortedIssues, getScoreCeiling } from "./rubric.js";
import { parsePriceAmount } from "./price-input.js";
import { scorePrice } from "./pricing.js";
import { evaluateProof, scoreProof } from "./proof.js";
import { scoreAudience, scoreCopyText, scoreCta, scoreObjection, scoreDifferentiation, evaluateTone } from "./copy.js";
import { buildRewriteSuggestions } from "./recommendations.js";

export function analyzeSubmission(rawSubmission = {}) {
  const submission = normalizeSubmission(rawSubmission);
  const tags = [];
  const issues = [];
  const scoreBreakdown = [];
  const free = parsePriceAmount(submission.price) === 0;
  const missingFields = FIELD_KEYS.filter(key =>
    !submission[key] && !(free && (key === "priceCurrency" || key === "priceCadence")));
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

  if (cappedScore !== rawScore) {
    addBreakdown(
      scoreBreakdown,
      "critical-cap",
      "Score adjustment",
      cappedScore - rawScore,
      0,
      rawScore < 0 ? "The score cannot fall below zero."
        : `${sortedIssues.find(issue => issue.scoreCeiling === scoreCeiling)?.dimension ?? "Overall"} limits this score to ${scoreCeiling}.`,
    );
  }

  const orderedTags = unique([...sortedIssues.map((issue) => issue.tag), ...tags]);
  const priorities = sortedIssues.slice(0, 3);
  const roast = priorities[0]?.message ?? "No priority issues detected. Check the copy with buyers.";
  const bullets = priorities.map((issue) => issue.message);
  const fixes = priorities.map((issue) => issue.fix);
  const rewriteSuggestions = buildRewriteSuggestions(submission, sortedIssues);

  return {
    submission,
    score: cappedScore,
    rawScore,
    scoreCeiling,
    leakLevel: getLeakLevel(cappedScore),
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
  if (score >= 80) return "Clear offer";
  if (score >= 60) return "Room to improve";
  if (score >= 40) return "Needs work";
  return "Missing essentials";
}
