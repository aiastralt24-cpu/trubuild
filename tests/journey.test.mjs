import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  housePlaces,
  needs,
  placeUrl,
  places,
  projects,
  recommendation,
  scopes,
} from "../src/journey.mjs";
import { sheetUses, placeProducts } from "../src/placeProducts.mjs";
import products from "../src/products.json" with { type: "json" };
import sheets from "../src/resources.json" with { type: "json" };
import { matchSurface, surfaces } from "../src/range.mjs";
import { solutionContent } from "../src/solutionContent.mjs";
import { photo } from "../src/journeyPhoto.js";

test("All house points, places and detail choices lead to illustrated guidance", () => {
  for (const place of Object.values(housePlaces)) assert.ok(places[place]);
  for (const [place, settings] of Object.entries(places)) {
    assert.ok(existsSync("public/images/" + settings.image + ".webp"));
    for (const project of Object.keys(projects)) {
      for (const detail of recommendation(place, project).options) {
        const url = new URL(
          placeUrl(place, project, null, detail),
          "https://example.com",
        );
        assert.equal(url.searchParams.get("detail"), detail);
        const result = recommendation(place, project, null, detail);
        assert.ok(result.valid && solutionContent[result.guide]);
        assert.ok(existsSync("public" + photo(detail)), detail);
        if (!surfaces[place]) assert.ok(result.rule);
      }
    }
  }
});
test("Assistant links and place-first results use the same workbook filters", () => {
  for (const { places, scope } of Object.values(needs)) {
    for (const place of places) {
      for (const project of [null, "New", "Repair"]) {
        const group = project === "New" ? "Area of Application" : "Problems";
        for (const detail of Object.keys(surfaces[place].groups[group])) {
          const expected = new URLSearchParams(scopes[scope]?.filter);
          if (project) expected.set("Type of Construction", project);
          expected.set(group, detail);
          const result = recommendation(place, project, scope, detail);
          assert.deepEqual([...result.filter], [...expected]);
          assert.deepEqual(result.ids, matchSurface(place, expected));
        }
      }
    }
  }
});
test("No matches for a repair never silently include new construction products", () => {
  const result = recommendation(
    "bathroom",
    "Repair",
    null,
    "Drainage/Pipe Leakage",
  );
  assert.deepEqual(result.ids, []);
  assert.deepEqual(
    recommendation("bathroom", "Repair", null, "Tile Joint Leakage").ids,
    ["trubuild-stylo-duo"],
  );
  assert.equal(
    recommendation("terrace", "Repair", "coatings", "Dampness & Seepage").ids
      .length,
    3,
  );
});

test("All 30 supplemental choices have published products and a linked technical sheet", () => {
  let count = 0;
  for (const place of Object.keys(placeProducts)) {
    assert.equal(surfaces[place], undefined);
    for (const project of Object.keys(projects)) {
      const { options } = recommendation(place, project);
      for (const detail of options) {
        count++;
        const initial = recommendation(place, project, null, detail);
        if (initial.rule.confirm) assert.deepEqual(initial.ids, []);
        const { ids } = recommendation(place, project, null, detail, true);
        assert.ok(ids.length > 0, detail);
        for (const id of ids) {
          const p = products.find((p) => p.id === id);
          assert.ok(
            p && !p.pending && p.tdsStatus !== "replacement-pending",
            id,
          );
          const sheet = sheets.find(
            (s) => s.productId === id && s.kind === "tds",
          );
          assert.ok(sheet?.local && existsSync("public" + sheet.local), id);
          assert.ok(sheetUses[id]?.every(Boolean), id);
        }
      }
    }
  }
  assert.equal(count, 30);
});

test("Tank use requires confirmation and excludes general sealants and non-immersion membranes", () => {
  for (const project of Object.keys(projects)) {
    for (const detail of recommendation("tanks", project).options) {
      const initial = recommendation("tanks", project, null, detail);
      assert.ok(initial.confirmation);
      assert.deepEqual(initial.ids, []);
      const { ids } = recommendation("tanks", project, null, detail, true);
      assert.ok(
        ids.every((id) =>
          [
            "trubuild-aqualock-flexi",
            "trubuild-crystaseal-1k",
            "trubuild-crystaseal-admix",
          ].includes(id),
        ),
      );
    }
  }
  assert.deepEqual(
    recommendation("tanks", "Repair", null, "Tank lining", true).ids,
    [],
  );
  assert.deepEqual(recommendation("tanks", "New", null, "all", true).ids, []);
});
test("Kitchen and balcony products stay specific to the selected use", () => {
  assert.deepEqual(
    recommendation("balcony", "New", null, "Tile installation").ids,
    ["trubuild-trufix-550"],
  );
  assert.deepEqual(
    recommendation("kitchen", "Repair", null, "Dampness around the sink").ids,
    [],
  );
  assert.deepEqual(
    recommendation("kitchen", "Repair", null, "Dampness around the sink", true)
      .ids,
    ["trubuild-aquapoxy"],
  );
  assert.deepEqual(
    recommendation("sealants", "New", null, "Expansion joints").ids,
    ["trubuild-sealmaster-flexi"],
  );
});

test("TruFix 220 Grey stays out of wet and unconfirmed classification results", () => {
  const id = "trufix-220-grey";
  const wet = "Floors/ Walls - Wet";
  const dry = "Floors/ Walls - Dry";
  assert.ok(recommendation("tiling", "New", null, dry).ids.includes(id));
  assert.ok(!recommendation("tiling", "New", null, wet).ids.includes(id));
  assert.ok(!recommendation("bathroom", "Repair", null, "Tile Debonding").ids.includes(id));
  const params = new URLSearchParams({ "Area of Application": wet });
  params.append("Area of Application", dry);
  assert.ok(!matchSurface("tiling", params).includes(id));
  const type = new URLSearchParams({ "Indian Standard - IS 15477:2019": "Type 2" });
  assert.ok(!matchSurface("tiling", type).includes(id));
  assert.ok(matchSurface("tiling", type).includes("trufix-220-plus-grey"));
});
