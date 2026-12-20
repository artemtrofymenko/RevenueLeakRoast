// Only permanent free offers and explicit card notes qualify. A trial or
// a free add-on says nothing about the price of the plan.
export function isFreePrice(input) {
  const text = input.trim().replace(/[.!]$/, "").trim();
  const offer = /^free(?: forever)?(?:\s*\(([^()]+)\)|\s*[,–—-]\s*(.+))?$/i.exec(text);
  if (!offer) return false;
  const note = offer[1] ?? offer[2];
  return !note || /^no (?:credit )?card (?:required|needed)$/i.test(note.trim());
}

// Treat one or two trailing digits as cents. Three digits must be a valid
// thousands group, including in the existing "1,500" and "4,500" examples.
export function parsePriceAmount(value) {
  const input = String(value ?? "").trim().replace(/\s+/gu, " ");
  if (isFreePrice(input)) return 0;

  const grouped = /^\d{1,3}([., ])\d{3}(?:\1\d{3})*(?:([.,])\d{1,2})?$/.exec(input);
  let normalized = input;
  if (grouped) {
    if (grouped[1] === grouped[2]) return Number.NaN;
    normalized = input.replaceAll(grouped[1], "");
  } else if (!/^\d+(?:[.,]\d{1,2})?$/.test(input)) {
    return Number.NaN;
  }

  const amount = Number(normalized.replace(",", "."));
  return Number.isFinite(amount) && amount <= Number.MAX_SAFE_INTEGER / 100 ? amount : Number.NaN;
}
