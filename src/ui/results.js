import { getTopIssueBadge } from "../core/recommendations.js";
import { formatPriceSummary, formatOfferTypeSummary } from "../core/pricing.js";

const byId = id => document.getElementById(id);
const change = n => n > 0 ? "+" + n : String(n);
const node = (tag, text, className) => {
  const item = document.createElement(tag);
  if (text !== undefined) item.textContent = text;
  if (className) item.className = className;
  return item;
};

function checklistItem(title, text, copy, index) {
  const item = node("li");
  if (index !== undefined) item.append(node("span", String(index + 1).padStart(2, "0"), "number"));
  const body = node("div");
  body.append(node("h3", title), node("p", text));
  const button = node("button", "Copy", "smallCopy");
  button.type = "button";
  button.setAttribute("aria-label", "Copy suggestion: " + title);
  button.addEventListener("click", () => copy(text, button));
  item.append(body, button);
  return item;
}

function rubricRow(row) {
  const group = node("details");
  const heading = node("summary");
  heading.append(node("span", row.label));
  if (row.max) {
    const progress = node("progress");
    progress.setAttribute("aria-label", row.label);
    progress.max = row.max;
    progress.value = row.points;
    heading.append(progress);
  } else {
    heading.append(node("span", "Adjustment", "muted"));
  }
  heading.append(node("strong", row.max ? row.points + "/" + row.max : change(row.points)));
  group.append(heading, node("p", row.detail));
  return group;
}

function version(title, { submission: s }) {
  const block = node("div");
  block.append(node("h3", title));
  const list = node("dl");
  for (const [label, value] of [
    ["Audience", s.icp], ["Headline", s.headline], ["Subhead", s.subhead], ["Offer", s.offer],
    ["Type", formatOfferTypeSummary(s)], ["Price", formatPriceSummary(s)],
    ["CTA", s.cta], ["Proof", s.proof], ["Objection", s.objection],
  ]) {
    list.append(node("dt", label), node("dd", value || "Missing"));
  }
  block.append(list);
  return block;
}

function renderDiff(diff, drafts) {
  byId("changeHeading").textContent = diff.before + " → " + diff.after + " / 100";
  byId("delta").textContent = change(diff.delta) + (Math.abs(diff.delta) === 1 ? " point" : " points");
  byId("delta").className = diff.delta < 0 ? "loss" : "gain";
  byId("rows").replaceChildren(...diff.rows.map(row => {
    const tr = node("tr");
    const direction = row.delta < 0 ? "loss" : row.delta ? "gain" : "muted";
    tr.append(node("th", row.label), node("td", row.before), node("td", row.after),
      node("td", change(row.delta), direction));
    return tr;
  }));
  for (const key of ["resolved", "added"]) {
    const names = diff[key].map(issue => getTopIssueBadge({ issues: [issue] }).label);
    const prefix = key === "resolved" ? "Resolved" : "New";
    byId(key).textContent = prefix + " (" + names.length + "): " + (names.join(", ") || "None");
  }
  byId("versions").replaceChildren(version("Before", drafts.before), version("After", drafts.current));
}

export function selectView(id) {
  for (const button of document.querySelectorAll("[data-view]")) {
    const active = button.dataset.view === id;
    button.setAttribute("aria-pressed", String(active));
    byId(button.dataset.view).hidden = !active;
  }
}

export function renderResults(drafts, copy) {
  const analysis = drafts.current;
  const diff = drafts.comparison();
  const { score, leakLevel, issues, scoreBreakdown, rewriteSuggestions } = analysis;
  byId("scoreValue").textContent = score;
  byId("arc").setAttribute("stroke-dasharray", score + " 100");
  byId("level").textContent = leakLevel;
  byId("summary").textContent = issues.length
    ? issues.length + (issues.length === 1 ? " issue found" : " issues found") + " · " + getTopIssueBadge(analysis).label
    : "No priority issues detected. Check the message with buyers.";
  byId("saveBefore").hidden = Boolean(diff);
  byId("resetBefore").hidden = !diff;
  byId("compareHint").textContent = diff
    ? "Before " + diff.before + "  →  After " + score + "  (" + change(diff.delta) + ")"
    : "Compare with your next edit";
  byId("compareIntro").hidden = Boolean(diff);
  byId("differences").hidden = !diff;
  if (diff) renderDiff(diff, drafts);
  const items = issues.map((issue, i) => checklistItem(
    getTopIssueBadge({ issues: [issue] }).label, issue.fix, copy, i,
  ));
  if (!items.length) items.push(node("li", "Ask a potential buyer what they expect after clicking.", "empty"));
  const remaining = items.slice(3);
  byId("issues").replaceChildren(...items.slice(0, 3));
  byId("moreIssues").hidden = !remaining.length;
  byId("remainingCount").textContent = remaining.length + (remaining.length === 1 ? " more issue" : " more issues");
  byId("remainingIssues").replaceChildren(...remaining);
  byId("ledger").replaceChildren(...scoreBreakdown.map(rubricRow));
  byId("suggestions").replaceChildren(...rewriteSuggestions.map(item => checklistItem(item.label, item.text, copy)));
}
