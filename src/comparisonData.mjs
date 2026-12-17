// Only group known aliases. Preserve conditions and original units in each cell.
const aliases = [
  [
    /^tensile strength on casting(?: \(n\/mm2\))?$/,
    "Tensile strength on casting",
  ],
  [/^tensile strength(?: \(n\/mm2\)| \(mpa\))?$/, "Tensile strength"],
  [/^elongation at break(?: \(%\))?$/, "Elongation at break"],
  [/^elongation(?: \(%\))?$/, "Elongation"],
  [/^mixing ratio\b/, "Mixing ratio"],
  [/^dft\b|^dry film thickness\b/, "Dry film thickness"],
  [/^wft\b|^wet film thickness\b/, "Wet film thickness"],
  [/^crack bridging(?: ability)?(?: \(mm\))?$/, "Crack bridging"],
];
const key = (s) =>
  s
    .toLowerCase()
    .replace(/²/g, "2")
    .replace(/[^a-z0-9%µ≥≤<>+]/g, "");
export function propertyName(label) {
  const name = label
    .trim()
    .toLowerCase()
    .replace(/²/g, "2")
    .replace(/[–—-]/g, " ")
    .replace(/\(/g, " (")
    .replace(/\s+/g, " ");
  return aliases.find(([regex]) => regex.test(name))?.[1] || label.trim();
}

export function technicalRows(selected, general = []) {
  const rows = new Map();
  const skip = new Set(general.map((r) => key(r.label)));
  selected.forEach((p, i) => {
    for (const [source, method, value] of p.specs) {
      if (!source?.trim() || !value) continue;
      const label = propertyName(source),
        id = key(label);
      if (skip.has(id)) continue;
      if (!rows.has(id))
        rows.set(id, { label, values: selected.map(() => new Set()) });
      const row = rows.get(id);
      const context =
        key(source) === key(row.label)
          ? ""
          : source.match(/\((?:N\/mm[²2]|MPa|mm|%)\)$/)?.[0] || source;
      row.values[i].add(
        [value, context, method !== "-" && method].filter(Boolean).join(" · "),
      );
    }
  });
  return Array.from(rows.values(), (r) => ({
    label: r.label,
    values: r.values.map((v) => [...v].join("\n")),
  }));
}

export function presetSpec(p, label) {
  if (label === "Mixing ratio") {
    const ratios = p.applicationNotes.filter((n) => /\d\s*:\s*\d/.test(n));
    if (ratios.length) return ratios.join(" ");
  }
  const matches = p.specs.filter(([name, , value]) => {
    if (!name || !value) return false;
    const normalized = propertyName(name);
    if (label === "Film thickness")
      return (
        normalized === "Dry film thickness" || /^film thickness/i.test(name)
      );
    if (label === "Colour") return /^colou?rs?\b/i.test(name);
    return key(normalized).includes(key(label));
  });
  return [
    ...new Set(matches.map(([name, , value]) => name + " · " + value)),
  ].join(" / ");
}

export function costPerFoot(price, coverage) {
  const value = Number(price) / Number(coverage);
  return Number(price) > 0 &&
    Number(coverage) > 0 &&
    Number.isFinite(value) &&
    value > 0
    ? value
    : null;
}
