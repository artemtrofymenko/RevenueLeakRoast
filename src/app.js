import { inferLandingPageFields } from "./landing-page-parser.js";
import { FIELD_KEYS, analyzeSubmission, buildCopyReport, buildShareText, getTopIssueBadge } from "./scoring.js";
import { downloadCanvas, renderCard } from "./ui/card.js";
import { DEMO_PRESETS } from "./demo-presets.js";

const form = document.querySelector("#roastForm");
const scoreValue = document.querySelector("#scoreValue");
const leakLevel = document.querySelector("#leakLevel");
const topIssueBadge = document.querySelector("#topIssueBadge");
const roastText = document.querySelector("#roastText");
const bulletList = document.querySelector("#bulletList");
const fixList = document.querySelector("#fixList");
const scoreBreakdownList = document.querySelector("#scoreBreakdownList");
const rewriteSuggestionsList = document.querySelector("#rewriteSuggestionsList");
const copyReport = document.querySelector("#copyReport");
const canvas = document.querySelector("#resultCanvas");
const demoSelect = document.querySelector("#demoSelect");
const landingPaste = document.querySelector("#landingPaste");
const inferButton = document.querySelector("#inferButton");
const copyButton = document.querySelector("#copyButton");
const status = document.querySelector("#status");
const results = document.querySelector("[data-result-panel]");
let appliedPaste = "";
let edited = false;
const downloadButton = document.querySelector("#downloadButton");
const shareButton = document.querySelector("#shareButton");

const EMPTY_FORM_VALUES = Object.fromEntries(FIELD_KEYS.map((key) => [key, ""]));
EMPTY_FORM_VALUES.offerType = "saas-subscription";
EMPTY_FORM_VALUES.priceCurrency = "EUR";
EMPTY_FORM_VALUES.priceCadence = "one-time-forever";

let currentAnalysis = analyzeSubmission({});

function setAppState(state) {
  document.documentElement.dataset.appState = state;
}

function getFormSubmission() {
  return Object.fromEntries(new FormData(form).entries());
}

function updateFromForm() {
  updateResult(analyzeSubmission(getFormSubmission()));
  setAppState("editing");
}

function formatPoints(points) {
  return points > 0 ? `+${points}` : String(points);
}

function renderScoreBreakdown(scoreBreakdown) {
  scoreBreakdownList.replaceChildren(
    ...scoreBreakdown.map((entry) => {
      const item = document.createElement("li");
      const points = document.createElement("strong");
      const detail = document.createElement("span");
      const max = entry.max > 0 ? `/${entry.max}` : "";

      points.textContent = `${formatPoints(entry.points)}${max} `;
      points.dataset.scoreSign = entry.points < 0 ? "negative" : entry.points > 0 ? "positive" : "neutral";
      detail.textContent = `${entry.label}: ${entry.detail}`;

      item.append(points, detail);
      return item;
    }),
  );
}

function renderRewriteSuggestions(rewriteSuggestions) {
  rewriteSuggestionsList.replaceChildren(
    ...rewriteSuggestions.map((suggestion) => {
      const item = document.createElement("li");
      const label = document.createElement("strong");
      const text = document.createElement("span");

      label.textContent = `${suggestion.label}: `;
      text.textContent = suggestion.text;
      item.append(label, text, createCopyButton(`${suggestion.label}: ${suggestion.text}`, "rewrite"));
      return item;
    }),
  );
}

function renderFixes(fixes) {
  fixList.replaceChildren(
    ...fixes.map((fix) => {
      const item = document.createElement("li");
      const text = document.createElement("span");

      text.textContent = fix;
      item.append(text, createCopyButton(fix, "fix"));
      return item;
    }),
  );
}

function createCopyButton(text, kind) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "inline-copy";
  button.setAttribute("data-copy-kind", kind);
  button.textContent = "Copy";

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
    } catch {
      button.textContent = "Copy blocked";
    }
    setTimeout(() => {
      button.textContent = "Copy";
    }, 1100);
  });

  return button;
}

