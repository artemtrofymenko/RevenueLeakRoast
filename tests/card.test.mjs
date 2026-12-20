import test from "node:test";
import assert from "node:assert/strict";
import { prepareDownload, renderCard } from "../src/ui/card.js";

// A predictable text metric lets us check the layout without a browser dependency.
function draw(overrides = {}, baseline = null) {
  const calls = [];
  const ctx = {
    fillRect() {},
    measureText(text) {
      return { width: text.length * parseFloat(this.font.split(" ")[1]) * 0.56 };
    },
    fillText(text, x, y, maxWidth) {
      const width = Math.min(maxWidth, this.measureText(text).width);
      calls.push({ text, x, y, right: x + width });
    },
  };
  const canvas = { width: 2160, height: 2700, getContext: () => ctx };
  renderCard(canvas, {
    score: 45,
    scoreBreakdown: [{ label: "Audience", points: 6, max: 12 }],
    fixes: [],
    issues: [],
    ...overrides,
  }, baseline);
  return { canvas, calls, text: calls.map(call => call.text).join(" ") };
}

test("PNG dimensions and denominator position hold for one to three digits", () => {
  for (const score of [0, 7, 45, 99, 100]) {
    const { canvas, calls } = draw({ score });
    assert.equal(canvas.width, 1080);
    assert.equal(canvas.height, 1350);
    const number = calls.find(call => call.text === String(score));
    const denominator = calls.find(call => call.text === "/100");
    assert.ok(denominator.x > number.right);
    assert.ok(denominator.right < 610);
  }
});

test("card includes the score change but excludes private report content", () => {
  const { text } = draw({
    submission: { headline: "private headline" },
    rewriteSuggestions: [{ text: "private rewrite" }],
    issues: [{ evidence: "private evidence" }],
    fixes: ["Show the price.", "Extra suggestion."],
  }, { score: 12, submission: { headline: "private baseline" } });
  assert.match(text, /Previous score\s+12\/100/);
  assert.match(text, /\+33 points/);
  assert.match(text, /Show the price/);
  assert.doesNotMatch(text, /private|Extra suggestion|02 /);
  assert.match(draw({}, { score: 46 }).text, /-1 point\b/);
  assert.match(draw({}, { score: 45 }).text, /0 points/);
});

test("an empty issue list produces a short summary without invented fixes", () => {
  const { text } = draw({ fixes: ["Should not appear."] });
  assert.match(text, /found no issues/);
  assert.doesNotMatch(text, /Should not appear|Previous score/);
});

test("three long suggestions leave a clear footer and fit horizontal bounds", () => {
  const { calls, text } = draw({
    issues: [{}, {}, {}],
    fixes: ["Use a real example. ".repeat(9), "Unbroken".repeat(17), "Check the evidence. ".repeat(10)],
  });
  assert.ok(calls.every(call => call.x >= 0 && call.right <= 1080));
  const footer = calls.find(call => call.text === "revenueleakroast.netlify.app");
  assert.ok(footer && footer.y < 1350);
  assert.ok(calls.slice(0, calls.indexOf(footer)).every(call => call.y <= footer.y - 100));
  assert.match(text, /03 Check the evidence/);
});

test("the download link and preview use one PNG and release it on close", () => {
  const png = new Blob(["sample"], { type: "image/png" });
  const canvas = { toBlob(done, type) { assert.equal(type, png.type); done(png); } };
  const element = () => ({ hidden: true, removeAttribute(key) { delete this[key]; } });
  const preview = element(), link = element(), hint = element();
  const close = prepareDownload(canvas, preview, link, hint);
  assert.match(link.href, /^blob:/);
  assert.equal(link.href, preview.src);
  assert.equal(link.hidden, false);
  close();
  assert.ok(link.hidden && preview.hidden && hint.hidden);
  assert.equal(link.href, undefined);
  assert.equal(preview.src, undefined);
  assert.equal(canvas.hidden, false);
});

test("an interrupted card export cannot overwrite the next preview", () => {
  let finish;
  const canvas = { toBlob(done) { finish = done; } };
  const link = { hidden: true, removeAttribute() {} };
  const preview = { ...link }, hint = { hidden: true };
  prepareDownload(canvas, preview, link, hint)();
  finish(new Blob(["previous"]));
  assert.ok(link.hidden && preview.hidden);
  const close = prepareDownload(canvas, preview, link, hint);
  finish(null);
  assert.ok(!hint.hidden && !canvas.hidden && link.hidden);
  close();
});
