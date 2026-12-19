const TOP_ISSUE_LABELS = {
  "enterprise-trust-gap": "Explain the buying process",
  "beta-proof-gap": "Show what testers achieved",
  "unclear-price": "Clarify the amount",
  "missing-price": "Show the price",
  "price-value-mismatch": "Fix price proof first",
  "catastrophic-price": "Fix price path first",
  "proof-value-mismatch": "Proof must earn the price",
  "no-proof": "Strengthen the evidence",
  "activity-proof": "Strengthen the evidence",
  "weak-cta": "Clarify the next step",
  "generic-headline": "Headline is too vague",
  "thin-subhead": "Subhead is too thin",
  "thin-offer": "Offer is too blurry",
  "vague-icp": "Buyer is too broad",
  "missing-objection": "Objection is unanswered",
  "ai-wrapper-risk": "Clarify the AI workflow",
  "hostile-tone": "Review the tone",
};

const CTA_GUIDANCE = {
  "saas-subscription": "Tell readers whether the next step starts a trial, opens a demo or creates an account.",
  "one-time-service": "Say what the customer can book or request and when you will reply.",
  "local-service": "Name the service and let customers check a time or request a quote.",
  "ecommerce-product": "Use the product name and tell shoppers whether they choose options or add it to the cart.",
  "free-lead-magnet": "Name the resource and say how the reader will receive it.",
  "enterprise-sales-led": "State who joins the call and what the buyer will see.",
  "agency-sprint": "Tell the buyer what to bring to the first call and what they will leave with.",
  "course-coaching": "Make the next step clear, such as viewing the syllabus or reserving a seat.",
  "browser-tool": "Say which browser is supported and what happens after installation.",
};

export function buildRewriteSuggestions(submission, issues) {
  const has = (id) => issues.some((issue) => issue.id === id);
  return [
    { label: "Headline", text: has("ai-wrapper-risk")
      ? "Name the input, the workflow and the decision your customer can make afterward."
      : "Describe one outcome in the words your buyer would use." },
    { label: "CTA", text: CTA_GUIDANCE[submission.offerType] },
    { label: "Proof", text: has("no-proof") || has("activity-proof")
      ? "If you have a verified customer result, add the starting point, change and timeframe."
      : "Check that the evidence supports this specific offer and that you have permission to publish it." },
    { label: "Price", text: has("missing-price")
      ? "State the price or explain how to get a quote."
      : "Check the billing period, scope and any extra fees next to the price." },
  ];
}

export function getTopIssueBadge(analysis = {}) {
  const issue = analysis.issues?.[0];

  if (!issue) {
    return {
      label: "No priority issues",
      detail: "Ask a reader to explain the offer in their own words.",
    };
  }

  return {
    label: TOP_ISSUE_LABELS[issue.id] ?? issue.dimension ?? "Fix the first leak",
    detail: issue.fix || issue.message || "Fix the highest-risk leak before buying traffic.",
  };
}
