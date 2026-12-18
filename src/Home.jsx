import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Pause,
  Play,
  Calculator,
  Columns2,
  BookOpen,
  FileText,
} from "lucide-react";
import { featured } from "./data";
import { segments, familyOf } from "./range.mjs";
import { useHomeMotion } from "./useHomeMotion";
import { BuildingTour } from "./BuildingTour";
import HomeVisualizer from "./HomeVisualizer";
import "./home-motion.css";
import "./home.css";

const scenes = [
  {
    id: "exterior",
    label: "Exterior Waterproofing",
    headline: ["Advanced", "waterproofing", "for walls."],
    description:
      "Shield exterior walls from wind-driven rain and seepage with TruBuild coatings by Astral.",
    image: "/images/hero-exterior-home-v3.webp",
  },
  {
    id: "roof",
    label: "Roof Waterproofing",
    headline: ["Advanced", "protection", "for roofs."],
    description:
      "Keep rainwater from seeping through cracks and joints on exposed terraces with TruBuild waterproofing systems.",
    image: "/images/hero-roof-coating.webp",
  },
  {
    id: "tiling",
    label: "Interior Flooring",
    headline: ["Advanced", "tile bonding", "for floors."],
    description:
      "Set each tile securely with TruBuild adhesives and finish the joints with a matching or contrasting grout.",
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
            <p className="product-hero-description">{active.description}</p>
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
      <div className="home-content">
        <BuildingTour id="solutions" />
        <HomeVisualizer />
        <section>
          <header data-motion>
            <h2>Browse by category</h2>
            <Link to="/products">
              All products <ArrowRight size={18} />
            </Link>
          </header>
          <div className="home-grid">
            {featured.map((product, index) => {
              const { segment } = familyOf(product.id);
              return (
                <article key={segment} data-motion data-motion-order={index}>
                  <Link className="home-pack" to={"/range/" + segment}>
                    <h3>{segments[segment][0]}</h3>
                    <ArrowRight />
                    <img src={product.image} loading="lazy" alt="" />
                  </Link>
                  <div className="surface-options">
                    {Object.entries(segments[segment][2]).map(
                      ([label, path]) => (
                        <Link key={label} to={"/surface/" + path}>
                          {label}
                        </Link>
                      ),
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          <nav className="home-tools" aria-label="Project tools">
            {[
              [Calculator, "Calculate quantity", "/calculator"],
              [Columns2, "Compare products", "/compare"],
              [BookOpen, "Application guides", "/blogs"],
              [FileText, "Technical sheets", "/resources?kind=tds"],
            ].map(([Icon, label, to]) => (
              <Link key={to} to={to}>
                <Icon />
                {label}
              </Link>
            ))}
          </nav>
          <div className="home-more">
            <Link to="/resources" data-motion>
              <h2>Resource library</h2>
              <span>
                Browse all resources <ArrowRight size={18} />
              </span>
              <div className="home-sheets">
                <img src="/images/aqualock-sheet.webp" loading="lazy" alt="" />
              </div>
            </Link>
            <Link to="/about" data-motion data-motion-order="1">
              <img src="/images/architecture.webp" alt="" loading="lazy" />
              <h2>About TruBuild</h2>
              <span>
                Our story <ArrowRight size={18} />
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
