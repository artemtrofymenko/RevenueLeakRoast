import { ACTIVITY_PROOF_PHRASES, OUTCOME_PHRASES, PROOF_CONTEXT_PHRASES } from "../data/phrases.js";
import { clamp, countPhraseHits, hasConcreteNumber, hasPhrase } from "./normalization.js";
import { addIssue } from "./rubric.js";

export function evaluateProof(proof) {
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

  // Exclude explicit zero baselines from zero-adoption checks. A decimal
  // fraction such as "1.0 customers" must not be read as a standalone zero.
  const current = proof.replace(/\bfrom\s+(?:0|zero|no)\s+(?:(?:paying|active|new)\s+)?(?:customers?|clients?|sales|revenue|users?|purchases?|subscribers?)\s+to\s+(?=[1-9])/gi, "");
  const zeroAdoption = /(?<![\w.,])(?:no|zero|0(?:[.,]0+)?)\s+(?:(?:paying|active|new)\s+)?(?:customers?|clients?|sales|revenue|users?|purchases?|subscribers?)\b/i;
  if (zeroAdoption.test(current)) {
    return {
      points: 2,
      strength: 2,
      tag: "no-proof",
      detail: "No positive adoption or sales outcome is established.",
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
  if (/\b(before|after|last|months?|years?|weeks?|days?|private beta)\b/i.test(proof)) points += 2;

  if (activityOnly) {
    points = Math.min(points, 5);
  }

  points = clamp(points, 1, 14);

  if (points >= 9) {
    return {
      points,
      strength: points,
      tag: "credible-proof",
      detail: "The text includes specific evidence. Confirm it with the original source.",
      activityOnly,
      outcomeBacked,
    };
  }

  points = Math.min(points, 6);

  return {
    points,
    strength: points,
    tag: activityOnly ? "activity-proof" : "no-proof",
    detail: activityOnly ? "Activity metrics are weaker than buyer-risk proof." : "Add a customer context or a measurable outcome.",
    activityOnly,
    outcomeBacked,
  };
}

export function scoreProof(submission, proofEvaluation, tags, issues) {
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
        ? "Activity counts alone leave the customer outcome unclear."
        : "The offer needs clearer evidence of a customer result.",
      fix: "Add a verified customer result. Include the starting point, the change and how long it took.",
      scoreDelta: proofEvaluation.points - 14,
    });
  }

  return { points: proofEvaluation.points, detail: proofEvaluation.detail };
}
