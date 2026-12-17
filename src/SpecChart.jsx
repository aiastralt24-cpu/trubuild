import React from "react";
import { elongationLimit } from "./specVisuals.mjs";
export function SpecChart({ items }) {
  const series = items
    .map((p) => ({ ...elongationLimit(p), name: p.name }))
    .filter((x) => x.limit > 0);
  if (series.length < 2) return null;
  const max = Math.max(...series.map((x) => x.limit));
  return (
    <figure className="spec-chart">
      <figcaption>
        Elongation at break <small>Published lower limits · ASTM D 412</small>
      </figcaption>
      {series.map((x) => (
        <div key={x.name}>
          <span>{x.name}</span>
          <div>
            <i style={{ width: (x.limit / max) * 100 + "%" }} />
          </div>
          <b>{x.text}</b>
        </div>
      ))}
    </figure>
  );
}
