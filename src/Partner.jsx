import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "./components";
import { SurfaceLinks } from "./Discovery";
import { enquiryUrl } from "./data";
const pages = {
  dealer: [
    "Become a dealer or distributor",
    "Bring Astral’s construction chemicals to your market. Stock products for waterproofing, coatings and tile installation with support from our manufacturing and distribution network.",
    "Dealer",
    "Register as a dealer",
    "Which territories are open?",
    "Share your city, service area and existing product range. Regional sales can confirm local availability and depot coverage.",
  ],
  applicator: [
    "Join Tru Heroes",
    "Tru Heroes is the loyalty programme for waterproofing applicators, contractors and tile masons. Register your interest for help with enrolment, product selection and technical guidance.",
    "Applicator / Contractor",
    "Register as an applicator",
    "How do I access the app?",
    "Ask the loyalty team for the official app link, current rewards and enrolment steps for your trade.",
  ],
  b2b: [
    "Project sales",
    "For builders, consultants and project managers. Work with Astral’s technical team on material selection, specification reviews and project approvals, from substructure membranes to exterior coating systems.",
    "B2B project",
    "Enquire about a project",
    "Can I review similar projects?",
    "Include the project location, building type and application in your enquiry. Ask for relevant reference sites, test reports and commercial support.",
  ],
};
export function Partner({ kind }) {
  const [title, desc, type, cta, q, a] = pages[kind];
  const contact = (topic, requirements) =>
    "/contact?" + new URLSearchParams({ type: topic, requirements });
  return (
    <div className="wrap discover">
      <div className="partner-intro">
        <div>
          <p className="eyebrow">ASTRAL TRUBUILD</p>
          <h1>{title}</h1>
          <p>{desc}</p>
          <Button to={contact(type, cta)}>{cta}</Button>
          {kind === "dealer" ? (
            <Button to={contact("Distributor", "Distributor registration")}>
              Register as a distributor
            </Button>
          ) : (
            <Button
              to={contact(
                type,
                kind === "b2b"
                  ? "Please share the project sales brochure and reference sites."
                  : "Please send the Tru Heroes app download link.",
              )}
            >
              {kind === "b2b" ? "Request project brochure" : "Request app link"}
            </Button>
          )}
        </div>
        <img
          src={
            kind === "applicator"
              ? "/images/hero-roof-coating.webp"
              : "/images/architecture.webp"
          }
          alt=""
        />
      </div>
      <h2>Explore product categories</h2>
      <SurfaceLinks />
      <h2>Frequently asked questions</h2>
      <details open>
        <summary>{q}</summary>
        <p>{a}</p>
      </details>
      <details>
        <summary>How do I choose a product?</summary>
        <p>
          Use the <Link to="/advisor">Product Advisor ↗</Link> to match a
          surface and problem, or call{" "}
          <a href="tel:18003099393">1800 309 9393</a>.
        </p>
      </details>
      <nav className="range-tabs">
        <Link to="/blogs">Read the blog ↗</Link>
        <Link to="/advisor">Find a product ↗</Link>
        <Link to="/contact">Contact support ↗</Link>
      </nav>
    </div>
  );
}
export function Walltect() {
  const [colour, set] = useState("#d8bc98"),
    [original, show] = useState(false);
  return (
    <div className="wrap discover">
      <p className="eyebrow">WALLTECT</p>
      <h1>Colour visualiser</h1>
      <p>
        Try a colour on the exterior walls. These sample shades are
        illustrative. Confirm your choice with a physical shade card.
      </p>
      <div className="wall-view">
        <svg
          viewBox="0 0 600 338"
          role="img"
          aria-label="Exterior colour preview"
        >
          <image
            href="/images/hero-exterior-home-v3.webp"
            width="600"
            height="338"
          />
          {!original && (
            <path
              style={{ mixBlendMode: "multiply" }}
              fill={colour}
              fillRule="evenodd"
              d="M48 64L72 46 107 58 201 9 333 76 349 69 450 122 450 94 477 88 518 121 518 272 478 274 478 180 376 158 300 169 300 278 201 294 201 256 112 255 112 281 50 275Z M74 87L84 89 84 142 74 145Z M236 73L282 91 282 158 236 148Z M485 134L510 145 510 192 485 187Z M486 219H511V261H486Z M334 98L368 91 450 129 450 177 376 158 335 164Z M301 169L376 160 465 183 465 205 376 188 301 193Z"
            />
          )}
        </svg>
        <div>
          <h2>Wall colour</h2>
          <div className="swatches">
            {[
              "#fdf8eb",
              "#d8bc98",
              "#c0876a",
              "#a6b9ab",
              "#9db4ca",
              "#737a7c",
            ].map((c) => (
              <button
                key={c}
                aria-label={"Preview " + c}
                aria-pressed={colour === c}
                style={{ background: c }}
                onClick={() => {
                  set(c);
                  show(false);
                }}
              />
            ))}
          </div>
          <label>
            Custom colour{" "}
            <input
              type="color"
              value={colour}
              onChange={(e) => {
                set(e.target.value);
                show(false);
              }}
            />{" "}
            {colour}
          </label>
          <button className="choice" onClick={() => show(!original)}>
            {original ? "Show selected colour" : "View original"}
          </button>
          <Button
            to={enquiryUrl(
              "Walltect",
              "Please help me match a shade close to " + colour,
            )}
          >
            Request a shade card
          </Button>
        </div>
      </div>
    </div>
  );
}
