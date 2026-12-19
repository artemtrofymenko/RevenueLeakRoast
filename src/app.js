import { DEMO_PRESETS } from "./data/demo-presets.js";
import { invoiceExample, invoiceRewrite } from "./data/example.js";
import { Drafts, exampleText } from "./ui/drafts.js";
import { renderResults, selectView } from "./ui/results.js";
import { buildCopyReport, buildShareText } from "./ui/report.js";
import { prepareDownload, renderCard } from "./ui/card.js";
import { formatComparison } from "./core/comparison.js";

const el = id => document.getElementById(id);
const form = el("roastForm");
const source = el("landingPaste");
const type = el("offerType");
const demo = el("demoSelect");
const fields = el("fields");
const drafts = new Drafts();
const examples = [{ name: "Invoice reminders", values: invoiceExample }, ...DEMO_PRESETS];
let noticeTimer;

function notify(message) {
  el("status").textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { el("status").textContent = ""; }, 3000);
}

async function copy(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    notify("Copied to clipboard");
    if (button) {
      const original = button.dataset.label ??= button.textContent;
      button.textContent = "Copied";
      setTimeout(() => { button.textContent = original; }, 1200);
    }
  } catch {
    el("copyText").value = text;
    el("manualCopy").showModal();
    el("copyText").select();
  }
}

function syncFields() {
  for (const field of form.elements) {
    if (field.name && field !== type) field.value = drafts.current?.submission[field.name] ?? "";
  }
  if (drafts.current) type.value = drafts.current.submission.offerType;
}

function render() {
  const pending = drafts.pending(source.value);
  const ready = Boolean(drafts.current && !pending);
  if (ready) type.value = drafts.current.submission.offerType;
  el("editorTitle").textContent = !pending && demo.value ? "Example copy" : "Your copy";
  const words = source.value.trim().match(/\S+/g)?.length ?? 0;
  el("wordCount").textContent = words + (words === 1 ? " word" : " words");
  el("report").hidden = !ready;
  el("waiting").hidden = ready;
  el("pending").hidden = !pending;
  el("undo").hidden = !drafts.current;
  fields.hidden = pending;
  el("analyzeLabel").textContent = pending && drafts.edited ? "Replace fields and analyze" : "Analyze offer";
  el("pendingMessage").textContent = !words ? "No copy entered. Undo to restore the previous draft." : drafts.edited
    ? "Analyzing new text replaces your field edits." : "New text is ready for review.";
  el("waitText").textContent = pending && drafts.current
    ? "The text changed. Analyze the new copy or undo the edit to return to your last result."
    : "Paste an offer or fill in the individual fields to see your score.";
  el("hint").textContent = drafts.edited && !pending ? "Using your field edits" : "English copy · One offer at a time";
  if (!ready) {
    el("fieldCount").textContent = "";
    return;
  }
  const missing = drafts.current.missingFields.length;
  el("fieldCount").textContent = missing ? missing + " missing" : "";
  el("tryRewrite").hidden = demo.value !== "0";
  renderResults(drafts, copy);
}

function showExample(index) {
  const { values } = examples[index];
  demo.value = String(index);
  drafts.before = null;
  source.value = exampleText(values);
  drafts.load(source.value, values);
  syncFields();
  fields.open = false;
  selectView("priorities");
  render();
}

function clearEditor() {
  drafts.before = null;
  drafts.text = source.value = "";
  drafts.current = null;
  drafts.edited = false;
  demo.value = "";
  type.value = "saas-subscription";
  syncFields();
  fields.open = false;
  el("copyText").value = "";
  for (const id of ["versions", "ledger", "issues", "remainingIssues", "suggestions", "rows"]) {
    el(id).replaceChildren();
  }
  el("resultCanvas").width = 1080;
  el("moreIssues").open = el("advice").open = false;
  selectView("priorities");
  render();
  source.focus();
}

function confirmReplace() {
  if (!drafts.edited && !drafts.pending(source.value) && demo.value && !drafts.before) return true;
  if (!drafts.current && !source.value && !drafts.before) return true;
  return window.confirm("Clear this draft and any saved comparison?");
}

let selectedExample = "0";
demo.addEventListener("change", () => {
  const next = demo.value;
  demo.value = selectedExample;
  if (!confirmReplace()) return;
  selectedExample = next;
  if (next === "") clearEditor();
  else showExample(Number(next));
});
el("clear").addEventListener("click", () => {
  if (!confirmReplace()) return;
  selectedExample = "";
  clearEditor();
});

form.addEventListener("input", event => {
  if (event.target === source) {
    render();
    return;
  }
  if (event.target === type && drafts.pending(source.value)) return;
  demo.value = selectedExample = "";
  drafts.edit(Object.fromEntries(new FormData(form)));
  render();
});

el("undo").addEventListener("click", () => {
  source.value = drafts.text;
  render();
});

form.addEventListener("submit", event => {
  event.preventDefault();
  if (drafts.pending(source.value) || !drafts.current) {
    if (!drafts.analyze(source.value, type.value)) {
      notify("Paste text or enter your offer in the individual fields.");
      source.focus();
      return;
    }
    demo.value = selectedExample = "";
    syncFields();
  }
  render();
  selectView(drafts.before ? "compare" : "priorities");
  notify("Clarity score: " + drafts.current.score + " out of 100");
  if (window.matchMedia("(max-width: 860px)").matches) el("results").focus();
});

el("saveBefore").addEventListener("click", () => {
  drafts.saveBefore();
  render();
  selectView("compare");
  notify("Before saved in this tab. Edit your copy and analyze again.");
});

el("tryRewrite").addEventListener("click", () => {
  if (demo.value !== "0") return;
  if (!drafts.before) drafts.saveBefore();
  source.value = exampleText(invoiceRewrite);
  drafts.load(source.value, invoiceRewrite);
  demo.value = selectedExample = "";
  syncFields();
  render();
  selectView("compare");
});

el("resetBefore").addEventListener("click", () => {
  drafts.before = null;
  el("versions").replaceChildren();
  render();
  selectView("priorities");
});
for (const tab of document.querySelectorAll("[data-view]")) {
  tab.addEventListener("click", () => selectView(tab.dataset.view));
}
el("copyButton").addEventListener("click", () => {
  const diff = drafts.comparison();
  const report = buildCopyReport(drafts.current);
  copy(diff ? report + "\n\n" + formatComparison(diff) : report);
});
el("help").addEventListener("click", () => el("guide").showModal());
el("openExport").addEventListener("click", () => {
  // Rendering on demand avoids drawing 1.46 million pixels on each keystroke.
  renderCard(el("resultCanvas"), drafts.current, drafts.before);
  const cleanup = prepareDownload(el("resultCanvas"), el("cardPreview"), el("downloadButton"), el("exportHint"));
  el("export").addEventListener("close", cleanup, { once: true });
  el("export").showModal();
});
el("manualCopy").addEventListener("close", () => { el("copyText").value = ""; });
el("shareButton").addEventListener("click", () => copy(buildShareText(drafts.current), el("shareButton")));
for (const close of document.querySelectorAll(".close")) {
  close.addEventListener("click", () => close.closest("dialog").close());
}

demo.add(new Option("Custom offer", ""));
examples.forEach(({ name }, i) => demo.add(new Option(name, String(i))));
showExample(0);
form.querySelector('[type="submit"]').disabled = false;
