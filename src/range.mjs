import discovery from "./discovery.json" with { type: "json" };
export const { families, surfaces } = discovery;
export const segments = {
  waterproofing: [
    "Waterproofing",
    "/images/application-wet-v2.webp",
    {
      Basement: "basement",
      Podium: "podium",
      Terrace: "terrace",
      Bathroom: "bathroom",
    },
  ],
  coatings: [
    "Exterior Wall & Roof Coatings",
    "/images/hero-exterior-home-v3.webp",
    { "Exterior Wall": "exterior", "Roof Coating": "terrace?range=coatings" },
  ],
  tiling: [
    "Tiling & Grouting",
    "/images/hero-interior-floor.webp",
    { Tiling: "tiling?use=tiles", Grouting: "tiling?use=joints" },
  ],
};
export const familyOf = (id) => families.find((f) => f.ids.includes(id));
export const additions = families
  .filter((f) => f.pending)
  .map((f) => ({
    id: f.ids[0],
    name: f.name,
    category: segments[f.segment][0],
    image: f.packshot ? `/images/packaging/${f.packshot}.webp` : segments[f.segment][1],
    imageKind: f.packshot ? "packaging" : "application",
    packLabel: f.packLabel,
    pending: true,
    fields: [],
    applications: [],
    applicationNotes: [],
    benefits: [],
    specs: [],
    packaging: "",
    description:
      "Contact TruBuild for current specifications, pack sizes and availability of " +
      f.name +
      ".",
  }));
export function matchSurface(surface, params) {
  const { ids, groups } = surfaces[surface];
  return ids.filter((id) => {
    // A wet constraint takes precedence even when a dry option is also checked.
    if (surface === "tiling" && id === "trufix-220-grey" &&
        params.getAll("Area of Application").includes("Floors/ Walls - Wet"))
      return false;
    const f = familyOf(id);
    if (params.get("range") === "coatings" && f.segment !== "coatings")
      return false;
    if (
      params.get("use") === "joints" &&
      !groups["Area of Application"]?.["Tile Joints"]?.includes(id)
    )
      return false;
    if (
      params.get("use") === "tiles" &&
      groups["Area of Application"]?.["Tile Joints"]?.includes(id)
    )
      return false;
    return Object.entries(groups).every(([group, options]) => {
      const selected = params
        .getAll(group)
        .filter((s) => Object.hasOwn(options, s));
      return !selected.length || selected.some((s) => options[s].includes(id));
    });
  });
}
export function calculatorKind(p) {
  const f = familyOf(p.id);
  if (!f?.calculator) return null;
  return /^stylo/i.test(f.name)
    ? "grout"
    : /^trufix/i.test(f.name)
      ? "tile-adhesive"
      : "waterproofing";
}
