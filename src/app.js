import { analyzeSubmission, buildCopyReport } from "./scoring.js";
import { downloadCanvas, renderCard } from "./card.js";
import { DEMO_PRESETS } from "./demo-presets.js";

const form = document.querySelector("#roastForm");
const scoreValue = document.querySelector("#scoreValue");
const leakLevel = document.querySelector("#leakLevel");
const roastText = document.querySelector("#roastText");
const bulletList = document.querySelector("#bulletList");
const fixList = document.querySelector("#fixList");
const scoreBreakdownList = document.querySelector("#scoreBreakdownList");
const rewriteSuggestionsList = document.querySelector("#rewriteSuggestionsList");
const copyReport = document.querySelector("#copyReport");
const canvas = document.querySelector("#resultCanvas");
const demoSelect = document.querySelector("#demoSelect");
const copyButton = document.querySelector("#copyButton");
const downloadButton = document.querySelector("#downloadButton");
const shareButton = document.querySelector("#shareButton");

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
      item.append(label, text);
      return item;
    }),
  );
}

function updateResult(analysis) {
  currentAnalysis = analysis;
  scoreValue.textContent = String(analysis.score);
  leakLevel.textContent = `${analysis.leakLevel} - ${analysis.estimatedLeak}`;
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
  fixList.replaceChildren(
    ...analysis.fixes.map((fix) => {
      const item = document.createElement("li");
      item.textContent = fix;
      return item;
    }),
  );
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

function loadDemo(index = 0) {
  const preset = DEMO_PRESETS[index] ?? DEMO_PRESETS[0];
  setFormValues(preset.values);
  demoSelect.value = String(DEMO_PRESETS.indexOf(preset));
  updateResult(analyzeSubmission(preset.values));
  setAppState("demo");
}

function mountDemoOptions() {
  demoSelect.replaceChildren(
    ...DEMO_PRESETS.map((preset, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = preset.name;
      return option;
    }),
  );
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateFromForm();
  setAppState("analyzed");
});

form.addEventListener("input", updateFromForm);
form.addEventListener("change", updateFromForm);

demoSelect.addEventListener("change", () => {
  loadDemo(Number(demoSelect.value));
});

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

shareButton.addEventListener("click", () => {
  const shareText = [
    `My Revenue Leak Score: ${currentAnalysis.score}/100`,
    currentAnalysis.roast,
    "Fix the leaks before you buy ads.",
  ].join("\n");
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
  window.open(shareUrl, "_blank", "noopener,noreferrer");
  setAppState("shared");
});

mountDemoOptions();
loadDemo(1);
