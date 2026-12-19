// Stable public entry point for consumers and independent regression checks.
export { FIELD_KEYS } from "./data/rules.js";
export { normalizeSubmission } from "./core/normalization.js";
export { analyzeSubmission, getLeakLevel } from "./core/scoring.js";
export { formatPriceSummary, formatOfferTypeSummary } from "./core/pricing.js";
export { getTopIssueBadge } from "./core/recommendations.js";
export { buildCopyReport, buildShareText } from "./ui/report.js";
