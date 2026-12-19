import { formatOfferTypeSummary, formatPriceSummary } from "../core/pricing.js";

function formatBreakdownLine(item) {
  const sign = item.points > 0 ? "+" : "";
  const max = item.max > 0 ? `/${item.max}` : "";

  return `${item.label}: ${sign}${item.points}${max} - ${item.detail}`;
}

export function buildCopyReport(analysis) {
  const bullets = analysis.bullets.map((bullet, index) => `${index + 1}. ${bullet}`).join("\n");
  const fixes = analysis.fixes.map((fix, index) => `${index + 1}. ${fix}`).join("\n");
  const breakdown = analysis.scoreBreakdown.map((item) => `- ${formatBreakdownLine(item)}`).join("\n");
  const rewrites = analysis.rewriteSuggestions.map((suggestion) => `${suggestion.label}: ${suggestion.text}`).join("\n");
  const offerType = formatOfferTypeSummary(analysis.submission);
  const price = formatPriceSummary(analysis.submission) || "Not provided";

  return [
    `Revenue Leak Roast | Clarity score: ${analysis.score}/100 (${analysis.leakLevel})`,
    "Higher scores mean clearer copy. English-language rules cannot predict sales.",
    `Offer type: ${offerType}`,
    `Price: ${price}`,
    "",
    "Score breakdown:",
    breakdown,
    "",
    `Summary: ${analysis.roast}`,
    "",
    "Priority issues:",
    bullets || "No priority issues detected.",
    "",
    "Practical fixes:",
    fixes || "Check the offer with buyers.",
    "",
    "Editing checklist:",
    rewrites,
  ].join("\n");
}

export function buildShareText({ score, leakLevel }) {
  return `Revenue Leak Roast: ${score}/100 (${leakLevel})`;
}
