import {SpecChart} from "./SpecChart";
import React from "react";
import { Link } from "react-router-dom";
import {
  Layers,
  ShieldCheck,
  Droplets,
  Sun,
  Timer,
  } from "lucide-react";
import { familyOf, calculatorKind, surfaces } from "./range.mjs";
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
const category = "Product category",
  cost = "Approx. material cost / sq ft",
  mix = "Mixing ratio",
  elongation = "Elongation",
  tensile = "Tensile strength",
  pressure = "Hydrostatic pressure",
  coat = ["Warranty", elongation, "Crack bridging", "Film thickness"];
function parameters(name) {
  if (/sbr|buildcrete/i.test(name))
    return [
      category,
      mix,
      "Polymer content",
      "Bond strength",
      "Compressive strength",
      cost,
    ];
  if (/trubond/i.test(name))
    return [category, elongation, tensile, "Puncture resistance", pressure];
  if (/trufix/i.test(name))
    return [
      "IS 15477 type",
      "Floor / wall",
      "Interior",
      "Exterior",
      "Tile-on-Tile",
      "Wet areas",
      "Vibrational areas",
    ];
  if (/stylo/i.test(name))
    return [category, mix, "Joint width", "Compressive strength", "Colour"];
  if (/walltect/i.test(name))
    return [category, ...coat, "UV resistance", "Anti-carbonation", cost];
  if (/rooftect/i.test(name))
    return [category, ...coat, "Surface temperature reduction", cost];
  return [category, mix, elongation, tensile, pressure, cost];
}
function value(p, label) {
  if (label === category) return p.category;
  if (p.id === "paint") return;
  const groups = surfaces.tiling.groups;
  if (label === "IS 15477 type")
    return Object.entries(groups["Indian Standard - IS 15477:2019"]).find(
      ([, ids]) => ids.includes(p.id),
    )?.[0];
  const area =
    {
      "Wet areas": "Floors/ Walls - Wet",
      "Vibrational areas": "Vibrational Areas",
    }[label] || label;
  if (groups["Area of Application"][area]?.includes(p.id)) return "Yes";
  if (label === "Floor / wall")
    return ["Floor", "Wall"]
      .filter((x) => new RegExp(x, "i").test(p.fields.join(" ")))
      .join(" / ");
  if (label === mix)
    return p.applicationNotes.find(
      (n) => /mix/i.test(n) && /\d\s*:\s*\d/.test(n),
    );
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  return p.specs
    .filter(([k, , v]) => k && v && norm(k).includes(norm(label)))
    .map(([k, , v]) => k + " · " + v)
    .join(" / ");
}
export function Preset({ p }) {
  const f = familyOf(p.id);
  if (!f?.compare) return null;
  const [lo, hi] = f.compare;
  const list = [lo, p.id, hi]
    .filter(Boolean)
    .map((id) =>
      id === "paint"
        ? { id, name: "Regular paint", category: "Generic paint" }
        : products.find((x) => x.id === id),
    );
  return (
    <section className="preset">
      <h2>Find More Products</h2>
      <p>
        Compare {p.name} with similar options. A dash means the value needs
        confirmation.
      </p>
      <SpecChart items={list}/><div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Property</th>
              {list.map((x) => (
                <th key={x.id}>
                  {x.id === "paint" || x === p ? (
                    x.name
                  ) : (
                    <Link to={"/products/" + x.id}>{x.name}</Link>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parameters(f.name).map((label) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {list.map((x) => (
                  <td key={x.id} className={x === p ? "current-product" : ""}>
                    {value(x,label)==="Yes"?<span className="verified-fit">✓ Yes</span>:value(x, label) ||
                      (label === cost && x.id !== "paint" ? (
                        <Link
                          to={enquiryUrl(
                            x.name,
                            "Please share approximate material cost per sq ft.",
                          )}
                        >
                          Request cost
                        </Link>
                      ) : (
                        "—"
                      ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
