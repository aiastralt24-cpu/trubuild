import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BuildingTour } from "./BuildingTour";
import { families } from "./range.mjs";
import offices from "./offices.json";
import { useHomeMotion } from "./useHomeMotion";
import "./about.css";

export function About() {
  const root = useRef(null);
  useHomeMotion(root);
  return (
    <article className="about-trubuild" ref={root}>
      <div className="story-hero">
        <img
          src="/images/hero-exterior-home-v3.webp"
          alt=""
          fetchPriority="high"
        />
        <div className="wrap">
          <h1>
            About
            <br /> TruBuild
          </h1>
          <p>
            We’re Astral Adhesives’ construction chemicals brand. We help
            builders waterproof homes, repair concrete, seal joints and lay
            tiles.
          </p>
        </div>
      </div>
      <nav className="story-stats wrap" aria-label="TruBuild at a glance">
        <a href="#story">
          <strong>25+</strong>Years of Astral experience
        </a>
        <Link to="/products">
          <strong>{families.length}</strong>Product families
        </Link>
        <Link to="/contact">
          <strong>{offices.length}</strong>Office locations
        </Link>
      </nav>
      <BuildingTour className="wrap" />
      <section id="story" className="about-history wrap">
        <h2 data-motion>Our story</h2>
        <div>
          <img
            data-motion
            src="/images/about.avif"
            loading="lazy"
            alt="Construction scaffolding at sunset"
          />
          <ol>
            {[
              [
                "1998",
                "Astral opens its first factory in Santej, Gujarat, making CPVC pipes to carry water for industry.",
              ],
              [
                "2014",
                "Astral acquires Resinova Chemie, bringing adhesives and speciality chemicals into its building materials business.",
              ],
              [
                "2020–21",
                "Astral expands the TruBuild range. Today our products protect buildings from water, restore concrete and bond finishes.",
              ],
            ].map(([year, copy], i) => (
              <li key={year} data-motion data-motion-order={i}>
                <strong>{year}</strong>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <div className="about-banners wrap">
        <section data-motion>
          <img src="/images/guides/mixing.webp" alt="" loading="lazy" />
          <h2>Manufacturing quality</h2>
          <p>
            Astral Adhesives separates production by grade and controls each
            process to keep batches consistent at its plants in Santej, Dahej
            and Rania.
          </p>
          <Link to="/resources?kind=tds">
            Technical data sheets <ArrowRight size={17} />
          </Link>
        </section>
        <section data-motion data-motion-order="1">
          <img src="/images/guides/planning.webp" alt="" loading="lazy" />
          <h2>Talk to our team</h2>
          <p>
            Planning a new build or tracking down a leak? Our teams across India
            can help you choose materials for your site.
          </p>
          <Link to="/contact">
            Get in touch <ArrowRight size={17} />
          </Link>
        </section>
      </div>
      <nav className="about-links wrap" aria-label="Explore TruBuild">
        {[
          ["/advisor", "Find a product"],
          ["/applicator", "For applicators"],
          ["/dealer", "Become a dealer"],
          ["/b2b", "Project enquiries"],
        ].map(([to, label]) => (
          <Link to={to} key={to}>
            {label}
            <ArrowUpRight size={17} />
          </Link>
        ))}
      </nav>
    </article>
  );
}
