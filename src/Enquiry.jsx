import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Mail, Phone, MapPin, Plus } from "lucide-react";
import { submitEnquiry } from "./enquiries.mjs";
import offices from "./offices.json";

const inbox = "customercare@astraladhesives.com";
const online = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
const topics = [
  "General enquiry",
  "Product enquiry",
  "Technical assistance",
  "Homeowner",
  "Dealer",
  "Distributor",
  "Applicator / Contractor",
  "B2B project",
  "Business partnership",
];
const fields = {
  name: ["Full name", "name", "text", 100],
  email: ["Email address", "email", "email", 160],
  phone: ["Mobile number", "tel", "tel", 24],
  city: ["City", "address-level2", "text", 100],
  company: ["Business name", "organization", "text", 160],
  pin: ["PIN code", "postal-code", "text", 6],
  product: ["Product name or code", "off", "text", 300],
};
export function Enquiry({ topic, trade, requestApp = false }) {
  const [params] = useSearchParams();
  const [choice, choose] = useState(
    topics.includes(params.get("type"))
      ? params.get("type")
      : params.get("product")
        ? "Product enquiry"
        : "General enquiry",
  );
  const type = topic || choice;
  const business = [
    "Dealer",
    "Distributor",
    "B2B project",
    "Business partnership",
  ].includes(type);
  const [sending, setSending] = useState(false),
    [error, setError] = useState(""),
    [reference, setReference] = useState(""),
    [requestId, setId] = useState("");
  const [draft, setDraft] = useState(null);
  const messageHint =
    type === "Business partnership"
      ? "Tell us what kind of partnership you have in mind."
      : business
        ? "Which areas do you serve and what products do you currently stock?"
        : trade
          ? "Tell us about your work or ask about enrolment."
          : "Tell us what you need help with.";
  function reset() {
    setError("");
    setDraft(null);
    setId("");
    setReference("");
  }
  useEffect(reset, [topic, trade, requestApp]);
  async function send(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const read = (k) => String(form.get(k) || "").trim();
    const message =
      read("message") ||
      (requestApp
        ? "I would like to access the Tru Heroes app."
        : trade
          ? "I would like to join Tru Heroes."
          : topic
            ? "I am interested in becoming a TruBuild " +
              type.toLowerCase() +
              "."
            : "");
    const requirements = [
      trade && "Trade: " + trade,
      requestApp &&
        read("message") &&
        "Please send the Tru Heroes app download link.",
    ]
      .filter(Boolean)
      .join("\n");
    const id = requestId || crypto.randomUUID();
    const payload = {
      requestId: id,
      kind:
        read("product") || type === "Product enquiry"
          ? "product_enquiry"
          : "general_enquiry",
      topic: type,
      name: read("name"),
      email: read("email"),
      mobile: read("phone"),
      pin: read("pin"),
      company: read("company"),
      city: read("city"),
      productName: read("product"),
      requirements,
      message,
    };
    if (
      !payload.name ||
      !payload.city ||
      !message ||
      (business && !payload.company)
    ) {
      setError("Complete the required fields before continuing.");
      return;
    }
    if (
      payload.mobile &&
      !/^[0-9]{10,15}$/.test(payload.mobile.replace(/\D/g, ""))
    ) {
      setError("Enter a valid phone number including the area code if needed.");
      return;
    }
    if (!online) {
      const body = [
        message,
        requirements,
        "",
        ...Object.keys(fields)
          .filter(read)
          .map((k) => fields[k][0] + ": " + read(k)),
      ]
        .filter(Boolean)
        .join("\n");
      const href =
        "mailto:" +
        inbox +
        "?subject=" +
        encodeURIComponent("TruBuild | " + type) +
        "&body=" +
        encodeURIComponent(body);
      setDraft({ href, body });
      return;
    }
    setId(id);
    setSending(true);
    setError("");
    try {
      const result = await submitEnquiry(payload, AbortSignal.timeout(20000));
      setReference(result.id);
    } catch (err) {
      setError(
        err.name === "TimeoutError"
          ? "The request timed out. Please try again."
          : err.message,
      );
    } finally {
      setSending(false);
    }
  }
  function field(key, required = false) {
    const [label, autoComplete, inputType, maxLength] = fields[key];
    return (
      <label key={key}>
        {label}
        {required ? " *" : ""}
        <input
          name={key}
          type={inputType}
          autoComplete={autoComplete}
          required={required}
          maxLength={maxLength}
          defaultValue={
            key === "product" ? params.get("product") || "" : undefined
          }
          {...(key === "pin"
            ? { inputMode: "numeric", pattern: "[1-9][0-9]{5}" }
            : key === "phone"
              ? { pattern: "[+0-9 \\(\\)\\-]+" }
              : {})}
        />
      </label>
    );
  }
  if (reference)
    return (
      <div role="status" className="tb-confirm">
        <h2>Enquiry received</h2>
        <p>Reference {reference}</p>
        <button onClick={reset}>Send another enquiry</button>
      </div>
    );
  return (
    <form onInvalidCapture={e=>{const group=e.target.closest("details");if(group)group.open=true}} className="tb-form" onSubmit={send} onChange={reset}>
      {!topic && (
        <label>
          How can we help?
          <span className="tb-select">
            <select value={choice} onChange={(e) => choose(e.target.value)}>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <Plus size={17} />
          </span>
        </label>
      )}
      <div className="tb-fields">
        {field("name", true)}
        {field("email", true)}
        {field("city", true)}
        {business && field("company", true)}

      </div>
      <details className="optional-fields"><summary>Phone{business||topic?" and PIN code":""} (optional)</summary><div className="tb-fields">{field("phone")}{(business||topic)&&field("pin")}</div></details>
      {!topic &&
        [
          "Technical assistance",
          "Product enquiry",
          "Homeowner",
          "B2B project",
        ].includes(type) &&
        field("product")}
      <label>
        {topic ? "Additional details" : "Message *"}
        <textarea
          name="message"
          rows={3}
          maxLength={2500}
          defaultValue={topic ? "" : params.get("requirements") || ""}
          placeholder={
            type === "B2B project"
              ? "Describe your project and specification needs."
              : messageHint
          }
          required={!topic}
        />
      </label>
      {error && (
        <p className="tds-error" role="alert">
          {error}
        </p>
      )}
      {draft ? (
        <div className="tb-draft" role="status">
          <p>
            Your draft is ready. Send it from your email app to complete your
            enquiry.
          </p>
          <a href={draft.href} className="tb-action">
            Open email app
          </a>
          <details>
            <summary>View or copy your message</summary>
            <p>{inbox}</p>
            <pre>{draft.body}</pre>
          </details>
        </div>
      ) : (
        <div className="tb-submit">
          <button className="tb-action" disabled={sending}>
            {sending
              ? "Sending…"
              : online
                ? topic
                  ? "Submit registration"
                  : "Send enquiry"
                : "Prepare email"}
          </button>
          <small>
            {online
              ? "We’ll use your details to respond to this request."
              : "Review your message before sending it from your email app."}
          </small>
        </div>
      )}
    </form>
  );
}
export function Contact() {
  const [city, setCity] = useState(offices[0].city);
  const office = offices.find((x) => x.city === city);
  return (
    <div className="tb-page tb-contact">
      <div className="tb-shell tb-columns">
        <section>
          <h1>Contact us</h1>
          <div className="tb-direct">
            <a href="tel:18003099393">
              <Phone />
              <span>
                <small>Toll-free</small>1800 309 9393
              </span>
            </a>
            <a href={"mailto:" + inbox}>
              <Mail />
              <span>
                <small>Customer care</small>
                {inbox}
              </span>
            </a>
          </div>
          <div className="tb-office">
            <h2>Find an office</h2>
            <label className="tb-select">
              <MapPin size={19} />
              <select
                aria-label="Office city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                {offices.map((o) => (
                  <option key={o.city}>{o.city}</option>
                ))}
              </select>
              <Plus size={17} />
            </label>
            <div aria-live="polite">
              <strong>{office.type}</strong>
              <address>{office.address}</address>
              <a
                className="tb-link"
                href={
                  "https://www.google.com/maps/search/?api=1&query=" +
                  encodeURIComponent(office.address)
                }
                target="_blank"
                rel="noreferrer"
              >
                View on Google Maps
              </a>
            </div>
          </div>
        </section>
        <section className="tb-paper">
          <h2>Send an enquiry</h2>
          <Enquiry />
        </section>
      </div>
    </div>
  );
}
