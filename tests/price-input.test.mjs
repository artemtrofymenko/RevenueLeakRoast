import test from "node:test";
import assert from "node:assert/strict";
import { parsePriceAmount } from "../src/core/price-input.js";

test("input amounts support cents and grouped thousands without locale dependencies", () => {
  for (const [input, amount] of [
    ["12.99", 12.99], ["12,99", 12.99], ["12,5", 12.5], ["0,00", 0], ["free", 0],
    ["1,500", 1500], ["4,500", 4500], ["1.234.567,89", 1234567.89],
    ["1 234 567.89", 1234567.89], ["1,234,567.89", 1234567.89],
  ]) {
    assert.equal(parsePriceAmount(input), amount, input);
  }
});

test("refuse malformed or ambiguous amounts instead of silently truncating them", () => {
  for (const input of ["", null, "14 days free", "1,23.99", "12,99,00", "1,000,99", "-9", "2-25", "12 34", "5e8"]) {
    assert.ok(Number.isNaN(parsePriceAmount(input)), String(input));
  }
});
