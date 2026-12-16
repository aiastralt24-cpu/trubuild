import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { featured } from "./data";
import { segments, familyOf } from "./range.mjs";
import { useHomeMotion } from "./useHomeMotion";
import { SurfaceLinks } from "./Discovery";
import HomeVisualizer from "./HomeVisualizer";
import "./home-motion.css";
import "./home-products.css";

const scenes = [
  {
    id: "exterior",
    label: "Exterior Waterproofing",
    image: "/images/hero-exterior-home-v3.webp",
  },
  {
    id: "roof",
    label: "Roof Waterproofing",
    image: "/images/hero-roof-coating.webp",
  },
  {
    id: "tiling",
    label: "Interior Flooring",
    image: "/images/hero-interior-floor.webp",
  },
];
export default function Home() {
  const [scene, setScene] = useState(0);
  const homeRef = useRef(null);
  useHomeMotion(homeRef);
  const [reducedMotion, setReducedMotion] = useState(false);
  const heroRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(motion.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateMotion();
    updateVisibility();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(heroRef.current);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);
  const playing =
    !reducedMotion && !paused && !hovered && !focused && visible && pageVisible;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => setScene((current) => (current + 1) % scenes.length),
      6000,
    );
    return () => window.clearTimeout(timer);
  }, [scene, playing]);
  const active = scenes[scene];
  const touchStart = useRef(null);
  const changeScene = (direction) =>
    setScene(
      (current) => (current + direction + scenes.length) % scenes.length,
    );
  return (
    <div className="new-home" ref={homeRef}>
      <section
        ref={heroRef}
        className="product-hero"
        data-playing={playing}
        aria-roledescription="carousel"
        aria-label="TruBuild products and applications"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setFocused(false);
        }}
        onTouchStart={(event) => {
          touchStart.current = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY,
          };
        }}
        onTouchEnd={(event) => {
          if (!touchStart.current) return;
          const dx = event.changedTouches[0].clientX - touchStart.current.x;
          const dy = event.changedTouches[0].clientY - touchStart.current.y;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5)
            changeScene(dx < 0 ? 1 : -1);
          touchStart.current = null;
        }}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
      >
        <div className="product-hero-background" aria-hidden="true">
          {scenes.map((item, index) => (
            <img
              key={item.id}
              src={item.image}
              alt=""
              className={scene === index ? "is-active" : ""}
              fetchPriority={index === 0 ? "high" : "auto"}
            />
          ))}
        </div>
        <div className="product-hero-stage">
          <div
            className="product-hero-copy"
            key={active.id}
            aria-live={playing ? "off" : "polite"}
            aria-atomic="true"
          >
            <p className="product-hero-eyebrow">ASTRAL ADHESIVES / TRUBUILD</p>
            <h1>
              Advanced
              <br />
              waterproofing
              <br />
              <span>&amp; tiling solutions.</span>
            </h1>
            <p className="product-hero-description">
              TruBuild by Astral. Construction chemicals to protect your home,
              from the foundation to the roof.
            </p>
            <div className="product-hero-actions">
              <Link className="product-hero-cta" to="/advisor">
                Find the right product <ArrowUpRight size={20} />
              </Link>
              <Link
                className="product-hero-solution"
                to={"/solutions/" + active.id}
              >
                Explore {active.label} <ArrowUpRight size={20} />
              </Link>
              {active.id === "tiling" && (
                <Link className="product-hero-visualizer" to="/visualizer">
                  Visualize your space <ArrowUpRight size={17} />
                </Link>
              )}
            </div>
          </div>
        </div>
        <div className="product-hero-navigation">
          <div
            className="product-hero-selectors"
            role="group"
            aria-label="Choose a featured space"
          >
            {scenes.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={scene === index}
                onClick={() => setScene(index)}
              >
                <span>
                  <strong>{item.label}</strong>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </button>
            ))}
          </div>
          <button
            className="hero-playback"
            type="button"
            disabled={reducedMotion}
            onClick={() => setPaused((value) => !value)}
            aria-label={
              reducedMotion
                ? "Autoplay off: reduced motion"
                : paused
                  ? "Play slideshow"
                  : "Pause slideshow"
            }
            aria-pressed={paused || reducedMotion}
          >
            {paused || reducedMotion ? <Play size={17} /> : <Pause size={17} />}
          </button>
        </div>
      </section>
      <section className="build-index" id="solutions">
        <div className="index-top" data-motion>
          <span className="mono-label">TRUBUILD SURFACE SOLUTIONS</span>
          <ArrowDown size={28} />
        </div>
        <div className="index-intro" data-motion>
          <h2>
            Solutions for
            <br />
            <span className="headline-highlight">every space.</span>
          </h2>
          <p>
            From the first layer to the final finish.
            <br />
            Find a solution for the space you’re building.
          </p>
        </div>
        <SurfaceLinks />
        <div className="index-foot" data-motion>
          <span>Not sure where to begin?</span>
          <Link to="/advisor">
            Let’s find your product <ArrowUpRight size={20} />
          </Link>
        </div>
      </section>
      <HomeVisualizer />
      <section className="product-edit">
        <div className="edit-heading" data-motion>
          <div>
            <span className="mono-label">THE MATERIAL DIFFERENCE</span>
            <h2>
              Find the
              <br />
              <span className="headline-highlight">right product.</span>
            </h2>
          </div>
          <Link className="text-link" to="/products">
            All products <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="product-lineup">
          {featured.map((p, index) => (
            <Link
              data-motion
              data-motion-order={index}
              className={`specimen${p.id === "trubuild-aqualock-flexi" ? " specimen-kit" : ""}`}
              to={"/range/" + familyOf(p.id).segment}
              key={p.id}
            >
              <div className="specimen-top">
                <span>TRUBUILD / 0{index + 1}</span>
              </div>
              <div className="specimen-image">
                <img
                  src={p.image}
                  alt={p.name + " official packaging"}
                  loading="lazy"
                />
              </div>
              <div className="specimen-bottom">
                <h3>{segments[familyOf(p.id).segment][0]}</h3>
                <p>Featuring {p.name}</p>
                <span className="specimen-cta">
                  Explore range
                  <span className="specimen-arrow" aria-hidden="true">
                    <ArrowUpRight size={20} />
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="advisor-studio">
        <div className="studio-visual">
          <img
            src="/images/architecture.webp"
            alt="Illustrative architectural courtyard"
            loading="lazy"
          />
          <span data-motion>EVERY LAYER COUNTS.</span>
        </div>
        <div className="studio-copy">
          <span className="mono-label" data-motion>
            YOUR NEXT MOVE
          </span>
          <h2 data-motion>
            Tell us about
            <br />
            <em>your project.</em>
          </h2>
          <p data-motion data-motion-order="1">
            Tell us about your surface, your space and your plans. The TruBuild
            Product Advisor helps you narrow down the options.
          </p>
          <Link
            to="/advisor"
            className="studio-cta"
            data-motion
            data-motion-order="2"
          >
            Find my solution <ArrowUpRight size={28} />
          </Link>
          <span className="studio-note" data-motion data-motion-order="3">
            Guided selection. Clear reasons. Technical support when you need it.
          </span>
        </div>
      </section>
      <section className="wrap guides-promo" data-motion>
        <div>
          <p className="eyebrow">GUIDES & ADVICE</p>
          <h2>A better start to every application.</h2>
          <p>
            Explore 50 practical guides to waterproofing, tile installation and
            repair.
          </p>
        </div>
        <Link to="/blogs">
          Explore the guides <ArrowUpRight size={20} />
        </Link>
      </section>
      <section
        className="discovery-panels"
        aria-label="Resources and our story"
      >
        <Link
          to="/resources"
          className="discovery-panel discovery-resources"
          data-motion
        >
          <div className="discovery-copy">
            <span className="mono-label">THE RESOURCE LIBRARY</span>
            <h2>
              Build with
              <br />
              <span className="headline-highlight">confidence.</span>
            </h2>
            <p>
              Specifications, application guides and product data. Ready when
              you need them.
            </p>
            <span className="discovery-action">
              Explore resources <ArrowUpRight size={20} />
            </span>
          </div>
          <div className="document-art" aria-hidden="true">
            <div className="document-sheet sheet-back" />
            <div className="document-sheet sheet-front">
              <span className="document-brand">TRUBUILD</span>
              <span className="document-title">
                The technical
                <br />
                collection.
              </span>
              <div className="document-lines">
                <i />
                <i />
                <i />
              </div>
              <span className="document-format">
                DATA SHEETS & GUIDES <ArrowUpRight size={18} />
              </span>
            </div>
          </div>
        </Link>
        <Link
          to="/about"
          className="discovery-panel discovery-brand"
          data-motion
          data-motion-order="1"
        >
          <div className="discovery-copy">
            <span className="mono-label">PART OF ASTRAL</span>
            <h2>
              Get to know
              <br />
              <span className="headline-yellow">TruBuild.</span>
            </h2>
            <p>
              Meet TruBuild. Protection, preparation and finishing solutions for
              the spaces we share.
            </p>
            <span className="discovery-action">
              Our story <ArrowUpRight size={20} />
            </span>
          </div>
        </Link>
      </section>
    </div>
  );
}
