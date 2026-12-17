import React, { useState } from "react";
import { Link, useSearchParams, useParams } from "react-router-dom";
import { Grid2X2, PaintBucket, Droplets } from "lucide-react";
import { calculatorKind, surfaces } from "./range.mjs";
import { products, enquiryUrl } from "./data";
import {
  measure,
  adhesiveRules,
  waterproofRules,
  packSizes,
  estimateMaterial,
} from "./calculatorMath.mjs";
import "./material-calculators.css";
const types = {
  "tile-adhesive": {
    title: "Tile adhesive",
    intro: "Plan the bags you need to lay your tiles.",
    icon: Grid2X2,
    image: "/images/hero-interior-floor.webp",
    number: "01",
  },
  grout: {
    title: "Tile grout",
    intro: "Calculate joint filling quantities from your tile dimensions.",
    icon: PaintBucket,
    image: "/images/guides/grout.webp",
    number: "02",
  },
  waterproofing: {
    title: "Waterproofing",
    intro: "Estimate coating quantities for your surface area.",
    icon: Droplets,
    image: "/images/hero-roof-coating.webp",
    number: "03",
  },
};
function available(kind) {
  return products.filter((p) => calculatorKind(p) === kind);
}
const fmt = (n) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export default function MaterialCalculators() {
  const { kind } = useParams();
  return (
    <div className="material-calcs">
      <header>
        <Link to="/" aria-label="TruBuild home">
          <img src="/images/wordmark-clean.webp" alt="TruBuild" />
        </Link>
        <span className="calc-header-caption">
          PROJECT PLANNING / MATERIAL CALCULATORS
        </span>
      </header>
      <nav className="calc-breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/">Home</Link>
          </li>
          <li>
            {kind ? (
              <Link to="/calculator">Calculators</Link>
            ) : (
              <span aria-current="page">Calculators</span>
            )}
          </li>
          {kind && (
            <li>
              <span aria-current="page">
                {types[kind]
                  ? `${types[kind].title} calculator`
                  : "Page not found"}
              </span>
            </li>
          )}
        </ol>
      </nav>
      {!kind ? (
        <>
          <div className="calc-heading calc-home-heading">
            <h1>Material calculators</h1>
          </div>
          <div className="calc-options">
            {Object.entries(types).map(([key, t]) => (
              <Link key={key} to={`/calculator/${key}`}>
                <div className="calc-card-image">
                  <img src={t.image} alt="" />

                  <span className="calc-card-icon">
                    <t.icon size={24} />
                  </span>
                </div>
                <h2>{t.title}</h2>
                <p>{t.intro}</p>
                <span>
                  Calculate quantity
                </span>
              </Link>
            ))}
          </div>
          <nav className="range-tabs">
            {[
              ["Product Advisor", "/advisor"],
              ["Product Comparison", "/compare"],
              ["Tile & grout visualiser", "/visualizer"],
              ["Walltect colour visualiser", "/walltect"],
            ].map(([n, u]) => (
              <Link key={u} to={u}>
                {n}
              </Link>
            ))}
          </nav>
          <Link className="calc-project" to="/calculator/project">
            Planning multiple applications? Open the project quotation workspace{" "}
          </Link>
        </>
      ) : types[kind] ? (
        <Calculator key={kind} kind={kind} />
      ) : (
        <div className="calc-heading">
          <h1>Calculator not found</h1>
          <Link to="/calculator">Choose a calculator</Link>
        </div>
      )}
    </div>
  );
}
function Calculator({ kind }) {
  const [params] = useSearchParams();
  const all = available(kind);
  const [surface, chooseSurface] = useState(""),
    [construction, chooseConstruction] = useState("");
  const matches = (s, c) =>
    all.filter(
      (p) =>
        !s ||
        (c
          ? surfaces[s].groups["Type of Construction"][c]
          : surfaces[s].ids
        ).includes(p.id),
    );
  const list = matches(surface, construction);
  const initial =
    all.find((p) => p.id === params.get("product")) ||
    all.find((p) => adhesiveRules[p.id] || waterproofRules[p.id]) ||
    all[0];
  const [id, setId] = useState(initial.id),
    [input, setInput] = useState({
      area: "",
      unit: "ft2",
      waste: "5",
      length: "600",
      width: "600",
      joint: "3",
      depth: "5",
      factor: "",
      pack: String(packSizes(initial)[0] || ""),
      mrp: "",
      measure: measure(initial),
    }),

    [error, setError] = useState("");
  const product = list.find((p) => p.id === id) || initial,
    rule = (kind === "tile-adhesive" ? adhesiveRules : waterproofRules)[id],
    t = types[kind];
  const unit = input.measure,
    bore = id === "trubuild-boretite",
    joint = id === "trubuild-sealmaster-flexi";
  const dimension = bore ? "bore" : joint ? "m" : "m²",
    areaLabel = bore
      ? "Number of bores"
      : joint
        ? "Joint length (m)"
        : "Surface area";
  function change(key, value) {
    setInput((v) => ({ ...v, [key]: value }));

    setError("");
  }
  function selectProduct(p) {
    setId(p.id);
    change("measure", measure(p));
    change("area", "");
    change("pack", String(packSizes(p)[0] || ""));
    change("factor", "");
    change("mrp", "");
  }
  function field(key, label, extra = {}) {
    return (
      <label>
        {label}
        <input
          type="number"
          min="0"
          step="any"
          required
          value={input[key]}
          onChange={(e) => change(key, e.target.value)}
          {...extra}
        />
      </label>
    );
  }
  let result=null,validation=""
  try{
   if(input.area && (!bore||Number.isInteger(+input.area)) && (!input.mrp || +input.mrp>=0.01))
    result=estimateMaterial(kind,joint||bore?{...input,unit:"m2"}:input,rule?.rate??input.factor)
  }catch(e){validation=e.message}
  function calculate(e){
   e.preventDefault()
   if(!result){setError(validation||"Check the highlighted measurements.");return}
   document.getElementById("estimate").scrollIntoView({block:"nearest"})
  }
  return (
    <>
      <div className="calc-heading">
        <p className="calc-eyebrow">MATERIAL CALCULATOR</p>
        <h1>{t.title} calculator</h1>
        <p>{t.intro}</p>
      </div>
      <nav className="calc-tabs" aria-label="Calculator type">
        {Object.entries(types).map(([key, t]) => (
          <Link
            key={key}
            aria-current={key === kind ? "page" : undefined}
            to={`/calculator/${key}`}
          >
            {t.title}
          </Link>
        ))}
      </nav>
      <div className="calc-layout">
        <form onSubmit={calculate}>
          {kind === "waterproofing" && (
            <div className="calc-fields">
              <label>
                Surface
                <select
                  value={surface}
                  onChange={(e) => {
                    const s = e.target.value;
                    chooseSurface(s);
                    chooseConstruction("");
                    selectProduct(matches(s, "")[0]);
                  }}
                >
                  <option value="">All surfaces</option>
                  {Object.entries(surfaces)
                    .filter(([s]) => matches(s, "").length)
                    .map(([s, v]) => (
                      <option value={s} key={s}>
                        {v.name}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Type of construction
                <select
                  disabled={!surface}
                  value={construction}
                  onChange={(e) => {
                    chooseConstruction(e.target.value);
                    selectProduct(matches(surface, e.target.value)[0]);
                  }}
                >
                  <option value="">All types</option>
                  {["New", "Repair"].map((c) => (
                    <option key={c} disabled={!matches(surface, c).length}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          <label>
            Choose your product
            <select
              value={id}
              onChange={(e) => {
                selectProduct(list.find((p) => p.id === e.target.value));
              }}
            >
              {list.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <div className="calc-fields">
            {field("area", areaLabel, {
              max: 10000,
              ...(bore ? { min: 1, step: 1 } : {}),
            })}
            {!joint && !bore && (
              <label>
                Area unit
                <select
                  value={input.unit}
                  onChange={(e) => change("unit", e.target.value)}
                >
                  <option value="ft2">Square feet (sq ft)</option>
                  <option value="m2">Square metres (m²)</option>
                </select>
              </label>
            )}
          </div>
          {!joint&&!bore&&<label className="area-slide">Adjust area<input aria-label="Adjust surface area" type="range" min="1" max={Math.max(input.unit==="ft2"?2000:200,Math.min(10000,Math.ceil(Number(input.area)||0)))} value={Number(input.area)||1} onChange={e=>change("area",e.target.value)}/></label>}
          {kind === "grout" && (
            <>
              <div className="calc-fields">
                {field("length", "Tile length (mm)")}
                {field("width", "Tile width (mm)")}
                {field("joint", "Joint width (mm)")}
                {field("depth", "Joint depth (mm)")}
              </div>
              {field(
                "factor",
                "Manufacturer-confirmed consumption factor (kg/L)",
              )}
              <p className="calc-help">
                Enter the product’s grout calculation factor from technical
                support. Mixed wet density alone may not represent the quantity
                of packaged product required.
              </p>
            </>
          )}
          {!product.packaging && !rule && kind === "waterproofing" && (
            <label>
              Pack unit
              <select
                value={unit}
                onChange={(e) => {
                  change("measure", e.target.value);
                  change("factor", "");
                  change("pack", "");
                  change("mrp", "");
                }}
              >
                <option>kg</option>
                <option>L</option>
              </select>
            </label>
          )}
          {!rule &&
            kind !== "grout" &&
            field(
              "factor",
              "Confirmed consumption (" + unit + "/" + dimension + ")",
              { min: 0.00001 },
            )}
          <div className="calc-fields">
            {field("waste", "Extra allowance (%)", { max: 30 })}
            {packSizes(product).length ? (
              <label>
                Pack size
                <select
                  value={input.pack}
                  onChange={(e) => {
                    change("pack", e.target.value);
                    change("mrp", "");
                  }}
                >
                  {packSizes(product).map((p) => (
                    <option key={p} value={p}>
                      {p} {unit}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              field("pack", "Confirmed pack size (" + unit + ")", {
                min: 0.001,
              })
            )}
          </div>
          {field("mrp", "MRP per selected pack (₹, optional)", {
            required: false,
            min: 0.01,
          })}
          <details className="calc-basis"><summary>
              {rule
                ? "Published calculation basis"
                : kind === "grout"
                  ? "Grout calculation basis"
                  : "Your confirmed rate"}
            </summary>
            <p>
              {rule?.basis ??
                (kind !== "grout"
                  ? "Enter the rate for the complete system in the units shown. Confirm the rate with technical support before estimating."
                  : "Area × (tile length + tile width) ÷ (tile length × tile width) × joint width × joint depth × confirmed factor. All dimensions in mm.")}
            </p>
            {rule && !bore && kind === "waterproofing" && (
              <p>
                Uses the upper published consumption. The stated coating system
                is already included; coats are not multiplied again.
              </p>
            )}
            {rule && kind === "tile-adhesive" && (
              <p>
                For the stated bed thickness only. Different thicknesses,
                back-buttering and uneven surfaces require a revised consumption
                rate.
              </p>
            )}
            <Link to={`/products/${id}`}>
              View product and technical information
            </Link>
          </details>
          {error && (
            <p role="alert" className="calc-error">
              {error}
            </p>
          )}
          {result&&<output className="mobile-result">{result.packs} {result.packs===1?"pack":"packs"} · {fmt(result.purchase)} {unit}</output>}<button className="calc-submit" type="submit">
            {result?"View estimate":"Calculate quantity"}
          </button>
        </form>
        <aside id="estimate" aria-live="polite">
          {!joint && !bore && (
            <MeasurementDiagram
              kind={kind}
              input={input}
              thickness={rule?.thickness}
            />
          )}
          <div className="calc-selected-product">
            <div className="calc-pack-image">
              <img src={product.image} alt={product.name} />
            </div>
            <div>
              <p className="calc-eyebrow">SELECTED PRODUCT</p>
              <h3>{product.name}</h3>
              {input.pack && (
                <span>
                  {input.pack} {unit} pack
                </span>
              )}
            </div>
          </div>
          <p className="calc-eyebrow">YOUR MATERIAL ESTIMATE</p>
          {result ? (
            <>
              <h2 className="live-estimate" key={result.packs}>
                {result.packs} {result.packs === 1 ? "pack" : "packs"}
              </h2>
              <p>
                {input.pack} {unit} per pack · {fmt(result.purchase)} {unit} to
                purchase
              </p>
              {input.mrp && (
                <p>
                  Material cost ₹{fmt(result.packs * Number(input.mrp))}
                  {!joint && !bore && (
                    <>
                      {" "}
                      · ₹
                      {fmt(
                        (result.packs * Number(input.mrp) * 0.09290304) /
                          result.area,
                      )}{" "}
                      per sq ft including pack rounding
                    </>
                  )}
                </p>
              )}
              <dl>
                <div>
                  <dt>{areaLabel}</dt>
                  <dd>
                    {fmt(result.area)} {dimension}
                  </dd>
                </div>
                <div>
                  <dt>Consumption</dt>
                  <dd>
                    {fmt(result.consumption)} {unit}/{dimension}
                  </dd>
                </div>
                <div>
                  <dt>Before allowance</dt>
                  <dd>
                    {fmt(result.net)} {unit}
                  </dd>
                </div>
                <div>
                  <dt>With {input.waste}% allowance</dt>
                  <dd>
                    {fmt(result.total)} {unit}
                  </dd>
                </div>
                <div>
                  <dt>Pack rounding surplus</dt>
                  <dd>
                    {fmt(result.surplus)} {unit}
                  </dd>
                </div>
              </dl>
              <p className="calc-help">
                Planning estimate only. Confirm product suitability, surface
                condition and application requirements before ordering. Pack
                quantities are rounded up.
              </p>
              <Link
                to={enquiryUrl(
                  product.name,
                  input.area +
                    " " +
                    (joint || bore ? dimension : input.unit) +
                    " · " +
                    result.packs +
                    " × " +
                    input.pack +
                    " " +
                    unit +
                    " " +
                    surface +
                    " " +
                    construction,
                )}
              >
                Discuss your project
              </Link>
            </>
          ) : (
            <>
              <h2>Enter your measurements</h2>
              <p>
                Your pack count updates as you type.
              </p>
            </>
          )}
        </aside>
      </div>
    </>
  );
}

function MeasurementDiagram({ kind, input, thickness }) {
  const tile = kind === "grout";
  const ratio = tile
    ? Math.max(
        0.45,
        Math.min(2, Number(input.length) / Number(input.width) || 1),
      )
    : 1.65;
  const scale=tile?1:0.62+0.38*Math.min(1,Math.sqrt(Math.max(0,Number(input.area)||0)*(input.unit==="ft2"?0.09290304:1)/100))
  const w = scale*180 * Math.sqrt(ratio),
    h = scale*110 / Math.sqrt(ratio),
    x = (360 - w) / 2,
    y = (230 - h) / 2;
  const gap = tile ? Math.max(3, Math.min(16, Number(input.joint) || 3)) : 5;
  const area =
    Number(input.area) > 0
      ? `${fmt(Number(input.area))} ${input.unit === "ft2" ? "sq ft" : "m²"}`
      : "Your surface area";
  return (
    <div className="calc-diagram">
      <div className="calc-diagram-heading">
        <span>{tile ? "JOINT & TILE PREVIEW" : "SURFACE PREVIEW"}</span>
        <span>Illustrative · not to scale</span>
      </div>
      <svg
        viewBox="0 0 360 250"
        role="img"
        aria-label={
          tile
            ? `Tile ${input.length} by ${input.width} mm, joint ${input.joint} mm, depth ${input.depth} mm`
            : area
        }
      >
        <path
          d="M20 230H340 M20 210H340 M20 190H340 M20 170H340 M20 150H340 M20 130H340 M20 110H340 M20 90H340 M20 70H340 M20 50H340 M40 35V230 M80 35V230 M120 35V230 M160 35V230 M200 35V230 M240 35V230 M280 35V230 M320 35V230"
          stroke="#dbe1d4"
          strokeWidth=".6"
        />
        <rect x={x} y={y + 8} width={w} height={h} rx="3" fill="#aab8a1" />
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx="3"
          fill={tile ? "#ffcc00" : "#d2dcc9"}
          stroke="#778b6b"
        />
        {tile &&
          [0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={x + ((i % 2) * (w + gap)) / 2}
              y={y + (Math.floor(i / 2) * (h + gap)) / 2}
              width={(w - gap) / 2}
              height={(h - gap) / 2}
              rx="2"
              fill="#f5f3eb"
              stroke="#b6bcae"
            />
          ))}
        <path
          d={`M${x} ${y - 14}h${w} M${x} ${y - 19}v10 M${x + w} ${y - 19}v10`}
          fill="none"
          stroke="#52634a"
        />
        <text
          x="180"
          y={y - 24}
          textAnchor="middle"
          fill="#34442e"
          fontSize="12"
        >
          {tile ? `${input.length || "—"} mm` : area}
        </text>
        <text x="180" y="235" textAnchor="middle" fill="#34442e" fontSize="12">
          {tile
            ? `${input.width || "—"} mm wide · ${input.joint || "—"} mm joints · ${input.depth || "—"} mm deep`
            : kind === "tile-adhesive" && thickness
              ? `${thickness} mm adhesive bed · published coverage`
              : "Use the specified application rate"}
        </text>
      </svg>
    </div>
  );
}
