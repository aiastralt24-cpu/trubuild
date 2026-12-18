import { placeProducts } from "./placeProducts.mjs";
import { surfaces, matchSurface } from "./range.mjs";

export const projects = {
  New: "New construction",
  Repair: "Repair or renovation",
};

export const places = {
  terrace: {
    name: "Terrace & roof",
    image: "hero-roof-coating",
    guide: "roof",
  },
  bathroom: {
    name: "Bathroom",
    image: "visualizer/bathroom-spa",
    guide: "wet",
  },
  exterior: {
    name: "Exterior walls",
    image: "guides/wall-finish",
    guide: "exterior",
  },
  balcony: {
    name: "Balcony",
    image: "visualizer/outdoor",
    guide: "wet",
    topics: placeProducts.balcony,
  },
  kitchen: {
    name: "Kitchen",
    image: "visualizer/kitchen",
    guide: "wet",
    topics: placeProducts.kitchen,
  },
  podium: { name: "Podium", image: "guides/tiled-terrace", guide: "roof" },
  basement: {
    name: "Basement",
    image: "application-basement-v2",
    guide: "basement",
  },
  tiling: {
    name: "Floors & tiling",
    image: "hero-interior-floor",
    guide: "tiling",
  },
  tanks: {
    name: "Water tanks",
    image: "application-tanks-v2",
    guide: "tanks",
    topics: placeProducts.tanks,
  },
  sealants: {
    name: "Joints & gaps",
    image: "application-sealants-v2",
    guide: "sealants",
    topics: placeProducts.sealants,
  },
  repair: {
    name: "Concrete & mortar",
    image: "application-repair-v2",
    guide: "repair",
    topics: placeProducts.repair,
  },
};

export const housePlaces = {
  roof: "terrace",
  wet: "bathroom",
  tiling: "tiling",
  repair: "repair",
  sealants: "sealants",
  basement: "basement",
  exterior: "exterior",
  tanks: "tanks",
};

export const scopes = {
  coatings: {
    label: "Coatings",
    filter: { range: "coatings" },
    places: ["terrace", "exterior"],
  },
  tiles: { label: "Tile fixing", filter: { use: "tiles" }, places: ["tiling"] },
  joints: { label: "Grouting", filter: { use: "joints" }, places: ["tiling"] },
};

export const needs = {
  "Waterproof a Surface": {
    places: ["bathroom", "podium", "terrace", "basement"],
  },
  "Protect Exterior Walls & Roofs": {
    places: scopes.coatings.places,
    scope: "coatings",
  },
  "Fix Tiles": { places: scopes.tiles.places, scope: "tiles" },
  "Fill Tile Joints": { places: scopes.joints.places, scope: "joints" },
};

export function placeUrl(place, project, scope, detail, confirmed = false) {
  const query = new URLSearchParams();
  if (place) query.set("place", place);
  if (project) query.set("project", project);
  if (scope) query.set("scope", scope);
  if (detail) query.set("detail", detail);
  if (confirmed && detail) query.set("confirmed", detail);
  return query.size ? "/solutions?" + query : "/solutions";
}

// Both journeys derive choices and results from the same catalogue columns.
// The quick assistant leaves construction type open until the visitor refines it.
export function recommendation(
  place,
  project,
  scope,
  detail,
  confirmed = false,
) {
  const surface = surfaces[place];
  const filter = new URLSearchParams(
    scopes[scope]?.places?.includes(place) ? scopes[scope].filter : undefined,
  );
  if (project === "New" || project === "Repair")
    filter.set("Type of Construction", project);
  const group = project === "New" ? "Area of Application" : "Problems";
  const topics = places[place].topics?.[project];
  const options = surface
    ? Object.keys(surface.groups[group])
    : Object.keys(topics || {});
  const valid = options.includes(detail);
  if (valid && surface) filter.set(group, detail);
  const rule = valid && topics ? topics[detail] : null;
  const confirmation = rule?.confirm && !confirmed ? rule.confirm : null;
  const ids = surface
    ? matchSurface(place, filter)
    : confirmation
      ? []
      : rule?.ids || [];
  const guide = guideFor(place, valid ? detail : "");
  return { options, valid, ids, filter, guide, rule, confirmation };
}

function guideFor(place, detail) {
  if (place === "tanks" || detail === "Tile Joint Leakage")
    return places[place].guide;
  if (/tile|grout/i.test(detail) && !/roof/i.test(detail)) return "tiling";
  if (
    [
      "Joints and gaps",
      "Expansion Joints",
      "Joint & Gap Filling",
      "Leaking joints",
    ].includes(detail)
  )
    return "sealants";
  if (
    [
      "Concrete Repair",
      "Cracks in concrete",
      "Plaster Repair",
      "Cracks in Screed & Concrete",
    ].includes(detail)
  )
    return "repair";
  return places[place].guide;
}

// Keep catalogue keys intact in URLs while presenting familiar site language.
const labels = {
  Efflorescence: "White salt deposits",
  "Tile Debonding": "Loose or hollow tiles",
  "Drainage/Pipe Leakage": "Leaking drains or pipes",
  "Chajjas/ Parapet Leakage": "Leaks at sunshades or parapets",
  "Paint Peel off": "Peeling paint",
  "Lippage/ Uneven Tiles": "Uneven tiles",
  "Non Sunken": "Level bathroom floor",
  Sunken: "Sunken bathroom floor",
  "Core-Cut": "Pipe openings",
  "Vertical Outlets Leakages": "Leaking wall outlets",
  "Roof Topcoat -  Open to Sky": "Exposed roof finish",
  "RCC Slab - Undercoat": "Under a concrete slab finish",
  "Un-Confined Retaining Wall": "Accessible retaining wall",
  "Floors/ Walls - Dry": "Dry floors or walls",
  "Floors/ Walls - Wet": "Wet floors or walls",
};
export const detailLabel = (detail) => labels[detail] || detail;

export const guidance = {
  "Cracked tile joints":
    "Check for loose tiles and movement at the joint before choosing a replacement grout. Movement joints need a flexible sealant.",
  "Tile Joint Leakage":
    "Check the grout, pipe connections and waterproofing below the tiles. Replacing damaged grout can close a local gap, but a leaking pipe or failed membrane needs separate repair.",
  "Drainage/Pipe Leakage":
    "Check the pipe connection and drain first. Once the plumbing is sound, inspect the waterproofing around the opening before replacing finishes.",
  "Tile Debonding":
    "Check which tiles sound hollow and whether the surface underneath is sound. Match the adhesive to the tile material, size and exposure before refixing.",
  "Paint Peel off":
    "Trace the moisture source and check the condition of the plaster. Remove loose material and confirm primer and coating compatibility before repainting.",
  Efflorescence:
    "White salts can appear as moisture travels through masonry. Trace where the moisture enters before choosing a surface treatment.",
  "Tile Joint Cracks":
    "Check whether the tiles are moving and whether the gap is a movement joint. A flexible joint and an ordinary grout joint need different materials.",
  "Tile Stain Removal":
    "Identify the tile finish and the stain before choosing a cleaner. Check compatibility with both the tile and the grout.",
};
