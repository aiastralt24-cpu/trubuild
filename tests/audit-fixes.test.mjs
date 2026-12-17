import test from "node:test";
import assert from "node:assert/strict";
import products from "../src/products.json" with { type: "json" };
import resources from "../src/resources.json" with { type: "json" };
import { familyOf } from "../src/range.mjs";
import {
  technicalRows,
  presetSpec,
  costPerFoot,
} from "../src/comparisonData.mjs";
const get = (id) => products.find((p) => p.id === id);
test("Comparison merges equivalent rows and preserves qualifiers and test methods", () => {
  const rows = technicalRows([
    get("trubuild-aqualock"),
    get("trubuild-aqualock-flexi"),
  ]);
  for (const pattern of [
    /^elongation at break/i,
    /^tensile strength on casting/i,
    /^mixing ratio/i,
  ]) {
    const matching = rows.filter((r) => pattern.test(r.label));
    assert.equal(matching.length, 1);
    assert.ok(matching[0].values.every(Boolean));
  }
  const cast = rows.find((r) => /^tensile strength on casting/i.test(r.label));
  assert.match(cast.values[0], /MPa/);
  assert.match(cast.values[1], /N\/mm²/);
  assert.match(cast.values[1], /ASTM/);
  assert.match(
    presetSpec(get("trubuild-sbr-333"), "Mixing ratio"),
    /1:1.5.*1:1 by volume/,
  );
  assert.match(
    presetSpec(get("trubuild-walltect-top-coat"), "Film thickness"),
    /micron.*120/,
  );
});
test("Published records have guidance and archive associations cannot replace current documents", () => {
  for (const p of products)
    if (p.tdsStatus !== "replacement-pending")
      assert.ok(p.applicationNotes.length, p.id);
  for (const r of resources) {
    assert.ok(familyOf(r.productId || r.relatedProductId), r.title);
    if (r.relatedProductId) assert.ok(r.pending && !r.productId);
  }
});

test("material cost uses only confirmed per-pack inputs", () => {
  assert.equal(costPerFoot("500", "125"), 4);
  for (const invalid of ["", 0, -1, "NaN", "Infinity"]) {
    assert.equal(costPerFoot(invalid, 125), null);
    assert.equal(costPerFoot(500, invalid), null);
  }
});
