import { comparisonGroup } from "./productGroups.mjs";
import {QuickView} from "./QuickView";
import { buildIndex, search } from "./searchEngine.mjs";
import {online} from "./enquiries.mjs";
import { TdsDownload, TdsLink } from "./TdsDownload";
import packaging from "./packaging.json";
import { ProductGallery, ProductColour, PackSizeSelector, StickyProductEnquiry } from "./ProductGallery";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  LayoutGrid,
  List,
  Search,
  X,
  SlidersHorizontal,
  Check,
  FileText,
} from "lucide-react";
import {
  products,
  categories,
  solutions,
  documentFor,
  enquiryUrl,
} from "./data";
import {
  PageIntro,
  ProductGrid,
  Button,
  Breadcrumb,
  AdvisorBanner,
} from "./components";
import "./catalogue-refinement.css";

import {BenefitIcon,ProductTools,Preset} from "./ProductTools";
import {segments,familyOf} from "./range.mjs";
const catalogueSearchIndex = buildIndex({ products });
const categoryGroups = [
  { name: "Waterproofing", categories: ["Roof Acrylic Coatings", "Exterior Acrylic Coatings", "Cementitious Coatings", "Crystalline Waterproofing", "PU Coatings", "Sheet Membranes", "Membrane Accessories"] },
  { name: "Tiles & grouts", categories: ["Cementitious Tile Adhesives", "PU Modified Hybrid Epoxy Adhesive", "Cementitious Grouts", "Epoxy Tile Grouts"] },
  { name: "Repair & bonding", categories: ["Bonding Agents", "Integral and Latex Polymers", "Repair Grouts"] },
  { name: "Protection & sealants", categories: ["Epoxy Coatings", "Protective Coatings", "Professional Sealants"] },
];
const categoryDescriptions = {
  "Roof Acrylic Coatings": "Explore acrylic waterproof coatings for roof applications.",
  "Exterior Acrylic Coatings": "Explore acrylic coatings for exterior wall protection.",
  "Cementitious Coatings": "Explore cement-based waterproofing coatings and systems.",
  "Crystalline Waterproofing": "Explore crystalline treatments for concrete waterproofing.",
  "PU Coatings": "Explore polyurethane coating options for waterproofing applications.",
  "Sheet Membranes": "Explore sheet membrane waterproofing systems.",
  "Membrane Accessories": "Find accessories for membrane installation and detailing.",
  "Cementitious Tile Adhesives": "Explore cement-based adhesives for tile installation.",
  "PU Modified Hybrid Epoxy Adhesive": "Explore hybrid epoxy adhesive options for tile installation.",
  "Cementitious Grouts": "Explore cement-based grouts for tile joints.",
  "Epoxy Tile Grouts": "Explore epoxy grout options for tile joints.",
  "Bonding Agents": "Explore bonding agents for construction and repair work.",
  "Integral and Latex Polymers": "Explore integral admixtures and latex polymer options.",
  "Repair Grouts": "Explore grouts for repair and construction applications.",
  "Epoxy Coatings": "Explore epoxy coating options for your project.",
  "Protective Coatings": "Explore protective treatments for construction surfaces.",
  "Professional Sealants": "Explore sealants for joints and construction detailing.",
};

