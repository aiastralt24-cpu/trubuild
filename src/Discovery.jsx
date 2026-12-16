import React from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowUpRight, ArrowLeft } from "lucide-react";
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
              {name} <ArrowUpRight />
            </h3>
          </Link>
          <div>
            {Object.entries(links).map(([label, path]) => (
              <Link key={label} to={"/surface/" + path}>
                {label}
                <ArrowUpRight size={16} />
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
      <p>
        {items.length} products · Select a product for details and available
        variants.
      </p>
      <ProductGrid items={items} {...props} />
    </div>
  );
}
export function Surface(props) {
  const { surface } = useParams(),
    [params, set] = useSearchParams();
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
      <p className="filter-help">
        Select any option within a group. Products must match each group you
        use.
      </p>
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
        <aside>
          <button onClick={() => set({})}>Clear filters ×</button>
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
            <details key={surface + g} open={i < 2 || params.has(g)}>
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
                ask for technical advice ↗
              </Link>
            </p>
          )}
        </section>
      </div>
    </div>
  );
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
  return (
    <div className="wrap discover advisor-flow">
      <p className="eyebrow">
        PRODUCT ADVISOR{" "}
        {surface ? " / " + surfaces[surface].name : choices ? " / " + need : ""}
      </p>
      <h1>
        {!choices
          ? "What do you need help with?"
          : !surface
            ? "Which surface needs protection?"
            : "What problem are you facing?"}
      </h1>
      {options.map(([label, to]) => (
        <Link className="choice" key={label} to={to}>
          {label}
          <ArrowUpRight />
        </Link>
      ))}
      {!surface && choices?.includes("bathroom") && (
        <Link className="choice" to="/solutions/tanks">
          Water tanks & swimming pools <ArrowUpRight />
        </Link>
      )}
      <Link
        className="choice"
        to={
          surface
            ? path + target
            : enquiryUrl("", "I need help choosing a product. " + (need || ""))
        }
      >
        {surface
          ? "Show all suitable products"
          : "Something else / I’m not sure"}
        <ArrowUpRight />
      </Link>
      {choices && (
        <Link
          className="back-choice"
          to={surface && choices.length > 1 ? "/advisor?" + query : "/advisor"}
        >
          <ArrowLeft /> Back
        </Link>
      )}
    </div>
  );
}
