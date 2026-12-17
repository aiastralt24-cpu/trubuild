import {SpecChart} from "./SpecChart";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { X, FileText } from "lucide-react";
import { products, documentFor, enquiryUrl } from "./data";
import { TdsLink } from "./TdsDownload";
import "./comparison.css";

const missing = "Not listed";
const generalRows = [
  ["Product category", (p) => p.category],
  ["Applications", (p) => p.fields?.join("\n")],
  ["Key benefits", (p) => p.benefits?.join("\n")],
  ["Coverage / dosage", (p) => p.coverage],
  ["Pack sizes", (p) => p.packaging],
  ["Application guidance", (p) => p.applicationNotes?.join("\n")],
  ["Shelf life", (p) => p.shelfLife],
  ["Storage", (p) => p.storage],
];
export function CompareProducts({ compare, onSelectionChange }) {
  const [differences, setDifferences] = useState(false);
  const selected = compare
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);
  const slots = [
    ...selected,
    ...Array(Math.max(0, 3 - selected.length)).fill(null),
  ];
  const change = (index, id) => {
    const next = selected.map((p) => p.id);
    if (id) next[index] = id;
    else next.splice(index, 1);
    onSelectionChange(next.filter(Boolean));
  };
  const different = (values) =>
    new Set(values.map((v) => (v || missing).trim())).size > 1;
  const rows = generalRows.map(([label, get]) => ({
    label,
    values: selected.map(get),
  }));
  const normalize = (label) => label.toLowerCase().replace(/[^a-z0-9]/g, "");
  const labels = new Map();
  for (const p of selected)
    for (const [label] of p.specs)
      if (label && !rows.some((r) => normalize(r.label) === normalize(label)))
        labels.set(normalize(label), label);
  const specs = [...labels].map(([key, label]) => ({
    label,
    values: selected.map((p) =>
      [
        ...new Set(
          p.specs
            .filter(([k]) => k && normalize(k) === key)
            .map(([, method, v]) =>
              [v, method && method !== "-" ? method : ""]
                .filter(Boolean)
                .join(" · "),
            ),
        ),
      ].join("\n"),
    ),
  }));
  const visible = (list) =>
    list.filter(
      (row) => !differences || selected.length < 2 || different(row.values),
    );
  const renderRows = (list) =>
    visible(list).map((row, i) => (
      <tr
        key={row.label + "-" + i}
        className={
          different(row.values) && selected.length > 1 ? "cp-different" : ""
        }
      >
        <th scope="row">
          {row.label}
          {row.method && row.method !== "-" && <small>{row.method}</small>}
        </th>
        {slots.map((p, index) => (
          <td key={p?.id || index}>
            {p ? (
              <span className={!row.values[index] ? "cp-missing" : ""}>
                {row.values[index]?.length>135?<details><summary>View {row.label.toLowerCase()}</summary>{row.values[index]}</details>:row.values[index] || missing}
              </span>
            ) : (
              <span className="cp-empty-value">—</span>
            )}
          </td>
        ))}
      </tr>
    ));
  return (
    <section className="cp-page wrap">
      <Link className="cp-back" to="/products">
        Back to products
      </Link>
      <div className="cp-intro">
        <div>
          <h1>Compare products</h1>
        </div><p>Choose up to three products.</p>
      </div><SpecChart items={selected}/>
      {!selected.length&&<div className="cp-starters">{[
 ["Bathroom waterproofing","trubuild-aqualock","trubuild-aqualock-flexi"],
 ["Roof coatings","trubuild-rooftect-prime","trubuild-rooftect-advanced"],
 ["Tile adhesives","trufix-220-grey","trufix-220-plus-grey"]
 ].map(([name,...ids])=><button key={name} onClick={()=>onSelectionChange(ids)}><div>{ids.map(id=><img key={id} src={products.find(p=>p.id===id).image} alt=""/>)}</div><strong>{name}</strong><small>{ids.map(id=>products.find(p=>p.id===id).name).join(' vs ')}</small></button>)}</div>}
      <div className="cp-toolbar">
        <span>
          <strong>{selected.length} / 3</strong> products selected
        </span>
        <label>
          <input
            type="checkbox"
            checked={differences}
            disabled={selected.length < 2}
            onChange={(e) => setDifferences(e.target.checked)}
          />{" "}
          Show differences only
        </label>
        {selected.length > 0 && (
          <button onClick={() => onSelectionChange([])}>Clear all</button>
        )}
      </div>
      {selected.length > 1 &&
        new Set(selected.map((p) => p.category)).size > 1 && (
          <p className="cp-notice">
            These products belong to different categories. Compare their
            intended applications before considering them as alternatives.
          </p>
        )}
      <p className="cp-scroll-hint">
        Swipe across the table to compare all products
      </p>
      <div
        className="cp-scroll"
        role="region"
        aria-label="Product comparison table"
        tabIndex={0}
      >
        <table className="cp-table">
          <caption className="cp-sr">
            Comparison of selected TruBuild products, including published
            specifications and test methods.
          </caption>
          <colgroup>
            <col className="cp-label-col" />
            <col />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="cp-corner">
                <span>YOUR SHORTLIST</span>
              </th>
              {slots.map((p, index) => (
                <th scope="col" key={index} className="cp-product">
                  <label className="cp-sr" htmlFor={"cp-select-" + index}>
                    Product {index + 1}
                  </label>
                  <select
                    id={"cp-select-" + index}
                    value={p?.id || ""}
                    onChange={(e) => change(index, e.target.value)}
                  >
                    <option value="">
                      {p ? "Remove product" : "+ Add a product"}
                    </option>
                    {products
                      .filter(
                        (item) =>
                          item.id === p?.id || !compare.includes(item.id),
                      )
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} · {item.category}
                        </option>
                      ))}
                  </select>
                  {p ? (
                    <>
                      <button
                        className="cp-remove"
                        onClick={() => change(index, "")}
                        aria-label={"Remove " + p.name}
                      >
                        <X size={16} />
                      </button>
                      <div className="cp-pack">
                        <img
                          src={p.image}
                          alt={p.pending ? "" : p.name + " packaging"}
                        />
                      </div>
                      <span className="cp-category">{p.category}</span>
                      <h2>{p.name}</h2>

                      <Link to={"/products/" + p.id}>
                        View details
                      </Link>
                    </>
                  ) : (
                    null
                  )}
                </th>
              ))}
            </tr>
          </thead>
          {selected.length > 0 && (
            <tbody>
              <tr className="cp-group">
                <th colSpan={4}>
                  01 <span>At a glance</span>
                </th>
              </tr>
              {renderRows(rows)}
              {visible(specs).length > 0 && (
                <>
                  <tr className="cp-group">
                    <th colSpan={4}>
                      02 <span>Technical specifications</span>
                    </th>
                  </tr>
                  {renderRows(specs)}
                </>
              )}
              <tr className="cp-group">
                <th colSpan={4}>
                  03 <span>Documents & next steps</span>
                </th>
              </tr>
              <tr>
                <th scope="row">Technical data sheet</th>
                {slots.map((p, index) => (
                  <td key={index}>
                    {p && (
                      <>
                        <TdsLink
                          className="cp-document"
                          product={p}
                          sheet={documentFor(p)}
                        >
                          {documentFor(p).pending
                            ? "Request data sheet"
                            : "Open data sheet"}{" "}
                          <FileText size={16} />
                        </TdsLink>
                        {p.tdsVersion && (
                          <small className="cp-version">
                            Version {p.tdsVersion}
                          </small>
                        )}
                      </>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          )}
        </table>
      </div>
      {selected.length > 0 && (
        <div className="cp-bottom">
          <p>
            Values are reproduced from published product data. Different test
            methods or conditions are shown separately. Missing data does not
            mean a product lacks that property.
          </p>
          <Link to={enquiryUrl(selected.map((p) => p.name).join(", "))}>
            Discuss your shortlist
          </Link>
        </div>
      )}
    </section>
  );
}
