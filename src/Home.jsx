import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play, Calculator,Columns2,BookOpen,FileText } from "lucide-react";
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
    headline: ["Advanced", "waterproofing", "for walls."],
    description:
      "Protect exterior walls from rain and seepage with TruBuild by Astral, specialists in waterproofing and tiling.",
    image: "/images/hero-exterior-home-v3.webp",
  },
  {
    id: "roof",
    label: "Roof Waterproofing",
    headline: ["Protect", "your roof", "from leaks."],
    description:
      "Explore TruBuild waterproofing solutions for exposed terraces, roof cracks and joints where rainwater can seep in.",
    image: "/images/hero-roof-coating.webp",
  },
  {
    id: "tiling",
    label: "Interior Flooring",
    headline: ["A firm bond", "beneath", "every tile."],
    description:
      "Choose TruBuild tile adhesives for your floor and find a grout colour that complements your tiles.",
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
            <h1>
              {active.headline[0]}
              <br />
              {active.headline[1]}
              <br />
              <span>{active.headline[2]}</span>
            </h1>
            <p className="product-hero-description">
              {active.description}
            </p>
            <div className="product-hero-actions">
              <Link className="product-hero-cta" to="/advisor">
                Find the right product
              </Link>
              <Link
                className="product-hero-solution"
                to={"/solutions/" + active.id}
              >
                Explore {active.label}
              </Link>
              {active.id === "tiling" && (
                <Link className="product-hero-visualizer" to="/visualizer">
                  Visualize your space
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
        <div className="index-intro" data-motion><h2>Choose your surface</h2></div>
        <SurfaceLinks />
      </section>
      <HomeVisualizer />
      <section className="product-edit">
        <div className="edit-heading" data-motion>
          <div>
            <h2>Browse by category</h2>
          </div>
          <Link className="text-link" to="/products">
            All products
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
              <div className="specimen-image">
                <img
                  src={p.image}
                  alt={p.name + " official packaging"}
                  loading="lazy"
                />
              </div>
              <div className="specimen-bottom">
                <h3>{segments[familyOf(p.id).segment][0]}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <nav className="tool-ribbon" aria-label="Project tools">
{[[Calculator,"Calculate quantity","/calculator"],[Columns2,"Compare products","/compare"],[BookOpen,"Application guides","/blogs"],[FileText,"Technical sheets","/resources?kind=tds"]].map(([Icon,label,to])=><Link key={to} to={to}><Icon/>{label}</Link>)}
</nav>
      <section
        className="discovery-panels"
        aria-label="Resources and our story"
      >
        <Link
          to="/resources"
          className="discovery-panel discovery-resources"
          data-motion
        >
          <div className="discovery-copy"><h2>Resource library</h2><span className="discovery-action">Browse all resources</span></div>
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
                DATA SHEETS & GUIDES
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
            <h2>About TruBuild</h2>
            <span className="discovery-action">
              Our story
            </span>
          </div>
        </Link>
      </section>
    </div>
  );
}
