import test from "node:test";
import assert from "node:assert/strict";
import { elongationLimit } from "../src/specVisuals.mjs";
import products from "../src/products.json" with { type: "json" };
test("Elongation chart preserves the published thresholds and inequality signs", () => {
  assert.deepEqual(
    products
      .filter((p) => p.name.includes("Aqualock"))
      .map(elongationLimit)
      .map((x) => x.text),
    ["> 150%", "Min. 60%"],
  );
});
test("Ignore ambiguous units, other tests and upper limits", () => {
  for (const row of [
    ["Elongation", "ASTM D 412", ">10"],
    ["Elongation (%)", "Other", ">20"],
    ["Elongation (%)", "ASTM D 412", "up to 400"],
    ["Tensile strength", "ASTM D 412", ">40%"],
  ])
    assert.equal(elongationLimit({ specs: [row] }), null);
});
