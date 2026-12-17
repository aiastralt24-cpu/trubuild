// Only show percentage scales for comparable ASTM D412 elongation thresholds.
// These are published lower limits, not measured scores or service life.
export function elongationLimit(product) {
  const row = product.specs?.find(
    ([name, method]) =>
      /^elongation( at break)?(\s*\(%\))?$/i.test(name?.trim()) &&
      /^ASTM D\s*412(:2016)?$/i.test(method?.trim()),
  );
  if (!row) return null;
  const [name, method, value] = row;
  const m = /^(Min\.?|≥|>)\s*(\d+(?:\.\d+)?)\s*%?$/i.exec(value?.trim());
  if (!m || !(name + value).includes("%")) return null;
  return { limit: Number(m[2]), text: m[1] + " " + m[2] + "%", method };
}
