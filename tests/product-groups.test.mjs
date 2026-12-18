import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import catalogue from "../src/products.json" with { type: "json" };
import { additions } from "../src/range.mjs";
import {
  comparisonGroup,
  productGroups,
  selectedIds,
  cost,
} from "../src/productGroups.mjs";

test("Every comparison page resolves its own pack and full set of rows", () => {
  const pages = new Set();
  assert.deepEqual(
    productGroups.map((g) => [g.labels.length, g.columns.length]),
    [
      [6, 3],
      [6, 8],
      [5, 3],
      [7, 7],
      [5, 3],
      [8, 4],
      [7, 3],
    ],
  );
  for (const g of productGroups) {
    for (const c of g.columns) {
      assert.ok(c.values.length <= g.labels.filter((l) => l !== cost).length);
      for (const id of c.ids) {
        if (id === "paint") continue;
        assert(!pages.has(id));
        pages.add(id);
        assert.equal(comparisonGroup(id), g);
        assert(selectedIds(c, id).includes(id));
        const product = [...catalogue, ...additions].find((p) => p.id === id);
        assert.ok(product, id);
        if (!product.pending || c.pack)
          assert(
            existsSync(
              "public" +
                (c.pack
                  ? "/images/packaging/" + c.pack + ".webp"
                  : product.image),
            ),
            id,
          );
      }
    }
  }
  assert.equal(pages.size, 35);
  assert.equal(comparisonGroup("trubuild-trubond-ds-tape"), undefined);
});
test("White adhesives use matching alternatives without turning blanks into exclusions", () => {
  const id = "trufix-440-white";
  const { columns } = comparisonGroup(id);
  assert.deepEqual(
    columns.flatMap((c) => selectedIds(c, id)),
    [
      "trubuild-trufix-105",
      "trufix-110",
      "trufix-220-grey",
      "trufix-220-plus-white",
      "trufix-330-white",
      "trufix-330-plus-white",
      id,
    ],
  );
  assert.equal(columns[0].values[5], null);
  assert.equal(columns[2].values[5], false);
  assert.equal(columns[3].values[5], true);
});
test("Both Walltect Pro components share a system column", () => {
  const ids = ["trubuild-walltect-basecoat", "trubuild-walltect-top-coat"];
  for (const id of ids)
    assert.deepEqual(selectedIds(comparisonGroup(id).columns.at(-1), id), ids);
});

test("Disputed properties stay pending in specifications and comparisons", () => {
  const id = "trubuild-rooftect-advanced";
  const { specs, benefits } = catalogue.find((p) => p.id === id);
  const values = comparisonGroup(id).columns.find((c) => c.ids.includes(id)).values;
  const held = specs.filter(([name]) => /^(Elongation|Crack Bridging|DFT|Surface temperature reduction)/.test(name));
  assert.equal(held.length, 4);
  assert.deepEqual(held.map(row => row[2]), Array(4).fill("Awaiting confirmation"));
  assert.deepEqual(values.slice(2, 6), held.map(row => row[2]));
  assert.ok(!benefits.some(text => text.includes("10°C")));
  assert.equal(comparisonGroup("trufix-220-grey").columns[2].values[0], "Awaiting confirmation");
});
