import React, { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import { products, enquiryUrl } from "./data";
import { segments, surfaces, families, matchSurface } from "./range.mjs";
import { ProductGrid, Breadcrumb } from "./components";
import { NotFound } from "./Catalogue";
export function SurfaceLinks() {
  return (
    <div className="surface-links">
      {Object.entries(segments).map(([key, [name, img, links]]) => (
        <article key={key}>
          <Link to={"/range/" + key}>
            <img src={img} alt="" />
            <h3>{name}</h3>
          </Link>
          <div>
            {Object.entries(links).map(([label, path]) => (
              <Link key={label} to={"/surface/" + path}>
                {label}
              </Link>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
const rangeCopy = {
  waterproofing: {
    title: "waterproofing systems.",
    image: "/images/hero-roof-coating.webp",
    intro:
      "From bathroom floors to exposed terraces, find the right membrane, coating or repair product to keep water out.",
  },
  coatings: {
    title: "wall & roof coatings.",
    image: "/images/hero-exterior-home-v3.webp",
    intro:
      "Choose primers, basecoats and protective finishes for exterior walls and roofs exposed to sun and rain.",
  },
  tiling: {
    title: "tile adhesives & grouts.",
    image: "/images/guides/tiling.webp",
    intro:
      "Match an adhesive to your tile and surface, then choose a grout for the joint width, finish and colour you need.",
  },
};
export function Range(props) {
  const { segment } = useParams();
  if (!Object.hasOwn(segments, segment)) return <NotFound />;
  const items = families
    .filter((f) => f.segment === segment)
    .map((f) => products.find((p) => p.id === f.ids[0]));
  const { title, image, intro } = rangeCopy[segment];
  return (
    <div className="range-page">
      <section className="range-hero">
        <img key={image} src={image} alt="" fetchPriority="high" />
        <div className="range-inner">
          <Breadcrumb
            items={[
              { label: "Products", to: "/products" },
              { label: segments[segment][0] },
            ]}
          />
          <h1>
            Advanced <span>{title}</span>
          </h1>
        </div>
      </section>
      <div className="range-inner range-catalogue">
        <div className="range-intro">
          <p>{intro}</p>
          <nav aria-label="Product ranges">
            {Object.entries(segments).map(([key, [name]]) => (
              <Link
                key={key}
                aria-current={segment === key ? "page" : undefined}
                to={"/range/" + key}
              >
                {key === "coatings" ? "Coatings" : name}
              </Link>
            ))}
          </nav>
        </div>
        <h2>{items.length} products</h2>
        <ProductGrid items={items} {...props} />
      </div>
    </div>
  );
}
const surfaceScenes = {
  bathroom: [
    "Bathroom",
    "waterproofing.",
    "application-wet-v2",
    "Find products for wet floors, pipe penetrations and tile joints, whether you’re fitting a new bathroom or repairing a leak.",
  ],
  podium: [
    "Podium",
    "waterproofing.",
    "guides/tiled-terrace",
    "Choose protection for podium slabs, planters and drainage points by construction type and site conditions.",
  ],
  terrace: [
    "Terrace & roof",
    "waterproofing.",
    "hero-roof-coating",
    "Narrow the range by roof condition, leak location and the performance you need from your waterproofing system.",
  ],
  exterior: [
    "Exterior wall",
    "protection.",
    "hero-exterior-home-v3",
    "Explore primers, coatings and repair products for cracks, damp patches and weathered walls.",
  ],
  tiling: [
    "Tile adhesives",
    "& grouts.",
    "guides/tiling",
    "Match products to the tile, substrate and joint width for your floor or wall.",
  ],
  basement: [
    "Basement",
    "waterproofing.",
    "application-basement-v2",
    "Select products for below-ground walls and slabs by construction stage, application area and water exposure.",
  ],
};
export function SolutionHero({ name, heading, accent, image }) {
  return (
    <section className="range-hero">
      <img key={image} src={image} alt="" fetchPriority="high" />
      <div className="range-inner">
        <Breadcrumb
          items={
            name
              ? [{ label: "Solutions", to: "/solutions" }, { label: name }]
              : [{ label: "Solutions" }]
          }
        />
        <h1>
          {heading} <span>{accent}</span>
        </h1>
      </div>
    </section>
  );
}
export function SurfaceTabs({ surface }) {
  return (
    <nav className="surface-switch" aria-label="Choose a surface">
      {Object.entries(surfaces).map(([key, s]) => (
        <Link
          key={key}
          aria-current={surface === key ? "page" : undefined}
          to={"/surface/" + key}
        >
          {s.name}
        </Link>
      ))}
    </nav>
  );
}
export function Surface(props) {
  const { surface } = useParams(),
    [params, set] = useSearchParams();
  const [filters, setFilters] = useState(false);
  useEffect(() => setFilters(false), [surface]);
  if (!Object.hasOwn(surfaces, surface)) return <NotFound />;
  const { name, groups } = surfaces[surface],
    ids = matchSurface(surface, params);
  function toggle(group, value) {
    const next = new URLSearchParams(params);
    if (next.getAll(group).includes(value)) next.delete(group, value);
    else next.append(group, value);
    set(next, { replace: true });
  }
  const [heading, accent, photo, intro] = surfaceScenes[surface];
  const specific =
    surface === "tiling"
      ? new Map([
          ["tiles", "Tile adhesives."],
          ["joints", "Tile grouts."],
        ]).get(params.get("use"))
      : null;
  return (
    <div className="surface-page range-page">
      <SolutionHero
        name={name}
        heading={specific ? "Tiling & grouting" : heading}
        accent={specific || accent}
        image={"/images/" + photo + ".webp"}
      />
      <div className="range-inner discover surface-content">
        <div className="solution-lead">
          <p>{intro}</p>
          <Link to="/advisor">Find My Product</Link>
        </div>
        <SurfaceTabs surface={surface} />
        <button
          className="surface-toggle"
          aria-expanded={filters}
          aria-controls="filter-list"
          onClick={() => setFilters(!filters)}
        >
          {filters ? "Hide filters" : "Filter products"}
        </button>
        <div className="active-filter">
          {[...params.entries()]
            .filter(([g]) => Object.hasOwn(groups, g))
            .map(([g, v]) => (
              <button key={g + v} onClick={() => toggle(g, v)}>
                {v} ×
              </button>
            ))}
        </div>
        <div className="surface-layout">
          <aside id="filter-list" className={filters ? "show-filters" : ""}>
            {params.size > 0 && (
              <button onClick={() => set({})}>Clear filters ×</button>
            )}
            {params.has("use") && (
              <button
                onClick={() => {
                  params.delete("use");
                  set(params);
                }}
              >
                {params.get("use") === "tiles" ? "Tiling" : "Grouting"} ×
              </button>
            )}
            {params.has("range") && (
              <button
                onClick={() => {
                  params.delete("range");
                  set(params);
                }}
              >
                Coatings ×
              </button>
            )}
            {Object.entries(groups).map(([g, options], i) => (
              <details
                key={surface + g}
                open={g === "Problems" || params.has(g)}
              >
                <summary>{g}</summary>
                {Object.keys(options)
                  .filter((o) => o !== "Bond Strength ≥ 2 mm")
                  .map((o) => (
                    <label key={o}>
                      <input
                        type="checkbox"
                        checked={params.getAll(g).includes(o)}
                        onChange={() => toggle(g, o)}
                      />
                      {o}
                    </label>
                  ))}
              </details>
            ))}
            <button
              className="surface-apply"
              type="button"
              onClick={() => {
                setFilters(false);
                document
                  .querySelector(".surface-toggle")
                  .focus({ preventScroll: true });
                document
                  .querySelector(".surface-toggle")
                  .scrollIntoView({ block: "start" });
              }}
            >
              Show {ids.length} matching{" "}
              {ids.length === 1 ? "product" : "products"}
            </button>
          </aside>
          <section>
            <h2 aria-live="polite">
              {ids.length} matching product{ids.length === 1 ? "" : "s"}
            </h2>
            {ids.length ? (
              <ProductGrid
                items={ids.map((id) => products.find((p) => p.id === id))}
                {...props}
              />
            ) : (
              <p>
                Try removing a filter or{" "}
                <Link
                  to={enquiryUrl(
                    "",
                    name + " – " + [...params.values()].join(", "),
                  )}
                >
                  ask for technical advice
                </Link>
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
const photos={
 'Waterproof a Surface':'roof','Protect Exterior Walls & Roofs':'wall-finish','Fix Tiles':'tiling','Fill Tile Joints':'grout',
 Bathroom:'bathroom',Podium:'roof-junction','Terrace & Roof':'roof','Exterior Wall':'wall-finish',Basement:'basement'
}
function photo(label){
 const choices=[[/pipe|outlet/i,'pipe'],[/drain/i,'drainage'],[/paint/i,'wall-finish'],[/efflo|salts/i,'wall-salts'],[/damp|seepage/i,'wall-damp'],[/joint crack|tile joint/i,'grout'],[/crack/i,'crack'],[/plaster/i,'plaster'],[/repair|porosity/i,'repair'],[/junction|parapet/i,'roof-junction'],[/retaining|foundation|groundwater|basement/i,'basement'],[/tile stain/i,'tile-grout-cleaning-and-handover-v2'],[/marble/i,'stone-brick'],[/tile bending|uneven/i,'large-format-tile-adhesive-planning-v2'],[/tile/i,'tiling'],[/leakage/i,'sealant']]
 return '/images/guides/'+(photos[label]||choices.find(([re])=>re.test(label))?.[1]||'roof')+'-thumb.webp'
}
const needs = {
  "Waterproof a Surface": ["bathroom", "podium", "terrace", "basement"],
  "Protect Exterior Walls & Roofs": ["exterior", "terrace"],
  "Fix Tiles": ["tiling"],
  "Fill Tile Joints": ["tiling"],
};
export function Advisor() {
  const [params] = useSearchParams(),
    need = params.get("need"),
    choices = Object.hasOwn(needs, need) ? needs[need] : null;
  const surface =
    choices?.length === 1
      ? choices[0]
      : choices?.find((s) => s === params.get("surface"));
  const query = new URLSearchParams({ need });
  const target = new URLSearchParams();
  if (need === "Fill Tile Joints") target.set("use", "joints");
  if (need === "Fix Tiles") target.set("use", "tiles");
  if (need === "Protect Exterior Walls & Roofs" && surface) target.set("range","coatings");
  const path = "/surface/" + surface + "?";
  const options = !choices
    ? Object.keys(needs).map((n) => [
        n,
        "/advisor?" + new URLSearchParams({ need: n }),
      ])
    : !surface
      ? choices.map((s) => [
          surfaces[s].name,
          "/advisor?" + query + "&surface=" + s,
        ])
      : Object.keys(surfaces[surface].groups.Problems)
          .map((o) => {
            const next = new URLSearchParams(target);
            next.set("Problems", o);
            return [o, path + next, matchSurface(surface, next).length];
          })
          .filter((a) => a[2]);
  const otherProblems = target.has("range") ? Object.keys(surfaces[surface].groups.Problems).filter(problem=>!options.some(([label])=>label===problem)) : [];
  const heading=useRef(null)
 const step=!choices?1:!surface?2:choices.length===1?2:3
 const total=choices?.length===1?2:3
 useEffect(()=>{if(choices){heading.current.focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"})}},[need,surface])
 return (
    <div className="wrap discover advisor-flow">
    <div className="journey-progress"><progress max={total} value={step} aria-label="Advisor progress"/><span>Step {step} of {total}</span></div>
      <p className="eyebrow">
        PRODUCT ADVISOR{" "}
        {surface ? " / " + surfaces[surface].name : choices ? " / " + need : ""}
      </p>
      <h1 ref={heading} tabIndex={-1}>
        {!choices
          ? "What do you need help with?"
          : !surface
            ? "Which surface needs protection?"
            : "What problem are you facing?"}
      </h1>
      <div className="visual-options" key={need+surface}>
      {options.map(([label,to])=><Link key={label} to={to}><img src={photo(label)} alt=""/><strong>{label}</strong></Link>)}
      {!surface && choices?.includes("bathroom")&&<Link to="/solutions/tanks"><img src="/images/guides/pool-thumb.webp" alt=""/><strong>Water tanks & swimming pools</strong></Link>}
      </div>
      <Link
        className="choice"
        to={
          surface
            ? path + target
            : enquiryUrl("", "I need help choosing a product. " + (need || ""))
        }
      >
        {surface
          ? target.has("range") ? "Show all suitable coatings" : "Show all suitable products"
          : "Something else / I’m not sure"}
      </Link>
      {otherProblems.length>0 && <details className="more-guide">
        <summary>Other problems that may need repair products</summary>
        {otherProblems.map(problem=><Link className="choice" key={problem} to={path+new URLSearchParams({Problems:problem})}>{problem}</Link>)}
      </details>}
      {choices && (
        <Link
          className="back-choice"
          to={surface && choices.length > 1 ? "/advisor?" + query : "/advisor"}
        >
          Back
        </Link>
      )}
    </div>
  );
}
