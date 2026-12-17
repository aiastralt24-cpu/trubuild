import React,{useEffect,useRef,useState} from "react";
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
            <h3>
              {name}
            </h3>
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
export function Range(props) {
  const { segment } = useParams();
  if (!Object.hasOwn(segments, segment)) return <NotFound />;
  const items = families
    .filter((f) => f.segment === segment)
    .map((f) => products.find((p) => p.id === f.ids[0]));
  return (
    <div className="wrap discover">
      <Breadcrumb
        items={[
          { label: "Products", to: "/products" },
          { label: segments[segment][0] },
        ]}
      />
      <h1>{segments[segment][0]}</h1>
      <nav className="range-tabs">
        {Object.entries(segments).map(([key, [name]]) => (
          <Link
            aria-current={segment === key ? "page" : undefined}
            key={key}
            to={"/range/" + key}
          >
            {name}
          </Link>
        ))}
      </nav>
      <p>{items.length} products</p>
      <ProductGrid items={items} {...props} />
    </div>
  );
}
export function Surface(props) {
  const { surface } = useParams(),
    [params, set] = useSearchParams();
  const [filters,setFilters]=useState(false)
  if (!Object.hasOwn(surfaces, surface)) return <NotFound />;
  const { name, groups } = surfaces[surface],
    ids = matchSurface(surface, params);
  function toggle(group, value) {
    const next = new URLSearchParams(params);
    if (next.getAll(group).includes(value)) next.delete(group, value);
    else next.append(group, value);
    set(next, { replace: true });
  }
  return (
    <div className="wrap discover">
      <Breadcrumb
        items={[{ label: "Solutions", to: "/solutions" }, { label: name }]}
      />
      <h1>{name}</h1>
      <nav className="range-tabs">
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
      <button className="surface-toggle" aria-expanded={filters} aria-controls="filter-list" onClick={()=>setFilters(!filters)}>{filters?"Hide filters":"Filter products"}</button>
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
        <aside id="filter-list" className={filters?"show-filters":""}>

          {params.size>0&&<button onClick={()=>set({})}>Clear filters ×</button>}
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
            <details key={surface + g} open={g==="Problems"||params.has(g)}>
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
