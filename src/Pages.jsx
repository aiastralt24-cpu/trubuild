import offices from "./offices.json";
import {families} from "./range.mjs";
import {SurfaceLinks} from "./Discovery";
export {Contact} from "./Enquiry";
export {Resources} from "./Library";

import { TdsLink } from "./TdsDownload";
import React from "react";
import { Link, useParams } from "react-router-dom";
import {FileText} from "lucide-react";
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
export function Solutions() {
  return (
    <div className="solutions-page">
      <section className="solutions-intro">
        <div className="solutions-intro-copy">
          <Breadcrumb items={[{ label: "Solutions" }]} />

          <h1>Solutions for<br /><em>every space.</em></h1>

          <a className="solutions-jump" href="#applications">Explore applications</a>
        </div>
        <div className="solutions-intro-image">
          <img src="/images/hero-exterior-home-v3.webp" alt="Illustrative contemporary home with coated plastered exterior walls" fetchPriority="high" />

        </div>
      </section>
      <section className="solutions-collection wrap" id="applications" aria-labelledby="applications-heading">
        <div className="solutions-collection-heading">
          <h2 id="applications-heading">Choose a surface</h2>
        </div>
        <SurfaceLinks/><h2 className="guide-title">Application guides</h2><div className="application-gallery">
          {solutions.map((s) => (
            <Link key={s.id} to={"/solutions/" + s.id} className={"application-gallery-card gallery-" + s.id}>
              <div className="application-gallery-photo">
                <img src={s.image} alt={s.imageAlt} loading="lazy" />
              </div>
              <div className="application-gallery-copy"><h3>{s.name}</h3></div>
            </Link>
          ))}
        </div>
        <p className="image-note">Architectural imagery is illustrative.</p>
      </section>
      <section className="solutions-guidance wrap">
        <div><span className="eyebrow">LET’S FIND THE RIGHT FIT</span><h2>Not sure where<br />to <em>start?</em></h2></div>
        <div><p>Tell us about your surface and application. Our Product Advisor will help you explore the options for your project.</p><Button to="/advisor">Find my product</Button><Link className="solutions-support" to="/contact">Or speak to our team</Link></div>
      </section>
    </div>
  );
}
export function SolutionDetail({ compare, toggle }) {
  const { id } = useParams();
  const s = solutions.find((x) => x.id === id);
  const content = solutionContent[id];
  if (!s || !content) return <NotFound />;
  const items = products.filter((p) => p.applications.includes(s.sourceName));
  const featured = [...new Set(content.choices.map(choice => choice[2]))]
    .map(productId => items.find(p => p.id === productId)).filter(Boolean);
  return (
    <article className="solution-guide">
      <section className="solution-detail-hero">
        <div className="wrap">
          <Breadcrumb items={[{ label: "Solutions", to: "/solutions" }, { label: s.name }]} />

          <h1>{content.heading}{" "}<br /><span>{content.accent}</span></h1>
          <p>{s.description}</p>
          <Button to={enquiryUrl("", s.name)}>Discuss your project</Button>
          {id === 'tiling' && <Button to="/visualizer">Try the tile & grout studio</Button>}
        </div>
        <img src={s.image} alt={s.imageAlt} fetchPriority="high" />
      </section>
      <SolutionGuideNav key={id} />
      <section className="solution-answer wrap" aria-labelledby="answer-heading">
        <div><span className="eyebrow">START WITH THE RIGHT QUESTION</span><h2 id="answer-heading">{content.question}</h2></div>
        <div><p className="solution-direct-answer">{content.answer}</p><details className="more-guide"><summary>Selection guidance</summary><p>{content.intro}</p></details></div>
      </section>
      <section className="solution-guide-section wrap" id="selection">
        <span className="eyebrow">SYSTEM SELECTION</span><h2>{content.selectionTitle}</h2>
        <div className="solution-choice-grid">{content.choices.map(([title, text, productId]) => {
          const product = products.find(p => p.id === productId);
          return <article key={title}><img src={product.image} alt="" loading="lazy"/><h3>{title}</h3><details className="more-guide"><summary>When to use it</summary><p>{text}</p></details><Link to={"/products/" + product.id}>Explore {product.name}</Link></article>;
        })}</div>
      </section>
      <section className="solution-preparation" id="preparation"><div className="wrap solution-preparation-inner">
        <div><span className="eyebrow">BEFORE YOU BEGIN</span><h2>A sound surface.<br /><em>A complete system.</em></h2><p>Use this planning guide alongside the selected product’s technical data sheet for mixing, application and curing instructions.</p></div>
        <div>{content.steps.map(([title, text]) => <details className="more-guide" key={title}><summary>{title}</summary><p>{text}</p></details>)}</div>
      </div></section>
      <section className="solution-guide-section wrap" id="products">
        <div className="section-heading"><div><span className="eyebrow">EXPLORE YOUR OPTIONS</span><h2>Explore {s.name.toLowerCase()} products.</h2></div><Link className="text-link" to={"/products?application=" + encodeURIComponent(s.sourceName)}>View all {items.length} products</Link></div>
        <ProductGrid items={featured} compare={compare} toggle={toggle} />
      </section>
      <section className="solution-faq wrap" id="questions" aria-labelledby="faq-heading">
        <div><span className="eyebrow">PRACTICAL ANSWERS</span><h2 id="faq-heading">Your questions,<br /><em>answered.</em></h2><p>{s.name} selection and application guidance.</p></div>
        <div>{content.faqs.map(([question, answer], index) => <details key={question} ><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div>
      </section>
      <section className="solution-documents wrap" id="documents">
        <div><span className="eyebrow">PRODUCT DOCUMENTATION</span><h2>Check the technical detail.</h2><p>Product-specific quantities and limits above are drawn from the linked technical data sheets. Read the full document for the chosen application.</p></div>
        <div>{content.documents.map(productId => {const p = products.find(p => p.id === productId); const doc = documentFor(p); return <TdsLink key={p.id} product={p} sheet={doc}><span>{p.name}<small>Request technical data sheet</small></span><FileText size={20} /></TdsLink>;})}</div>
      </section>
      <section className="solution-related wrap"><h2>Explore related applications.</h2><div>{content.related.map(key => {const related = solutions.find(item => item.id === key);return <Link key={key} to={"/solutions/" + key}>{related.name}</Link>;})}</div></section>
      <AdvisorBanner />
    </article>
  );
}
export function About() {
  return (
    <>
      <div className="story-hero">
      <img src="/images/about.avif" alt="Scaffolding at a construction site"/>
      <div className="wrap"><h1>About TruBuild</h1><p>Astral Adhesives’ range of waterproofing, coating and tiling solutions.</p></div></div>
      <div className="story-stats wrap">{[["25+","Years of Astral experience","/about#story"],[families.length,"Product families","/products"],[offices.length,"Office locations","/contact"]].map(([v,label,url])=><Link key={label} to={url}><strong>{v}</strong>{label}</Link>)}</div>
      <section id="story" className="story-line wrap"><h2>Our story</h2><div>{[
      ["Astral’s beginnings","Astral brings more than 25 years of experience in building materials to TruBuild."],
      ["Introducing TruBuild","Astral introduced TruBuild to tackle water seepage and failing tile installations. The range extends to concrete repair and professional sealants."],
      ["From research to site","Astral’s R&D and manufacturing teams develop and test the products. Dealers supply local projects, and the project team helps builders review specifications and reference sites."]].map(([heading,text])=><article key={heading}><h3>{heading}</h3><p>{text}</p></article>)}</div></section>
      <section className="company-pillars wrap">
        {[
          [
            "Protect",
            "Waterproofing systems for roofs, walls, wet areas and substructures.",
          ],
          [
            "Connect",
            "Tile adhesives and grouts that support the complete installation journey.",
          ],
          [
            "Restore",
            "Concrete and mortar modifiers, repair products and joint sealants.",
          ],
        ].map(([h, p]) => (
          <article key={h}>
            <h2>{h}.</h2>
            <p>{p}</p>
            <Link to="/solutions" className="text-link">
              Explore solutions
            </Link>
          </article>
        ))}
      </section>
      <AdvisorBanner />
    </>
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
