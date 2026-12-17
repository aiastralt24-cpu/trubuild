export const inbox = "customercare@astraladhesives.com";
export const online = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
export function sheetDraft(product, name, mobile, pin, email) {
  const body = [
    "Please share the current technical data sheet for " + product + ".",
    "Name: " + name,
    "Mobile: " + mobile,
    "PIN: " + pin,
    email && "Email: " + email,
  ]
    .filter(Boolean)
    .join("\n");
  return {
    body,
    href:
      "mailto:" +
      inbox +
      "?subject=" +
      encodeURIComponent("TruBuild | TDS request | " + product) +
      "&body=" +
      encodeURIComponent(body),
  };
}
export async function submitEnquiry(payload, signal) {
  const base = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key)
    throw new Error(
      "Online enquiries are not connected yet. Please contact our team on 1800 309 9393.",
    );
  const response = await fetch(
    `${base.replace(/\/$/, "")}/functions/v1/enquiries`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key },
      body: JSON.stringify(payload),
      signal,
    },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(
      data.error || "We couldn’t submit your details. Please try again.",
    );
  if (!data.id)
    throw new Error("Submission could not be confirmed. Please try again.");
  return data;
}
