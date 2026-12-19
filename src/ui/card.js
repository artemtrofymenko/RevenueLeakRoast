const WIDTH = 1080;
const HEIGHT = 1350;
const INK = "#152331";
const TEAL = "#007a68";
const MINT = "#9cebcf";
const PAPER = "#fafbf8";
const MUTED = "#50626e";
const GUTTER = 72;

function font(ctx, size, weight = 400) {
  ctx.font = `${weight} ${size}px Arial, sans-serif`;
}

function label(ctx, text, x, y, color, size, weight = 400, maxWidth) {
  font(ctx, size, weight);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, maxWidth ?? WIDTH - GUTTER - x);
}

function bar(ctx, x, y, width, height, fraction, track, color) {
  ctx.fillStyle = track;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width * Math.max(0, Math.min(1, fraction)), height);
}

// Each suggestion has its own two-line slot. Measure in the actual typeface
// and shrink only when the guidance would otherwise need a third line.
function drawSuggestion(ctx, text, index) {
  const y = 924 + index * 101;
  label(ctx, `0${index + 1}`, GUTTER, y, TEAL, 24, 700);
  const x = GUTTER + 60;
  const width = WIDTH - GUTTER - x;
  const words = text.trim().split(/\s+/);
  for (let size = 27; size >= 21; size -= 2) {
    font(ctx, size);
    let split = 1;
    while (split < words.length && ctx.measureText(words.slice(0, split + 1).join(" ")).width <= width) {
      split++;
    }
    const second = words.slice(split).join(" ");
    if (size > 21 && ctx.measureText(second).width > width) continue;
    label(ctx, words.slice(0, split).join(" "), x, y, INK, size);
    if (second) label(ctx, second, x, y + 34, INK, size);
    return;
  }
}

function drawHeader(ctx, score, before) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, WIDTH, 423);
  label(ctx, "Revenue Leak Roast", GUTTER, 93, PAPER, 40, 700);
  label(ctx, "OFFER CLARITY", 801, 89, MINT, 23, 700);
  ctx.fillStyle = "#38505a";
  ctx.fillRect(GUTTER, 134, WIDTH - 2 * GUTTER, 2);

  const number = String(score);
  label(ctx, number, GUTTER, 319, MINT, 174, 700);
  // Measure before switching the font for the denominator.
  const denominatorX = GUTTER + ctx.measureText(number).width + 14;
  label(ctx, "/100", denominatorX, 315, PAPER, 48, 700);

  if (Number.isFinite(before)) {
    const delta = score - before;
    label(ctx, `Previous score  ${before}/100`, 610, 245, PAPER, 29);
    label(ctx, `${delta > 0 ? "+" : ""}${delta} ${Math.abs(delta) === 1 ? "point" : "points"}`, 610, 309, MINT, 46, 700);
  } else {
    label(ctx, "Copy checklist", 610, 245, PAPER, 39, 700);
    label(ctx, "Higher scores mean clearer copy.", 610, 300, MINT, 25);
  }
  bar(ctx, GUTTER, 366, WIDTH - 2 * GUTTER, 11, score / 100, "#38505a", MINT);
}

function drawBreakdown(ctx, analysis) {
  const rows = analysis.scoreBreakdown.filter(row => row.max > 0);
  const adjustment = analysis.score - rows.reduce((total, row) => total + row.points, 0);
  label(ctx, "Score breakdown", GUTTER, 504, INK, 36, 700);
  if (adjustment) label(ctx, `Adjustments  ${adjustment} pts`, 705, 500, MUTED, 24);
  const perColumn = Math.ceil(rows.length / 2);
  rows.forEach((row, i) => {
    const x = i < perColumn ? GUTTER : 573;
    const y = 566 + (i % perColumn) * Math.min(51, 250 / perColumn);
    label(ctx, row.label, x, y, MUTED, 25, 400, 183);
    bar(ctx, x + 191, y - 12, 151, 9, row.points / row.max, "#dce9e4", TEAL);
    label(ctx, `${row.points}/${row.max}`, x + 364, y, INK, 24, 700, 71);
  });
}

export function renderCard(canvas, analysis, baseline = null) {
  // Canvas pixels set the PNG dimensions. CSS handles the on-screen preview.
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawHeader(ctx, analysis.score, baseline?.score);
  drawBreakdown(ctx, analysis);

  // Only public checklist guidance belongs here. Never draw submitted copy,
  // issue evidence, rewrite examples or the full report on a shareable image.
  const fixes = analysis.fixes.slice(0, Math.min(3, analysis.issues.length));
  label(ctx, fixes.length ? "Suggested edits" : "Review complete", GUTTER, 865, INK, 36, 700);
  if (fixes.length) {
    fixes.forEach((text, index) => drawSuggestion(ctx, text, index));
  } else {
    label(ctx, "The checklist found no issues.", GUTTER, 940, TEAL, 34, 700);
    label(ctx, "Ask a potential buyer what they expect after clicking.", GUTTER, 1000, MUTED, 30);
  }

  ctx.fillStyle = "#dce9e4";
  ctx.fillRect(GUTTER, 1229, WIDTH - 2 * GUTTER, 2);
  label(ctx, "revenueleakroast.netlify.app", GUTTER, 1294, TEAL, 28, 700);
  label(ctx, "Rule-based copy review", 718, 1294, MUTED, 25);
}

// Expose the same PNG for native downloads and long-press saving on mobile.
// A close can race with the encoder. Ignore a late result after cleanup.
export function prepareDownload(canvas, preview, link, hint) {
  let closed = false;
  let url;
  canvas.toBlob(blob => {
    if (closed) return;
    if (!blob) {
      hint.hidden = false;
      return;
    }
    url = URL.createObjectURL(blob);
    link.href = preview.src = url;
    preview.hidden = link.hidden = false;
    canvas.hidden = true;
  }, "image/png");
  return () => {
    closed = true;
    if (url) URL.revokeObjectURL(url);
    link.removeAttribute("href");
    preview.removeAttribute("src");
    canvas.hidden = false;
    preview.hidden = link.hidden = hint.hidden = true;
  };
}
