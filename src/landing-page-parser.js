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

function stripFieldLabel(line) {
  for (const pattern of Object.values(FIELD_LABELS)) {
    const match = line.match(pattern);
    if (match) {
      return clean(match[2]);
    }
  }

  return line;
}

function inferCurrency(priceLine) {
  if (/\bEUR\b|\u20ac/i.test(priceLine)) return "EUR";
  if (/\bGBP\b|\u00a3/i.test(priceLine)) return "GBP";
  if (/\bUSD\b|\$/i.test(priceLine)) return "USD";
  return "";
}

function inferCadence(priceLine) {
  if (/\bfree\b/i.test(priceLine)) return "one-time-forever";
  if (/\b(week|weekly)\b/i.test(priceLine)) return "weekly";
  if (/\b(month|monthly)\b/i.test(priceLine)) return "monthly";
  if (/\b(quarter|quarterly)\b/i.test(priceLine)) return "quarterly";
  if (/\b(year|yearly|annual)\b/i.test(priceLine)) return "yearly";
  if (/\b(one[- ]?time|lifetime|forever)\b/i.test(priceLine)) return "one-time-forever";
  return "";
}

function inferPrice(inferred, priceLine) {
  if (!priceLine || inferred.price) {
    return;
  }

  if (/\bfree\b/i.test(priceLine)) {
    inferred.price = "Free";
  } else {
    const amount = priceLine.replace(/\s+/g, "").match(/\d+(?:[.,]\d+)?/);
    if (!amount) {
      return;
    }
    inferred.price = amount[0].replace(/,/g, "");
  }

  const currency = inferCurrency(priceLine);
  const cadence = inferCadence(priceLine);

  if (currency) inferred.priceCurrency = currency;
  if (cadence) inferred.priceCadence = cadence;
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

function applyLabeledLine(inferred, line) {
  for (const [key, pattern] of Object.entries(FIELD_LABELS)) {
    const match = line.match(pattern);

    if (!match) {
      continue;
    }

    if (key === "price") {
      inferPrice(inferred, match[2]);
    } else {
      setIfUseful(inferred, key, match[2]);
    }

    return true;
  }

  return false;
}

export function inferLandingPageFields(rawText = "") {
  const inferred = {};
  const lines = normalizeLines(rawText);
  const unlabeled = [];

  for (const line of lines) {
    if (applyLabeledLine(inferred, line)) {
      continue;
    }

    if (/\d/.test(line) && (/[\u20ac\u00a3$]/.test(line) || /\b(usd|eur|gbp|free|month|year|week|one[- ]?time)\b/i.test(line))) {
      inferPrice(inferred, line);
      continue;
    }

    if (!inferred.cta && CTA_START.test(line) && line.length <= 76) {
      inferred.cta = stripFieldLabel(line);
      continue;
    }

    if (!inferred.proof && /\d/.test(line) && PROOF_SIGNAL.test(line)) {
      inferred.proof = stripFieldLabel(line);
      continue;
    }

    if (!inferred.objection && OBJECTION_SIGNAL.test(line)) {
      inferred.objection = stripFieldLabel(line);
      continue;
    }

    unlabeled.push(line);
  }

  setIfUseful(inferred, "headline", unlabeled[0]);
  setIfUseful(inferred, "subhead", unlabeled[1]);
  setIfUseful(inferred, "offer", unlabeled[2]);
  inferIcp(inferred);

  return inferred;
}
