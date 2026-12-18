import { costPerFoot } from "./comparisonData.mjs";
import { comparisonGroup, selectedIds, cost } from "./productGroups.mjs";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  X,
  Package,
  PaintBucket,
} from "lucide-react";
import "./product-groups.css";
import React from "react";
import { Link } from "react-router-dom";
import { Layers, ShieldCheck, Droplets, Sun, Timer } from "lucide-react";
import { calculatorKind } from "./range.mjs";
import { products, enquiryUrl } from "./data";
export function BenefitIcon({ text }) {
  const Icon = /water|moist|leak/i.test(text)
    ? Droplets
    : /uv|sun|heat/i.test(text)
      ? Sun
      : /fast|time|quick/i.test(text)
        ? Timer
        : /bond|adhes|coat/i.test(text)
          ? Layers
          : ShieldCheck;
  return <Icon size={19} />;
}
export function ProductTools({ p }) {
  const kind = calculatorKind(p);
  return (
    <div className="range-tabs">
      {kind && (
        <Link to={"/calculator/" + kind + "?product=" + p.id}>
          Consumption calculator
        </Link>
      )}
      {p.warranty ? (
        <a download href={p.warranty}>
          Download warranty
        </a>
      ) : (
        <Link
          to={enquiryUrl(
            p.name,
            "Please confirm warranty eligibility and share applicable documents.",
          )}
        >
          Check warranty
        </Link>
      )}
    </div>
  );
}
function PackCost({ product }) {
  const [price, setPrice] = React.useState("");
  const [coverage, setCoverage] = React.useState("");
  const rate = costPerFoot(price, coverage);
  return (
    <div className="comparison-cost">
      <details>
        <summary>Estimate cost</summary>
        <label>
          Pack price (₹)
          <input
            type="number"
            min="0.01"
            step="any"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </label>
        <label>
          Coverage per pack (sq ft)
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            value={coverage}
            onChange={(e) => setCoverage(e.target.value)}
          />
        </label>
      </details>
      <output aria-live="polite">
        {rate !== null
          ? (rate < 0.01
              ? "Under ₹0.01"
              : "₹" +
                rate.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })) + " / sq ft"
          : price && coverage
            ? "Enter positive values."
            : ""}
      </output>
      {product.id !== "paint" && (
        <Link
          to={enquiryUrl(
            product.name,
            "Please confirm coverage and approximate material cost per sq ft.",
          )}
        >
          Request cost
        </Link>
      )}
    </div>
  );
}
const paint = { id: "paint", name: "Regular paint" };
function ProductHeading({ column, current }) {
  const items = selectedIds(column, current).map((id) =>
    id === "paint" ? paint : products.find((item) => item.id === id),
  );
  const active = column.ids.includes(current);
  return (
    <th scope="col" aria-current={active ? "true" : undefined}>
      <div className="pc-packs">
        {items.map((item) => {
          const src = column.pack
            ? "/images/packaging/" + column.pack + ".webp"
            : !item.pending && item.image;
          const content = src ? (
            <img src={src} alt={item.name} loading="lazy" />
          ) : item === paint ? (
            <PaintBucket size={38} />
          ) : (
            <span>
              <Package size={32} />
              Image pending
            </span>
          );
          return item === paint || item.id === current ? (
            <React.Fragment key={item.id}>{content}</React.Fragment>
          ) : (
            <Link
              key={item.id}
              aria-label={"View " + item.name}
              to={"/products/" + item.id}
            >
              {content}
            </Link>
          );
        })}
      </div>
      <strong>{column.system ? "Walltect Pro System" : items[0].name}</strong>
      <div className="pc-actions">
        {items.map((item) =>
          item === paint ? (
            <span key={item.id}>Reference</span>
          ) : item.id === current ? (
            <span className="pc-here" key={item.id}>
              Currently viewing
              {column.system
                ? " · " + item.name.split(" ").pop().toLowerCase()
                : ""}
            </span>
          ) : (
            <Link key={item.id} to={"/products/" + item.id}>
              {column.system
                ? item.name.split(" ").pop().toLowerCase()
                : "View product"}{" "}
              <ArrowUpRight size={14} />
            </Link>
          ),
        )}
      </div>
    </th>
  );
}
function Feature({ value }) {
  if (typeof value === "boolean")
    return (
      <span className={value ? "pc-yes" : "pc-no"}>
        {value ? <Check size={16} /> : <X size={16} />}
        {value ? "Yes" : "No"}
      </span>
    );
  return (
    value ?? (
      <span className="pc-unknown" aria-label="Unconfirmed">
        —
      </span>
    )
  );
}
export function Preset({ p }) {
  const group = comparisonGroup(p.id);
  return group ? <Comparison p={p} group={group} /> : null;
}
function Comparison({ p, group: { columns, labels, note } }) {
  const rail = React.useRef(null);
  const [edges, setEdges] = React.useState({ left: false, right: false });
  const update = React.useCallback(() => {
    const el = rail.current;
    setEdges({
      left: el.scrollLeft > 1,
      right: el.scrollWidth - el.clientWidth - el.scrollLeft > 1,
    });
  }, []);
  React.useEffect(() => {
    const el = rail.current;
    const current = el.querySelector("[aria-current]");
    el.scrollLeft =
      current.offsetLeft - el.querySelector("thead th").offsetWidth;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    return () => observer.disconnect();
  }, [p.id, update]);
  function move(direction) {
    const el = rail.current;
    const width = el
      .querySelector("thead th:nth-child(2)")
      .getBoundingClientRect().width;
    el.scrollBy({
      left: direction * width,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section className="pc-group" aria-labelledby="pc-title">
      <div className="pc-heading">
        <h2 id="pc-title">Compare with similar products</h2>
        {(edges.left || edges.right) && (
          <div>
            <button
              aria-label="Previous product"
              disabled={!edges.left}
              onClick={() => move(-1)}
            >
              <ArrowLeft size={19} />
            </button>
            <button
              aria-label="Next product"
              disabled={!edges.right}
              onClick={() => move(1)}
            >
              <ArrowRight size={19} />
            </button>
          </div>
        )}
      </div>
      <div
        className="pc-rail"
        role="region"
        aria-label="Product comparison"
        tabIndex={0}
        ref={rail}
        onScroll={update}
      >
        <table aria-labelledby="pc-title" style={{ "--count": columns.length }}>
          <thead>
            <tr>
              <th scope="col">Product</th>
              {columns.map((col) => (
                <ProductHeading column={col} current={p.id} key={col.ids[0]} />
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((label, index) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {columns.map((col) => (
                  <td
                    key={col.ids[0]}
                    className={
                      col.ids.includes(p.id) ? "pc-current" : undefined
                    }
                  >
                    {label === cost ? (
                      <PackCost
                        product={
                          col.ids[0] === "paint"
                            ? paint
                            : products.find((x) => x.id === col.ids[0])
                        }
                      />
                    ) : (
                      <Feature value={col.values[index]} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pc-notes">
        {note}{" "}
        {labels.some(
          (label, i) =>
            label !== cost && columns.some((c) => c.values[i] == null),
        ) && "A dash means the value is unconfirmed. "}
        {labels.includes(cost) &&
          "Estimates use your price and coverage for all coats, excluding labour, waste and pack rounding."}{" "}
        <Link
          to={enquiryUrl(
            p.name,
            "Please confirm the comparison details and latest specifications.",
          )}
        >
          Confirm specifications
        </Link>
      </div>
    </section>
  );
}
