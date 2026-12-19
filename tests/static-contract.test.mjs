import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const fullPath = join(dir, entry.name);
      return entry.isDirectory() ? listFiles(fullPath) : fullPath;
    }),
  );

  return files.flat();
}

test("app source does not persist pasted text or send it over the network", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const files = (await listFiles(join(root, "src"))).filter((file) => /\.(js|css|html)$/.test(file));
  const source = (await Promise.all(files.map((file) => readFile(file, "utf8")))).join("\n");

  const forbiddenPatterns = [
    /\blocalStorage\b/,
    /\bsessionStorage\b/,
    /\bindexedDB\b/,
    /\bdocument\.cookie\b/,
    /\bfetch\s*\(/,
    /\bXMLHttpRequest\b/,
    /\bsendBeacon\b/,
    /\baxios\b/,
    /\banalytics\b/i,
  ];

  for (const pattern of forbiddenPatterns) {
    assert.doesNotMatch(source, pattern);
  }
});

test("index.html is static and does not load third-party scripts", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const html = await readFile(join(root, "index.html"), "utf8");

  assert.match(html, /<script type="module" src="\.\/src\/app\.js"><\/script>/);
  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(html, /<script[^>]+src=["'](?!\.\/src\/app\.js)/);
});

test("form cannot send the input to a server if the module fails to load", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /http-equiv="Content-Security-Policy"[^>]+form-action 'none'/);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /<form[^>]*method="dialog"/);
  assert.match(html, /<button[^>]*type="submit"[^>]*disabled/);
  assert.doesNotMatch(html, /<form[^>]*action=|formaction=/i);
});

test("offer editor and export controls are available without paid handoffs", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  for (const id of ["landingPaste", "demoSelect", "copyButton", "shareButton", "downloadButton", "resultCanvas"]) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  assert.doesNotMatch(html, /packButton|paid-offer|49 EUR teardown/);
});

test("price section separates amount from billing cadence", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const html = await readFile(join(root, "index.html"), "utf8");

  assert.match(html, /name="price"/);
  assert.match(html, /name="offerType"/);
  assert.match(html, /value="saas-subscription">SaaS subscription/);
  assert.match(html, /value="one-time-service">One-time service/);
  assert.match(html, /value="agency-sprint">Agency sprint/);
  assert.match(html, /value="course-coaching">Course \/ coaching/);
  assert.match(html, /value="free-lead-magnet">Free lead magnet/);
  assert.match(html, /value="enterprise-sales-led">Enterprise \/ sales-led/);
  assert.match(html, /value="local-service">Local service/);
  assert.match(html, /value="ecommerce-product">Ecommerce product/);
  assert.match(html, /value="browser-tool">Browser tool \/ extension/);
  assert.match(html, /name="priceCurrency"/);
  assert.match(html, /name="priceCadence"/);
  assert.match(html, /value="USD">USD/);
  assert.match(html, /value="EUR">EUR/);
  assert.match(html, /value="GBP">GBP/);
  assert.match(html, /value="JPY">JPY/);
  assert.match(html, /value="CNY">CNY/);
  assert.match(html, /value="AUD">AUD/);
  assert.match(html, /value="CAD">CAD/);
  assert.match(html, /value="CHF">CHF/);
  assert.match(html, /value="HKD">HKD/);
  assert.match(html, /value="SGD">SGD/);
  assert.match(html, /value="weekly">Weekly/);
  assert.match(html, /value="monthly">Monthly/);
  assert.match(html, /value="quarterly">Quarterly/);
  assert.match(html, /value="yearly">Yearly/);
  assert.match(html, /value="one-time-forever">One-time \/ forever/);
});

test("every module import and required static UI id resolves", async () => {
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const html = await readFile(join(root, "index.html"), "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, "duplicate id");
  const files = await listFiles(join(root, "src"));
  for (const file of files.filter(path => path.endsWith(".js"))) {
    const source = await readFile(file, "utf8");
    for (const [, specifier] of source.matchAll(/\bfrom\s+["']([^"']+)["']/g)) {
      assert.ok(files.includes(join(dirname(file), specifier)), file + " imports " + specifier);
    }
    for (const [, name] of source.matchAll(/\b(?:byId|el)\("([^"]+)"\)/g)) {
      assert.ok(ids.includes(name), "Expected element #" + name);
    }
  }
});
