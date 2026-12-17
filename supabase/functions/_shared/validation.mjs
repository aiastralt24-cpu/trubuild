export function validateEnquiry(input, documents, productIds) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("Invalid submission.");
  const text = (key, max, required = false) => {
    const value = input[key];
    if (value != null && typeof value !== "string")
      throw new Error(`Invalid ${key}.`);
    const clean = (value || "").trim();
    if (clean.length > max || (required && !clean))
      throw new Error(`Please check ${key}.`);
    return clean;
  };
  const kind = text("kind", 30, true);
  if (
    ![
      "tds_request",
      "tds_download",
      "product_enquiry",
      "general_enquiry",
    ].includes(kind)
  )
    throw new Error("Invalid enquiry type.");
  const tds = kind === "tds_download" || kind === "tds_request";
  const pin = text("pin", 6, tds);
  if (pin && !/^[1-9]\d{5}$/.test(pin))
    throw new Error("Enter a valid six-digit PIN code.");
  const topic = text("topic", 100);
  const routes = new Map([
    ["Dealer", "Regional sales"],
    ["Distributor", "Regional sales"],
    ["Applicator / Contractor", "Loyalty / ASM / TSM / BDM"],
    ["B2B project", "Technical Services / KAM"],
    ["Business partnership", "Regional sales"],
    ["Technical assistance", "Technical Services"],
  ]);
  const team = tds
    ? "Technical Services"
    : routes.get(topic) || "Regional sales / Retailer / Dealer";
  const name = text("name", 100, true),
    email = text("email", 254, !tds).toLowerCase(),
    mobile = text("mobile", 24, tds);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("Enter a valid email address.");
  if (
    mobile &&
    (!/^[+\d\s()-]+$/.test(mobile) ||
      !/^\d{10,15}$/.test(mobile.replace(/\D/g, "")))
  )
    throw new Error("Enter a valid mobile number.");
  const requestId = text("requestId", 36, true);
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      requestId,
    )
  )
    throw new Error("Invalid request ID.");
  const productId = text("productId", 100),
    documentPath = text("documentPath", 200);
  if (productId && !productIds.includes(productId))
    throw new Error("Unknown product.");
  if (kind === "tds_download" && (!Object.hasOwn(documents, documentPath) || documents[documentPath].requestOnly))
    throw new Error("This document is not available.");
  const message = text("message", 2500, !tds);
  return {
    requestId,
    payload: {
      kind,
      name,
      email,
      mobile,
      productId,
      documentPath: kind === "tds_download" ? documentPath : "",
      productName: text("productName", 300),
      message,
      company: text("company", 160),
      city: text("city", 100),
      requirements: text("requirements", 2500),
      topic,
      pin,
      team,
    },
  };
}