function updateResult(analysis) {
  currentAnalysis = analysis;
  results.hidden = false;
  const topIssue = getTopIssueBadge(analysis);

  scoreValue.textContent = String(analysis.score);
  leakLevel.textContent = analysis.leakLevel;
  topIssueBadge.textContent = topIssue.label;
  topIssueBadge.title = topIssue.detail;
  roastText.textContent = analysis.roast;
  renderScoreBreakdown(analysis.scoreBreakdown);
  renderRewriteSuggestions(analysis.rewriteSuggestions);
  bulletList.replaceChildren(
    ...analysis.bullets.map((bullet) => {
      const item = document.createElement("li");
      item.textContent = bullet;
      return item;
    }),
  );
  renderFixes(analysis.fixes);
  copyReport.value = buildCopyReport(analysis);
  renderCard(canvas, analysis);
}

function setFormValues(values) {
  for (const [key, value] of Object.entries(values)) {
    const field = form.elements.namedItem(key);
    if (field) {
      field.value = value;
    }
  }
}

function resetFormValues() {
  setFormValues(EMPTY_FORM_VALUES);
}

function loadDemo(index = 0) {
  const preset = DEMO_PRESETS[index] ?? DEMO_PRESETS[0];
  landingPaste.value = appliedPaste = "";
  edited = false;
  status.textContent = "";
  setFormValues(preset.values);
  demoSelect.value = String(DEMO_PRESETS.indexOf(preset));
  updateResult(analyzeSubmission(preset.values));
  setAppState("demo");
}

function mountDemoOptions() {
  demoSelect.replaceChildren(
    new Option("Custom offer", ""),
    ...DEMO_PRESETS.map((preset, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = preset.name;
      return option;
    }),
  );
}

function applyPaste() {
  const text = landingPaste.value.trim();
  if (!text || text === appliedPaste) {
    status.textContent = text ? "These fields are already applied." : "Paste text first. Your fields are unchanged.";
    return;
  }
  if (edited && !window.confirm("Replace your edited fields with this new text?")) return;
  const inferred = inferLandingPageFields(text);
  resetFormValues();
  setFormValues(inferred);
  appliedPaste = text;
  edited = false;
  demoSelect.value = "";
  updateFromForm();
  status.textContent = "Review the inferred fields, especially offer type, price, currency and billing period.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (landingPaste.value.trim() && landingPaste.value.trim() !== appliedPaste) return applyPaste();
  updateFromForm();
  status.textContent = `Offer analyzed. Score ${currentAnalysis.score} out of 100.`;
});
form.querySelector('[type="submit"]').disabled = false;

landingPaste.addEventListener("input", () => {
  const value = landingPaste.value.trim();
  results.hidden = Boolean(value && value !== appliedPaste);
  if (!results.hidden) updateFromForm();
  status.textContent = results.hidden ? "New text. Analyze it to refresh the results." : "";
});

form.addEventListener("input", () => {
  edited = true;
  demoSelect.value = "";
  if (!results.hidden) updateFromForm();
});

demoSelect.addEventListener("change", () => {
  if (!demoSelect.value) return;
  if ((edited || landingPaste.value.trim()) && !window.confirm("Replace the current text with this example?")) {
    demoSelect.value = "";
    return;
  }
  loadDemo(Number(demoSelect.value));
});

inferButton.addEventListener("click", applyPaste);

copyButton.addEventListener("click", async () => {
  copyReport.select();
  try {
    await navigator.clipboard.writeText(copyReport.value);
    copyButton.textContent = "Copied";
    setAppState("copied");
  } catch {
    copyButton.textContent = "Selected";
    setAppState("selected");
  }
  setTimeout(() => {
    copyButton.textContent = "Copy report";
    if (document.documentElement.dataset.appState === "copied" || document.documentElement.dataset.appState === "selected") {
      setAppState("analyzed");
    }
  }, 1200);
});

downloadButton.addEventListener("click", () => {
  downloadCanvas(canvas);
  setAppState("downloaded");
});

shareButton.addEventListener("click", async () => {
  const shareText = buildShareText(currentAnalysis);
  try {
    await navigator.clipboard.writeText(shareText);
    shareButton.textContent = "Share text copied";
    setAppState("share-copied");
  } catch {
    shareButton.textContent = "Copy blocked";
    setAppState("share-copy-blocked");
  }
  setTimeout(() => {
    shareButton.textContent = "Copy share text";
    if (document.documentElement.dataset.appState === "share-copied" || document.documentElement.dataset.appState === "share-copy-blocked") {
      setAppState("analyzed");
    }
  }, 1400);
});

mountDemoOptions();
loadDemo(1);
