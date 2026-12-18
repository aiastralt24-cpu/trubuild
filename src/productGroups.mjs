import { familyOf, surfaces } from "./range.mjs";

// Reviewed comparison extracts and source exceptions in docs/PRODUCT-COMPARISONS.md.
// null means unconfirmed. A missing application tag never means "No".
export const cost = "Approx. material cost / sq ft";
const category = "Product category",
  mix = "Mixing ratio",
  elongation = "Elongation (%)",
  tensile = "Tensile strength (N/mm²)",
  pressure = "Hydrostatic pressure resistance",
  compression = "Compressive strength (MPa)",
  coat = [category, "Warranty", elongation, "Crack bridging", "Film thickness"];
const column = (id, values, pack) => ({ ids: familyOf(id).ids, values, pack });
const pending = (id) => column(id, []);
const tileGroups = surfaces.tiling.groups;
function adhesive(id, surface, external, wet, vibration) {
  const type = Object.entries(
    tileGroups["Indian Standard - IS 15477:2019"],
  ).find(([, ids]) => ids.includes(id))?.[0];
  const fit = (area) =>
    tileGroups["Area of Application"][area].includes(id) ? true : null;
  return column(
    id,
    [
      id === "trufix-220-grey" ? "Awaiting confirmation" : type,
      surface,
      fit("Interior"),
      external,
      fit("Tile-on-Tile"),
      wet,
      vibration,
    ],
    id === "trubuild-trufix-105" ? 72 : undefined,
  );
}
const both = "Floor & wall",
  limited = "Avoid highly deformable surfaces subject to vibration";
