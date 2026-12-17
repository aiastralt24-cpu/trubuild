import React, { useState } from "react";
import { Link } from "react-router-dom";
import {Store,Truck,Droplets,Grid2X2,HardHat} from "lucide-react";
import { Button } from "./components";
import { SurfaceLinks } from "./Discovery";
import { enquiryUrl } from "./data";
import { Enquiry } from "./Enquiry";
import { blogs } from "./blogs.mjs";
import { segments } from "./range.mjs";

function Dealer() {
  const [role, choose] = useState("Dealer");
  return (
    <div className="tb-page">
      <section className="tb-stock">
        <div className="tb-shell">
          <div>
            <h1>
              Stock TruBuild
              <br />
              in your market.
            </h1>
            <p>
              Offer waterproofing, coatings and tile adhesives from one supplier, backed by Astral’s manufacturing and distribution network.
            </p>
            <a className="tb-action" href="#partnership">
              Start an enquiry
            </a>
          </div>
          <div className="tb-lineup" aria-label="TruBuild product range">
            {[
              [47, "SBR 333"],
              [63, "Trufix 110"],
              [44, "Rooftect Advanced"],
            ].map(([id, name]) => (
              <img
                key={id}
                alt={name}
                src={"/images/packaging/" + id + ".webp"}
              />
            ))}
          </div>
        </div>
      </section>
      <div className="tb-shell tb-columns" id="partnership">
        <section className="tb-explain">
          <h2>How do you sell?</h2>
          <div className="tb-roles">
            {["Dealer", "Distributor"].map((r, i) => (
              <button
                key={r}
                aria-pressed={role === r}
                onClick={() => choose(r)}
              >
                <strong>{i?<Truck/>:<Store/>}{r}</strong>
                <span>
                  {i
                    ? "I supply retailers across a territory."
                    : "I sell directly to customers and contractors."}
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className="tb-paper">
          <h2 aria-live="polite">{role} registration</h2>
          <Enquiry topic={role} />
        </section>
        <section className="tb-explain tb-more">
          <h2>Dealer support</h2>
          <details>
            <summary>Is my territory available?</summary>
            <p>
              Include your city, PIN code and service area in your enquiry.
              Regional sales can confirm territory availability and nearby
              depots.
            </p>
          </details>
          <details>
            <summary>What can I stock?</summary>
            <p>
              Browse the product ranges to plan your opening assortment. The
              sales team can confirm pack sizes and availability.
            </p>
            {Object.entries(segments).map(([id, [title]]) => (
              <Link className="tb-link" key={id} to={"/range/" + id}>
                {title}
              </Link>
            ))}
          </details>
          <details>
            <summary>What support does Astral provide?</summary>
            <p>
              Ask the regional team about supply, local sales support and onboarding for your business.
            </p>
            <Link className="tb-link" to="/blogs">
              Product guides for your team
            </Link>
          </details>
          <p>
            Prefer to speak to someone?{" "}
            <a className="tb-link" href="tel:18003099393">
              1800 309 9393
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
const trades = {
  Waterproofing: [
    "roof-waterproofing-curing-and-testing",
    "Waterproofing",
    "waterproofing",
  ],
  "Tile fixing": [
    "large-format-tile-adhesive-planning",
    "Tile adhesives and grouts",
    "tiling",
  ],
  Contracting: [
    "roof-waterproofing-coverage-calculation",
    "Exterior wall and roof coatings",
    "coatings",
  ],
};
function Applicator() {
  const [trade, setTrade] = useState("Waterproofing"),
    [app, setApp] = useState(false);
  const [slug, category, range] = trades[trade];
  const guide = blogs.find((item) => item.slug === slug);
  return (
    <div className="tb-page">
      <section className="tb-workers">
        <img
          src="/images/guides/terrace-leak-inspection-before-monsoon-v2.webp"
          alt="A professional inspecting a terrace before waterproofing"
        />
        <div className="tb-shell">
          <h1>
            Join <span>Tru Heroes</span>
          </h1>
          <p>
            TruBuild’s loyalty programme for waterproofing applicators, tile
            masons and contractors.
          </p>
          <a className="tb-action" href="#enrol" onClick={() => setApp(false)}>
            Register your interest
          </a>
          <a href="#enrol" className="tb-link" onClick={() => setApp(true)}>
            Request the app link
          </a>
        </div>
      </section>
      <div className="tb-shell tb-columns" id="enrol">
        <section className="tb-explain">
          <h2>What’s your trade?</h2>
          <div className="tb-trades">
            {Object.keys(trades).map((t) => (
              <button
                key={t}
                aria-pressed={trade === t}
                onClick={() => setTrade(t)}
              >
                {t==="Waterproofing"?<Droplets/>:t==="Contracting"?<HardHat/>:<Grid2X2/>}{t}
              </button>
            ))}
          </div>
        </section>
        <section className="tb-paper">
          <h2>
            {app ? "Request the Tru Heroes app" : "Applicator registration"}
          </h2>
          <label className="tb-app">
            <input
              type="checkbox"
              checked={app}
              onChange={(e) => setApp(e.target.checked)}
            />{" "}
            Include a request for the app link
          </label>
          <Enquiry
            trade={trade}
            topic="Applicator / Contractor"
            requestApp={app}
          />
        </section>
        <section className="tb-explain tb-more">
          <div className="tb-trade-guide">
            <Link to={"/blogs/" + slug}>
              <img src={guide.thumbnail} alt="" />
              <span>
                <small>On-site guide</small>
                {guide.title}
              </span>
            </Link>
            <Link className="tb-link" to={"/range/" + range}>
              {category}
            </Link>
            <Link className="tb-link" to="/advisor">
              Find a product for your job
            </Link>
          </div>
          <Link className="tb-link" to="/products">Browse all product categories</Link>
          <details>
            <summary>How do I check my eligibility and rewards?</summary>
            <p>
              Share your trade and location with the loyalty team. They can
              confirm eligibility, explain current rewards and help you access
              the app. For help, call{" "}
              <a className="tb-link" href="tel:18003099393">
                1800 309 9393
              </a>
              .
            </p>
          </details>
        </section>
      </div>
    </div>
  );
}
export function Partner({ kind }) {
  if (kind === "dealer") return <Dealer />;
  if (kind === "applicator") return <Applicator />;
  return <ProjectSales />;
}
function ProjectSales() {
  const title = "Project sales",
    desc =
      "For builders, consultants and project managers. Work with Astral’s technical team on material selection, specification reviews and project approvals, from substructure membranes to exterior coating systems.",
    type = "B2B project",
    cta = "Enquire about a project",
    q = "Can I review similar projects?",
    a =
      "Include the project location, building type and application in your enquiry. Ask for relevant reference sites, test reports and commercial support.";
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
          <Button
            to={contact(
              type,
              "Please share the project sales brochure and reference sites.",
            )}
          >
            Request project brochure
          </Button>
        </div>
        <img src="/images/architecture.webp" alt="" />
      </div>
      <h2>Project support from Astral</h2>
      <p>Bring your drawings and site requirements to the technical team. Ask for a system recommendation, supporting test reports and supply options for your location.</p>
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
          Use the <Link to="/advisor">Product Advisor</Link> to match a surface
          and problem, or call <a href="tel:18003099393">1800 309 9393</a>.
        </p>
      </details>
      <nav className="range-tabs">
        <Link to="/blogs">Read the blog</Link>
        <Link to="/advisor">Find a product</Link>
        <Link to="/contact">Contact support</Link>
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