export function Catalogue({ compare, toggle }) {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(() => categoryGroups.find(g => g.categories.includes(params.get("category")))?.name || "Waterproofing");
  useEffect(() => {
    const selected = categoryGroups.find(g => g.categories.includes(params.get("category")));
    if (selected) setOpenGroup(selected.name);
  }, [params]);
  const filterRef = useRef(null);
  const filterTrigger = useRef(null);
  const view = params.get("view") === "list" ? "list" : "grid";
  useEffect(() => {
    if (!filtersOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = filterRef.current;
    panel.querySelector("button")?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") setFiltersOpen(false);
      if (event.key === "Tab") {
        const controls = [...panel.querySelectorAll("button, a, select")].filter(el => el.getClientRects().length && !el.disabled);
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", onKey); filterTrigger.current?.focus(); };
  }, [filtersOpen]);
  const q = params.get("search") || "",
    cat = params.get("category") || "",
    application = params.get("application") || "";
  const matchedProducts = useMemo(() => q.trim() ? search(catalogueSearchIndex, q).results.map(r => r.product) : products, [q]);
  const filtered = matchedProducts.filter(p => (!cat || p.category === cat) && (!application || p.applications.includes(application)));
  function update(key, val) {
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        val ? p.set(key, val) : p.delete(key);
        return p;
      },
      { replace: true },
    );
  }
  const activeCount = Number(!!cat) + Number(!!application);
  return (
    <div className="catalogue-v2 catalogue-v3 catalogue-refined">
      <section className="catalogue-masthead">
        <Breadcrumb items={[{ label: "Products" }]} /><nav className="range-tabs">{Object.entries(segments).map(([key,[name]])=><Link key={key} to={'/range/'+key}>{name}</Link>)}</nav>
        <div className="catalogue-title-row">
          <div>

            <h1>
              Find the right <span>product.</span>
            </h1>
          </div>
          <div className="catalogue-intro">

            <Link to="/advisor">
              Not sure which product?
            </Link>
          </div>
        </div>
        <div className="catalogue-searchbar">
          <Search size={22} />
          <label className="sr-only" htmlFor="product-search">
            Search products
          </label>
          <input
            id="product-search"
            value={q}
            onChange={(e) => update("search", e.target.value)}
            placeholder="Search products, codes or uses — e.g. roof coating"
          />
          {q ? (
            <button
              aria-label="Clear search"
              onClick={() => update("search", "")}
            >
              <X size={20} />
            </button>
          ) : (
            <span className="search-hint">EXPLORE THE RANGE</span>
          )}
        </div>
      </section>
      <div className="catalogue-workspace">
        <button
          ref={filterTrigger}
          className="catalogue-mobile-filters"
          aria-expanded={filtersOpen}
          aria-controls="catalogue-filters"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <SlidersHorizontal size={18} /> Filters{" "}
          {activeCount > 0 && <span>{activeCount}</span>}
          <span>{cat || "All categories"}</span>
        </button>
        {filtersOpen && <button className="catalogue-filter-backdrop" aria-label="Close filters" onClick={() => setFiltersOpen(false)} />}
        <aside
          ref={filterRef}
          role={filtersOpen ? "dialog" : undefined}
          aria-modal={filtersOpen ? true : undefined}
          aria-label="Product filters"
          id="catalogue-filters"
          className={"catalogue-sidebar " + (filtersOpen ? "is-open" : "")}
        >
          <button className="catalogue-filter-close" onClick={() => setFiltersOpen(false)}>Close filters <X size={20} /></button>
          <div className="sidebar-heading">
            <h2>Browse by category</h2>
            {(cat || application || q) && (
              <button onClick={() => setParams({})}>Reset</button>
            )}
          </div>
          <div className="catalogue-categories" aria-label="Product categories">
            <button aria-pressed={!cat} onClick={() => update("category", "")}>
              <span>All products</span>
              <small>{products.length}</small>
            </button>
            {categoryGroups.map(group => (
              <div className="category-family" key={group.name}>
                <button className="category-family-toggle" aria-expanded={openGroup === group.name}
                  aria-controls={"category-" + group.name.split(" ")[0].toLowerCase()}
                  onClick={() => setOpenGroup(current => current === group.name ? "" : group.name)}>
                  <span>{group.name}{group.categories.includes(cat) && <i aria-label="Contains selected category" />}</span>
                </button>
                <div id={"category-" + group.name.split(" ")[0].toLowerCase()} className="category-family-items" hidden={openGroup !== group.name}>
                  {group.categories.filter(c => categories.includes(c)).map(c => (
                    <button key={c} aria-pressed={cat === c} onClick={() => update("category", cat === c ? "" : c)}>
                      <span>{c}</span><small>{products.filter(p => p.category === c).length}</small>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="application-filter">
            <label htmlFor="application">Application area</label>
            <select
              id="application"
              value={application}
              onChange={(e) => update("application", e.target.value)}
            >
              <option value="">All applications</option>
              {solutions.map((s) => (
                <option key={s.id} value={s.sourceName}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <button className="catalogue-filter-apply" onClick={() => setFiltersOpen(false)}>Show {filtered.length} products</button>
          <Link className="catalogue-guidance" to="/advisor">
            <strong>Need a little guidance?</strong>
            <span>Find your product</span>
          </Link>
        </aside>
        <section className="catalogue-results" aria-label="Product results">
          <div className="catalogue-results-top">
            <div className="catalogue-category-intro"><h2>
              {cat || "All products"}{" "}
              <span role="status">
                {filtered.length} result{filtered.length === 1 ? "" : "s"}
              </span>
            </h2>
            <p>{categoryDescriptions[cat] || "Browse the range, or choose a category to narrow your search."}</p></div>
            <div className="catalogue-view-switch" role="group" aria-label="Product display">
              <button aria-pressed={view === "grid"} onClick={() => update("view", "")}><LayoutGrid size={16} /> Grid</button>
              <button aria-pressed={view === "list"} onClick={() => update("view", "list")}><List size={17} /> List</button>
            </div>
          </div>
          {(cat || application || q) && (
            <div className="catalogue-active-filters">
              {[
                ["search", q],
                ["category", cat],
                ["application", application],
              ]
                .filter(([, v]) => v)
                .map(([key, value]) => (
                  <button
                    key={key}
                    onClick={() => update(key, "")}
                    aria-label={"Remove " + key + " filter: " + value}
                  >
                    {value}
                    <X size={13} />
                  </button>
                ))}
              <button className="clear-filters" onClick={() => setParams({})}>
                Clear all
              </button>
            </div>
          )}
          {filtered.length ? (
            <div className={"catalogue-product-grid " + (view === "list" ? "is-list" : "")}>
              {filtered.map((p) => (
                <article className="catalogue-item" key={p.id}>
                  <Link
                    className="catalogue-item-image"
                    to={"/products/" + p.id}
                    aria-label={"View " + p.name}
                  >
                    <img
                      src={p.image}
                      alt={p.imageKind === "application"?"":p.name + (p.imageKind === "document" ? " technical data sheet preview" : " official packaging")}
                      loading="lazy"
                    />
                    {p.imageKind === "document" && <span className="catalogue-document-label">TDS preview</span>}
                  </Link>
                  <div className="catalogue-item-copy">
                    <span className="catalogue-item-category">
                      {p.category}
                    </span>
                    <Link to={"/products/" + p.id}>
                      <h3>{p.name}</h3>
                    </Link>
                  </div>
                  <div className="catalogue-item-actions">
                    <QuickView product={p} className="catalogue-view-product"/>
                    <button
                      aria-label={"Compare " + p.name}
                      aria-pressed={compare.includes(p.id)}
                      onClick={() => toggle(p.id)}
                    >
                      <span
                        className={
                          "compare-box " +
                          (compare.includes(p.id) ? "checked" : "")
                        }
                      >
                        {compare.includes(p.id) && <Check size={12} />}
                      </span>
                      <span className="compare-action-label">{compare.includes(p.id) ? "Selected" : "Compare"}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="catalogue-empty">
              <Search size={30} />
              <h2>No matching products.</h2>
              <p>
                Try another product name or remove a filter to see more options.
              </p>
              <Button onClick={() => setParams({})}>
                Clear search & filters
              </Button>
              <Link className="text-link" to={enquiryUrl("", q)}>
                Ask our technical team
              </Link>
            </div>
          )}
          <div className="catalogue-endnote">
            <FileText size={18} />
            <span>Need specifications or application guidance?</span>
            <Link to="/resources">
              Visit the resource library
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export function ProductDetail(props) {
  const { id } = useParams();
  return <ProductDetailContent key={id} {...props} />;
}

function ProductDetailContent({ compare, toggle }) {
  const [panel,setPanel]=useState(0);
  const [variant, setVariant] = useState(0);
  const [tdsOpen, setTdsOpen] = useState(false);
  const actionRef = useRef(null);
  const { id } = useParams();
  const p = products.find((p) => p.id === id);
  if (!p) return <NotFound />;
  if(p.pending)return <div className="wrap discover"><Breadcrumb items={[{label:p.category,to:'/range/'+familyOf(id).segment},{label:p.name}]}/><div className="partner-intro"><div><p className="eyebrow">{p.category}</p><h1>{p.name}</h1><p>{p.description}</p><Button to={enquiryUrl(p.name)}>Enquire about this product</Button><button className="tds-action" onClick={()=>setTdsOpen(true)}>Request TDS <FileText size={18}/></button>{tdsOpen&&<TdsDownload product={p} document={documentFor(p)} onClose={()=>setTdsOpen(false)}/>}<ProductTools p={p}/></div>{p.imageKind === "packaging" ? <ProductGallery key={p.id} product={p}/> : <img src={p.image} alt=""/>}</div><Preset p={p}/></div>
  const selectedPack = p.packSizes?.[variant] || packaging[p.id]?.variants?.[variant]?.label || "";
  const d = documentFor(p),
    related = products
      .filter((x) => x.category === p.category && x.id !== p.id)
      .slice(0, 3);
  const enquiry = enquiryUrl(p.name + (selectedPack ? " — " + selectedPack : ""));
  const highlights = [...new Set(p.benefits.filter(Boolean))];
  return (
    <>
      <div className="wrap">
        <Breadcrumb
          items={[{ label: "Products", to: "/products" }, { label: p.name }]}
        />
        <section className="product-detail">
          <ProductGallery key={p.id + variant} product={p} variant={variant} />
          <div className="detail-copy">
            <Link
              className="eyebrow"
              to={"/products?category=" + encodeURIComponent(p.category)}
            >
              {p.category}
            </Link>
            <h1>{p.name}</h1>
            {p.aliases?.length > 0 && <p className="fineprint">Also known as {p.aliases.join(" / ")}</p>}
            <p>{p.subtitle || p.description}</p>
            {highlights.length > 0 && <ul className="product-highlights" aria-label="Key benefits">{highlights.slice(0,4).map(text => <li key={text}><BenefitIcon text={text}/><span>{text}</span></li>)}</ul>}
            {highlights.length>4&&<details className="more-benefits"><summary>More benefits</summary><ul>{highlights.slice(4).map(text=><li key={text}>{text}</li>)}</ul></details>}
            <div className="product-selection">
            <PackSizeSelector product={p} variant={variant} onChange={setVariant} />
            <ProductColour product={p} products={products} />
            <div className="detail-actions" ref={actionRef}>
              <Button to={enquiry}>Enquire about this product</Button>
              <button className="tds-action" onClick={()=>setTdsOpen(true)}>{!online||d.pending?"Request":"Download"} TDS <FileText size={18}/></button>
            </div>
            <button className="compare-product-minor" onClick={()=>toggle(p.id)} aria-pressed={compare.includes(p.id)}>
              {compare.includes(p.id) ? <Check size={16}/> : <span>+</span>}{compare.includes(p.id) ? 'Added to comparison' : 'Compare product'}
            </button>
            {tdsOpen && <TdsDownload product={p} document={d} onClose={()=>setTdsOpen(false)}/>}
            </div>
          </div>
        </section>
        <StickyProductEnquiry product={p} selectedPack={selectedPack} actionRef={actionRef} href={enquiry} />
        <section className="detail-information">
          <div>
            <h2>Technical information</h2><ProductTools p={p}/>
            <p>
              Review the current technical data sheet before specifying or
              applying a product.
            </p>
          </div>
          <div className="tech-panels">
 <div className="tech-controls" role="group" aria-label="Product information">{["Overview","Application","Specifications","Downloads"].map((label,i)=><button key={label} aria-pressed={panel===i} onClick={()=>setPanel(i)}>{label}</button>)}</div>
 <section hidden={panel!==0}><h3>Pack sizes, coverage &amp; storage</h3>              <p>
                <strong>Available sizes</strong>
                <br />
                {p.packaging ||
                  "Confirm current pack sizes with the TruBuild team."}
              </p>
              {p.coverage && <p><strong>Coverage / dosage</strong><br />{p.coverage}</p>}
              {p.shelfLife && <p><strong>Shelf life</strong><br />{p.shelfLife}</p>}
              {p.storage && <p><strong>Storage</strong><br />{p.storage}</p>}
              {p.tdsVersion && <p className="fineprint">TDS {p.tdsVersion} · Checked 9 October 2026</p>}
</section>
 <section hidden={panel!==1}><h3>Areas of Application</h3>            <div className="detail-tags">
              {p.applications.map((a) => (
                <Link
                  key={a}
                  to={"/products?application=" + encodeURIComponent(a)}
                >
                  {a}
                </Link>
              ))}
            </div>
              <ul>
                {p.fields.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
              <h3>Application process</h3>
              {!p.applicationNotes.length ? <Link className="tb-link" to={enquiryUrl(p.name,"Please share the current surface preparation and application instructions.")}>Request application instructions</Link> : !p.tdsVersion && <p className="fineprint">Summary from earlier TruBuild guidance. Confirm the current method and timings before starting work.</p>}{p.applicationNotes.map((n, i) => (
                <p className="notice" key={i}>
                  {n}
                </p>
              ))}
</section>
 <section hidden={panel!==2}>              {p.specs.length === 0 ? <p>Contact our technical team for product specifications and application guidance.</p> : <><p className="fineprint">
                {p.tdsVersion
                  ? `Source: final approved TDS ${p.tdsVersion}, page${p.specPages.length > 1 ? "s" : ""} ${p.specPages.join(", ")}. Checked 9 October 2026.`
                  : "Published product-page values; not checked against a replacement TDS in the October 2026 review. Confirm current specifications with the technical team."}
              </p>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Standard</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.specs
                      .filter((r) => r.length)
                      .map((row, i) => (
                        <tr key={i}>
                          {row.map((v, j) => (
                            <td key={j}>{v || "—"}</td>
                          ))}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div></>}
</section>
 <section hidden={panel!==3}>              <button className="document-link" onClick={()=>setTdsOpen(true)}><FileText/>{!online||d.pending?"Request":"Download"} technical data sheet</button><p className="fineprint">
                Need an SDS or a project-specific certificate? Request it with
                your product enquiry.
              </p>
<Link className="tb-link" to={enquiryUrl(p.name,"Please share available safety and warranty documents.")}>Request supporting documents</Link></section>
 </div>
        </section>
        <Preset p={p}/>{related.length > 0 && !comparisonGroup(p.id) && (
          <section className="section">
            <div className="section-heading">
              <h2>Explore the range.</h2>
              <Link
                className="text-link"
                to={"/products?category=" + encodeURIComponent(p.category)}
              >
                See category
              </Link>
            </div>
            <ProductGrid items={related} compare={compare} toggle={toggle} />
          </section>
        )}
      </div>
    </>
  );
}
export function NotFound() {
  return (
    <section className="empty section">
      <span className="eyebrow">PAGE NOT FOUND</span>
      <h1>Let’s find a better way.</h1>
      <p>
        This page doesn’t exist. Explore the catalogue or start with your
        application.
      </p>
      <Button to="/products">Explore products</Button>
    </section>
  );
}