export const productGroups = [
  {
    labels: [
      category,
      mix,
      "Polymer content (%)",
      "Bond strength (MPa)",
      compression,
      cost,
    ],
    note: "Ratios are for waterproofing slurry. Total solids and polymer content are different measurements.",
    columns: [
      column("trubuild-sbr-333", [
        "SBR latex",
        "1:1.5 latex to cement by volume",
        null,
        null,
        "Approx. 30–40",
      ]),
      column("trubuild-sbr-pro-334", [
        "SBR latex",
        "1:4:7 latex, water and cement by volume",
        null,
        null,
        "30–40",
      ]),
      column("trubuild-buildcrete", [
        "Acrylic polymer modifier",
        "1:2 modifier to cement by weight",
        null,
        "Approx. 4 at 14 days (1:1 by volume)",
        "Approx. 25 at 14 days (15% by cement weight)",
      ]),
    ],
  },
  {
    labels: [category, mix, elongation, tensile, pressure, cost],
    note: "Pressure tests vary by product. Check the test conditions and application limits before specifying a membrane.",
    columns: [
      column("trubuild-aqualock", [
        "Acrylic cementitious coating",
        "1:2 liquid to powder by weight",
        "≥60%",
        "Up to 1 (on casting)",
        "Pass, positive pressure",
      ]),
      column("trubuild-aqualock-flexi", [
        "Elastomeric cementitious coating",
        "1:1.4 liquid to powder by weight",
        ">150%",
        "≥1 (on casting)",
        "No penetration at 5 bar",
      ]),
      pending("trubuild-aqualock-flexi-plus"),
      column("trubuild-waterproofing-membrane-tru-pu", [
        "Bitumen-modified PU membrane",
        "Single component, undiluted main coats",
        "≥600%",
        ">1.5 at break",
        "Nil permeability at 5 bar",
      ]),
      pending("trubuild-tru-pu-plus"),
      column("tru-pu-pura-1k", [
        "Pure PU membrane",
        "Single component, ready to use",
        ">500%",
        ">2",
        "Pass at 5 bar",
      ]),
      pending("trubuild-tru-pu-pura-2000"),
      pending("trubuild-tru-pu-pura-2100"),
    ],
  },
  {
    labels: [category, elongation, tensile, "Puncture resistance", pressure],
    note: "Reference sheets pending revision confirmation. Tensile strength and elongation are longitudinal. Confirm the membrane thickness and test method with TruBuild.",
    columns: [
      column("trubuild-trubond-hdpe-membrane", [
        "HDPE membrane · 1.2 mm",
        ">500%",
        ">23",
        ">850 N",
        ">65 m head (ASTM D5385)",
      ]),
      column(
        "trubuild-trubond-pro",
        [
          "HDPE membrane · 1.5 mm",
          "Up to 600%",
          ">25",
          "≥1,000 N",
          "≥70 m head (ASTM D5385)",
        ],
        81,
      ),
      column(
        "trubuild-trubond-pro-w",
        [
          "Weldable HDPE membrane · 1.5 mm",
          "≥600%",
          "≥28",
          "≥1,100 N",
          "≥60 m head (modified ASTM D5385)",
        ],
        82,
      ),
    ],
  },
  {
    labels: [
      "Type per IS 15477",
      "Suitable substrate",
      "Internal use",
      "External use",
      "Tile-on-tile",
      "Wet areas",
      "Vibrational areas",
    ],
    note: "The 110 and 220 technical sheets differ from some catalogue entries. Confirm 110 wall use and 220 classification and wet-area suitability before ordering.",
    columns: [
      adhesive("trubuild-trufix-105", null, null, null, null),
      adhesive("trufix-110", "Floor & wall (TDS)", false, false, null),
      adhesive(
        "trufix-220-grey",
        "Dry interior floors & small wall tiles",
        false,
        false,
        limited,
      ),
      adhesive(
        "trufix-220-plus-grey",
        both,
        "Covered floors only",
        true,
        limited,
      ),
      adhesive("trufix-330-grey", both, "Walls up to 10 ft", true, limited),
      adhesive("trufix-330-plus-grey", null, true, true, true),
      adhesive(
        "trufix-440-grey",
        both,
        "Includes walls above 10 ft",
        true,
        true,
      ),
    ],
  },
  {
    labels: [category, mix, "Joint width", compression, "Available colours"],
    note: "STYLO 3K widths are coverage examples. Confirm the permitted joint width for your project.",
    columns: [
      column("trubuild-stylo-cem", [
        "Cementitious grout",
        "Approx. 2.5:1 powder to water by weight",
        "Up to 5 mm",
        "Approx. 16 at 28 days",
        "Multiple colours",
      ]),
      column("trubuild-stylo-3k", [
        "Three-part epoxy grout",
        "0.9:0.35:3.75 resin, hardener and filler by weight",
        "2–6, 8, 10 and 12 mm examples",
        "65.2 dry / 62.6 freeze-thaw (ISO 13007-3)",
        "36 colours",
      ]),
      column("trubuild-stylo-duo", [
        "Two-part epoxy grout",
        null,
        null,
        null,
        "Multiple colours",
      ]),
    ],
  },
  {
    labels: [...coat, "UV resistance", "Anti-carbonation", cost],
    note: "*Warranty periods are printed on packs. Confirm eligibility and terms. Regular paint varies by brand. Walltect Pro system results apply to the specified basecoat and topcoat. Component results are identified separately.",
    columns: [
      { ids: ["paint"], values: ["Decorative paint"] },
      column("trubuild-walltect-prime", [
        "Acrylic elastomeric wall coating",
        "5 years*",
        null,
        "Hairline cracks",
        "Up to 120 µm (pack)",
      ]),
      column("trubuild-walltect-advanced", [
        "Acrylic waterproof wall coating",
        "10 years*",
        null,
        "Up to 1 mm",
        "Up to 120 µm (pack)",
      ]),
      {
        ids: ["trubuild-walltect-basecoat", "trubuild-walltect-top-coat"],
        system: true,
        values: [
          "Acrylic waterproof wall system",
          "12 years*",
          "Basecoat up to 150%, topcoat up to 160%",
          "Up to 2 mm",
          "Approx. 170–190 µm",
          "Excellent (topcoat)",
          "Pass",
        ],
      },
    ],
  },
  {
    labels: [...coat, "Surface temperature reduction", cost],
    note: "*Warranty periods are printed on packs. Confirm eligibility and terms. Rooftect Prime figures are from the catalogue pending a replacement sheet. Rooftect Advanced performance values are awaiting technical confirmation. Temperature reduction depends on site conditions.",
    columns: [
      column("trubuild-rooftect-prime", [
        "Fibre-reinforced acrylic roof coating",
        "5 years*",
        ">350%",
        "Up to 2 mm",
        "600–650 µm",
        "Up to 10°C",
      ]),
      column("trubuild-rooftect-advanced", [
        "PU-acrylate roof coating",
        "12 years*",
        "Awaiting confirmation",
        "Awaiting confirmation",
        "Awaiting confirmation",
        "Awaiting confirmation",
      ]),
      column("trubuild-rooftect-silicoshield", ["Silicone roof coating"], 54),
    ],
  },
];
export const comparisonGroup = (id) =>
  productGroups.find((group) => group.columns.some((c) => c.ids.includes(id)));
export function selectedIds(column, current) {
  if (column.system) return column.ids;
  return [
    column.ids.find(
      (id) =>
        id === current || (current.endsWith("-white") && id.endsWith("-white")),
    ) || column.ids[0],
  ];
}
