import test from "node:test";
import assert from "node:assert/strict";
import {
  families,
  surfaces,
  matchSurface,
  additions,
  calculatorKind,
} from "../src/range.mjs";
import original from "../src/products.json" with { type: "json" };
import {
  packSizes,
  measure,
  waterproofRules,
  adhesiveRules,
} from "../src/calculatorMath.mjs";
const all = [...original, ...additions];
test("Client range and comparison links resolve to unique product pages", () => {
  assert.deepEqual(
    ["waterproofing", "coatings", "tiling"].map(
      (s) => families.filter((f) => f.segment === s).length,
    ),
    [32, 11, 18],
  );
  const ids = new Set(all.map((p) => p.id));
  assert.equal(ids.size, 65);
  assert.equal(families.filter((f) => f.compare).length, 27);
  assert.equal(families.filter((f) => f.calculator).length, 39);
  for (const f of families) {
    for (const id of f.ids) {
      assert.ok(ids.has(id));
      assert.equal(Boolean(calculatorKind({ id })), f.calculator);
    }
    for (const id of f.compare || [])
      if (id && id !== "paint") assert.ok(ids.has(id));
  }
});
test("All active workbook selections resolve within the correct surface", () => {
  let count = 0;
  for (const [key, s] of Object.entries(surfaces)) {
    for (const id of s.ids) assert.ok(all.some((p) => p.id === id));
    for (const [group, choices] of Object.entries(s.groups))
      for (const [option, ids] of Object.entries(choices)) {
        count += ids.length;
        assert.deepEqual(
          matchSurface(key, new URLSearchParams({ [group]: option })),
          ids,
        );
      }
  }
  // TruFix 220 Grey is withheld from three bathroom mappings, wet tiling and Type 2.
  // The five hidden products accounted for another 28 selections.
  assert.equal(count, 756 - 5 - 28);
});
test("Hidden products stay out of discovery and recommendations", () => {
  assert.doesNotMatch(JSON.stringify([all, families, surfaces]), /hydroflex|puraseal/i);
  for (const place of ["podium", "terrace"]) {
    assert.ok(!Object.hasOwn(surfaces[place].groups["Area of Application"], "Expansion Joints"));
  }
});
test("The advisor combines alternatives within groups and narrows across groups", () => {
  const q = new URLSearchParams({ Problems: "Tile Joint Leakage" });
  assert.deepEqual(matchSurface("bathroom", q), [
    "trubuild-stylo-duo",
    "trubuild-stylo-3k",
  ]);
  q.append("Problems", "Drainage/Pipe Leakage");
  assert.equal(matchSurface("bathroom", q).length, 3);
  q.set("Area of Application", "Core-Cut");
  assert.deepEqual(matchSurface("bathroom", q), ["trubuild-boretite"]);
});
test("Litres and kilograms stay distinct and sourced rates are positive", () => {
  assert.deepEqual(packSizes({ packaging: "600 ml, 1 L" }), [0.6, 1]);
  assert.equal(measure({ packaging: "500 g" }), "kg");
  for (const [id, rule] of Object.entries({
    ...adhesiveRules,
    ...waterproofRules,
  })) {
    assert.ok(all.find((p) => p.id === id));
    assert.ok(rule.rate > 0);
  }
});
