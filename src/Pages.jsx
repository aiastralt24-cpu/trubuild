export { About } from "./About";
export { Solutions } from "./Solutions";
import { SolutionHero } from "./Discovery";
export { Contact } from "./Enquiry";
export { Resources } from "./Library";

import { TdsLink } from "./TdsDownload";
import React from "react";
import { Link, useParams } from "react-router-dom";
import { FileText, SlidersHorizontal } from "lucide-react";
import { solutions, products, enquiryUrl, documentFor } from "./data";
import {
  PageIntro,
  Button,
  AdvisorBanner,
  ProductGrid,
  Breadcrumb,
} from "./components";
import { solutionContent } from "./solutionContent.mjs";
import { NotFound } from "./Catalogue";
import { SolutionGuideNav } from "./SolutionGuideNav";
function SolutionProducts({
  items,
  compare,
  toggle,
  application,
}) {
  const [category, setCategory] = React.useState("");
  const [all, showAll] = React.useState(false);
  const productType = (p) => p.category;
  const choices = [...new Set(items.map(productType))];
  const filtered = category
    ? items.filter((p) => productType(p) === category)
    : items;
  const limit = 8;
  return (
    <section id="products" className="solution-products range-page range-inner">
      <div className="solution-product-tools">
        <h2 aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "product" : "products"}
        </h2>
        {choices.length > 1 && (
          <label>
            Filter by type
            <span className="solution-select">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  showAll(false);
                }}
              >
                <option value="">All product types</option>
                {choices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <SlidersHorizontal size={17} aria-hidden="true" />
            </span>
          </label>
        )}
      </div>
      <ProductGrid
        items={all ? filtered : filtered.slice(0, limit)}
        compare={compare}
        toggle={toggle}
      />
      {filtered.length > limit && (
        <button
          className="solution-more"
          onClick={() => {
            if (all) document.getElementById("products").scrollIntoView();
            showAll(!all);
          }}
        >
          {all
            ? "Show fewer products"
            : "Show all " + filtered.length + " products"}
        </button>
      )}
      {application && (
        <Link
          className="solution-catalogue-link"
          to={"/products?application=" + encodeURIComponent(application)}
        >
          Open in product catalogue
        </Link>
      )}
    </section>
  );
}
export function SolutionDetail({ compare, toggle }) {
  const { id } = useParams();
  const s = solutions.find((x) => x.id === id);
  const content = solutionContent[id];
  if (!s || !content) return <NotFound />;
  const items = products.filter((p) => p.applications.includes(s.sourceName));
  const surface = {
    roof: "terrace",
    tiling: "tiling",
    wet: "bathroom",
    exterior: "exterior",
    basement: "basement",
  }[id];
  return (
    <article className="solution-guide">
      <SolutionHero
        name={s.name}
        heading={content.heading}
        accent={content.accent}
        image={s.image}
      />
      <div className="solution-lead range-inner">
        <p>{s.description}</p>
        <div>
          {surface && (
            <Link to={"/surface/" + surface}>
              {id === "wet" ? "Bathroom filters" : "Filter by problem"}
            </Link>
          )}
          {id === "tiling" && <Link to="/visualizer">Tile & grout studio</Link>}
          <Link to={enquiryUrl("", s.name)}>Discuss your project</Link>
        </div>
      </div>
      <SolutionGuideNav key={id} />
      <SolutionProducts
        key={"products-" + id}
        items={items}
        compare={compare}
        toggle={toggle}
        application={s.sourceName}
      />
      <section
        className="solution-answer wrap"
        aria-labelledby="answer-heading"
      >
        <div>
          <span className="eyebrow">START WITH THE RIGHT QUESTION</span>
          <h2 id="answer-heading">{content.question}</h2>
        </div>
        <div>
          <p className="solution-direct-answer">{content.answer}</p>
          <details className="more-guide">
            <summary>Selection guidance</summary>
            <p>{content.intro}</p>
          </details>
        </div>
      </section>
      <section className="solution-guide-section wrap" id="selection">
        <span className="eyebrow">SYSTEM SELECTION</span>
        <h2>{content.selectionTitle}</h2>
        <div className="solution-choice-grid">
          {content.choices.map(([title, text, productId]) => {
            const product = products.find((p) => p.id === productId);
            return (
              <article key={title}>
                <img src={product.image} alt="" loading="lazy" />
                <h3>{title}</h3>
                <details className="more-guide">
                  <summary>When to use it</summary>
                  <p>{text}</p>
                </details>
                <Link to={"/products/" + product.id}>
                  Explore {product.name}
                </Link>
              </article>
            );
          })}
        </div>
      </section>
      <section className="solution-preparation" id="preparation">
        <div className="wrap solution-preparation-inner">
          <div>
            <span className="eyebrow">BEFORE YOU BEGIN</span>
            <h2>
              A sound surface.
              <br />
              <em>A complete system.</em>
            </h2>
            <p>
              Use this planning guide alongside the selected product’s technical
              data sheet for mixing, application and curing instructions.
            </p>
          </div>
          <div>
            {content.steps.map(([title, text]) => (
              <details className="more-guide" key={title}>
                <summary>{title}</summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section
        className="solution-faq wrap"
        id="questions"
        aria-labelledby="faq-heading"
      >
        <div>
          <span className="eyebrow">PRACTICAL ANSWERS</span>
          <h2 id="faq-heading">
            Your questions,
            <br />
            <em>answered.</em>
          </h2>
          <p>{s.name} selection and application guidance.</p>
        </div>
        <div>
          {content.faqs.map(([question, answer], index) => (
            <details key={question}>
              <summary>
                {question}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="solution-documents wrap" id="documents">
        <div>
          <span className="eyebrow">PRODUCT DOCUMENTATION</span>
          <h2>Check the technical detail.</h2>
          <p>
            Product-specific quantities and limits above are drawn from the
            linked technical data sheets. Read the full document for the chosen
            application.
          </p>
        </div>
        <div>
          {content.documents.map((productId) => {
            const p = products.find((p) => p.id === productId);
            const doc = documentFor(p);
            return (
              <TdsLink key={p.id} product={p} sheet={doc}>
                <span>
                  {p.name}
                  <small>Request technical data sheet</small>
                </span>
                <FileText size={20} />
              </TdsLink>
            );
          })}
        </div>
      </section>
      <section className="solution-related wrap">
        <h2>Explore related applications.</h2>
        <div>
          {content.related.map((key) => {
            const related = solutions.find((item) => item.id === key);
            return (
              <Link key={key} to={"/solutions/" + key}>
                {related.name}
              </Link>
            );
          })}
        </div>
      </section>
      <AdvisorBanner />
    </article>
  );
}
export function Sources() {
  return (
    <>
      <PageIntro
        title="Explore the"
        accent="sources behind our content."
        eyebrow="CONTENT & IMAGE CREDITS"
        description="Product information is drawn from official TruBuild sources. Architectural imagery supports the design and is not evidence of completed projects."
      />
      <section className="wrap section prose">
        <h2>Product and company information</h2>
        <p>
          Catalogue content was reviewed on 5 October 2026. Product detail pages
          link to their individual official sources. Technical documents are
          published by TruBuild and retained with original document titles,
          including legacy product names.
        </p>
        <ul>
          <li>
            <a href="https://www.trubuild.in/">TruBuild official website</a>
          </li>
          <li>
            <a href="https://www.trubuild.in/about-us/">Company overview</a>
          </li>
          <li>
            <a href="https://www.astralltd.com/our-story/">Astral’s history</a>
          </li>
          <li>
            <a href="https://www.astralltd.com/wp-content/uploads/2023/01/1627889388_astral_annural_report_2020-21.pdf#page=60">
              Astral annual report 2020–21 (PDF)
            </a>
          </li>
          <li>
            <a href="https://www.astralltd.com/astral-adhesives/">Astral Adhesives manufacturing</a>
          </li>
          <li>
            <a href="https://www.astralltd.com/construction-chemicals/">Astral construction chemicals</a>
          </li>
          <li>
            <a href="https://www.trubuild.in/downloads/">
              Official technical document library
            </a>
          </li>
          <li>
            <a href="https://www.trubuild.in/contact-us/">
              Contact information
            </a>
          </li>
        </ul>
        <h2>Photography and branding</h2>
        <p>
          Product pack shots and the company image come from the official
          TruBuild website. The wordmark follows the supplied brand artwork.
          Architectural, interior and blog application images are AI-generated illustrations and do not
          depict actual company facilities, documented projects or product
          performance.
        </p>
        <h2>Information that needs confirmation</h2>
        <p>
          Pack sizes, product naming, document revisions and availability should
          be confirmed with the technical team. CPS 111 was formerly named IW+ 111.
          Its approved technical data sheet retains the IW+ 111 name.
        </p>
        <h2>How the Product Advisor works</h2>
        <p>
          The Advisor compares selected tasks, surfaces and conditions against
          TruBuild’s surface selection tables. Where there is insufficient
          information, it offers a technical enquiry instead of a product match.
          A shortlist is a starting point for technical review.
        </p>
        <Button to="/contact">Contact the team</Button>
      </section>

    </>
  );
}
