import { QuickView } from "./QuickView";
import { searchIndex } from "./searchData";
import { search } from "./searchEngine.mjs";
import "./navigation.css";
import "./footer.css";
import React, { useEffect, useRef, useState, useMemo } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Minus,
  Menu,
  X,
  Check,
  Columns2,
  Facebook,
  Instagram,
  Youtube,
  FileText,
} from "lucide-react";
import { places, placeUrl } from "./journey.mjs";
import { solutions } from "./data";
export { Check, FileText };
export function Button({ to, children, variant = "", ...props }) {
  return to ? (
    <Link className={"button " + variant} to={to} {...props}>
      {children}
    </Link>
  ) : (
    <button className={"button " + variant} {...props}>
      {children}
    </button>
  );
}
const menuSections = [
  {
    id: "products",
    label: "Products",
    groups: [
      [
        "Product ranges",
        [
          ["Waterproofing", "/range/waterproofing"],
          ["Exterior Wall & Roof Coatings", "/range/coatings"],
          ["Tiling & Grouting", "/range/tiling"],
          ["View all products", "/products"],
        ],
      ],
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    groups: [
      [
        "By place",
        [
          ["Explore the interactive house", "/solutions"],
          ...Object.entries(places).map(([key, place]) => [place.name, placeUrl(key)]),
        ],
      ],
      [
        "Application guides",
        [
          ...solutions.map((item) => [item.name, "/solutions/" + item.id]),
        ],
      ],
    ],
  },
  {
    id: "resources",
    label: "Resources",
    groups: [
      [
        "Tools",
        [
          ["Waterproofing Calculator", "/calculator/waterproofing"],
          ["Tile Adhesive Calculator", "/calculator/tile-adhesive"],
          ["Grout Calculator", "/calculator/grout"],
          ["Tile & Grout Visualiser", "/visualizer"],
          ["Walltect Colour Visualiser", "/walltect"],
          ["Compare Products", "/compare"],
          ["Project Calculator", "/calculator/project"],
          ["All Calculators", "/calculator"],
        ],
      ],
      [
        "Knowledge Centre",
        [
          ["Technical Data Sheets", "/resources?kind=tds"],
          ["Product Brochures", "/resources?kind=brochure"],
          ["Product Videos", "/resources?kind=video"],
          ["Blogs & Guides", "/blogs"],
          ["FAQs", "/resources?kind=faq"],
          ["All Resources", "/resources"],
        ],
      ],
    ],
  },
  {
    id: "partners",
    label: "Partner With Us",
    groups: [
      [
        "Work with TruBuild",
        [
          ["Become a Dealer", "/dealer"],
          ["Become an Applicator", "/applicator"],
          ["B2B & Project Sales", "/b2b"],
        ],
      ],
    ],
  },
];
function MenuSectionLinks({ section, close }) {
  return (
    <div className="nav-groups">
      {section.groups.map(([title, links]) => (
        <div key={title}>
          <p>{title}</p>
          {links.map(([label, to]) => (
            <Link key={to} to={to} onClick={close}>
              {label}
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}

function PrimaryNavigation() {
  const [active, setActive] = useState(null);
  const nav = useRef(null);
  const location = useLocation();
  const leaveTimer = useRef(null);
  const hovered = useRef(null);
  const cancelLeave = () => clearTimeout(leaveTimer.current);
  const close = () => {
    cancelLeave();
    hovered.current = null;
    setActive(null);
  };
  useEffect(() => cancelLeave, []);
  function enter(event, id) {
    if (event.pointerType !== "mouse") return;
    cancelLeave();
    if (id !== active) {
      hovered.current = id;
      setActive(id);
    }
  }
  function leave(event) {
    if (event.pointerType !== "mouse") return;
    cancelLeave();
    leaveTimer.current = setTimeout(close, 180);
  }
  useEffect(close, [location]);
  useEffect(() => {
    if (!active) return;
    const outside = (e) => {
      if (!nav.current?.contains(e.target)) close();
    };
    const escape = (e) => {
      if (e.key === "Escape") {
        nav.current?.querySelector('[aria-expanded="true"]')?.focus();
        close();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
    };
  }, [active]);
  return (
    <nav ref={nav} aria-label="Primary" className="primary-nav">
      <div className="nav-item" onPointerEnter={close} onFocus={close}>
        <NavLink to="/about">About Us</NavLink>
      </div>
      {menuSections.map((section) => {
        const expanded = active === section.id;
        return (
          <div
            className="nav-item"
            key={section.id}
            onPointerEnter={(event) => enter(event, section.id)}
            onPointerLeave={leave}
            onKeyDown={cancelLeave}
          >
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={"primary-" + section.id}
              onClick={(event) => {
                cancelLeave();
                const openedByHover =
                  hovered.current === section.id && event.detail > 0;
                hovered.current = null;
                setActive(expanded && !openedByHover ? null : section.id);
              }}
            >
              {section.label}
            </button>
            <div
              className="nav-dropdown"
              id={"primary-" + section.id}
              hidden={!expanded}
            >
              <MenuSectionLinks section={section} close={close} />
            </div>
          </div>
        );
      })}
    </nav>
  );
}
export function Header() {
  const [compact, setCompact] = useState(false);

  const headerRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const dialog = useRef();
  const location = useLocation(),
    navigate = useNavigate();
  const overlay =
    location.pathname === "/" ||
    /^\/range\/(waterproofing|coatings|tiling)\/?$/.test(location.pathname) ||
    /^\/(solutions|surface)(?:\/[^/]+)?\/?$/.test(location.pathname);
  const [q, setQ] = useState("");
  const menuMatches = useMemo(
    () =>
      menuOpen && q.trim().length >= 2
        ? search(searchIndex, q, { limit: 4 }).results
        : [],
    [menuOpen, q],
  );
  const [activeSection, setActiveSection] = useState(null);
  useEffect(() => {
    let frame;
    const update = () => {
      setCompact(window.scrollY > 45);
      const distance =
        document.documentElement.scrollHeight - window.innerHeight;
      headerRef.current?.style.setProperty(
        "--header-progress",
        `${distance > 0 ? Math.min(100, (window.scrollY / distance) * 100) : 0}%`,
      );
    };
    const scroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, [location.pathname]);
  useEffect(() => {
    dialog.current?.close();
    document.body.style.overflow = "";
  }, [location.pathname, location.search]);
  function open(searchOnly = false) {
    setActiveSection(
      !searchOnly && window.matchMedia("(min-width: 1024px)").matches
        ? "products"
        : null,
    );
    setQ("");
    setMenuOpen(true);
    dialog.current.showModal();
    dialog.current.scrollTop = 0;
    if (searchOnly) dialog.current.querySelector("#menu-search").focus();
    document.body.style.overflow = "hidden";
  }
  function close() {
    setMenuOpen(false);
    dialog.current.close();
    document.body.style.overflow = "";
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {!overlay && <div className="header-spacer" aria-hidden="true" />}
      <header
        ref={headerRef}
        className={`header${compact ? " compact" : ""}${overlay ? " header-home" : ""}`}
      >
        <Link to="/" className="logo" aria-label="TruBuild home">
          <img src="/images/wordmark-clean.webp" alt="TruBuild" />
        </Link>
        <PrimaryNavigation />
        <div className="header-actions">
          <Link to="/advisor" className="header-cta">
            Find My Product
          </Link>
          <button
            className="nav-search"
            aria-label="Search site"
            aria-haspopup="dialog"
            onClick={() => open(true)}
          >
            <Search size={20} />
          </button>
          <button
            className="menu-trigger header-menu"
            onClick={() => open()}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
          >
            <Menu size={19} />
          </button>
        </div>
      </header>
      <dialog
        ref={dialog}
        className="full-menu menu-refined menu-expandable"
        aria-label="Site navigation"
        onClose={() => {
          setMenuOpen(false);
          document.body.style.overflow = "";
        }}
      >
        <div className="menu-top">
          <Link
            className="logo"
            to="/"
            onClick={close}
            aria-label="TruBuild home"
          >
            <img src="/images/wordmark-clean.webp" alt="TruBuild" />
          </Link>
          <form
            className="menu-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate("/search?q=" + encodeURIComponent(q.trim()));
              close();
            }}
          >
            <label className="menu-search-label" htmlFor="menu-search">
              Search products or applications
            </label>
            <div className="search-box">
              <Search size={19} />
              <input
                id="menu-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search products or applications"
              />
              <button type="submit" aria-label="Search">
                Go
              </button>
            </div>
            {menuMatches.length > 0 && (
              <div
                className="menu-search-suggestions"
                aria-label="Search suggestions"
              >
                {menuMatches.map((r) => (
                  <Link
                    key={r.id}
                    to={
                      r.type === "Documents"
                        ? "/search?q=" +
                          encodeURIComponent(r.title.split(" · ")[0] + " tds")
                        : r.href
                    }
                    onClick={close}
                  >
                    <span>{r.title}</span>
                    <small>{r.type}</small>
                  </Link>
                ))}
                <Link
                  className="menu-all-results"
                  to={"/search?q=" + encodeURIComponent(q.trim())}
                  onClick={close}
                >
                  See all results
                </Link>
              </div>
            )}
          </form>
          <button className="menu-trigger" onClick={close} autoFocus>
            Close <X />
          </button>
        </div>
        <div className="menu-body">
          <nav className="menu-primary" aria-label="Main navigation">
            <NavLink className="menu-section-trigger" to="/about" onClick={close}>
              About Us
            </NavLink>
            {menuSections.map((section) => (
              <div className="menu-section" key={section.id}>
                <button
                  className="menu-section-trigger"
                  onClick={() =>
                    setActiveSection(
                      activeSection === section.id ? null : section.id,
                    )
                  }
                  aria-expanded={activeSection === section.id}
                  aria-controls={"menu-panel-" + section.id}
                  id={"menu-section-" + section.id}
                >
                  {section.label}
                  {activeSection === section.id ? (
                    <Minus size={23} />
                  ) : (
                    <Plus size={23} />
                  )}
                </button>
                <div
                  id={"menu-panel-" + section.id}
                  className="menu-section-panel"
                  hidden={activeSection !== section.id}
                  role="region"
                  aria-labelledby={"menu-section-" + section.id}
                >
                  <MenuSectionLinks section={section} close={close} />
                </div>
              </div>
            ))}
          </nav>
          <div className="menu-advisor-area">
            <Link to="/advisor" onClick={close} className="menu-advisor">
              <span>
                <strong>Find My Product</strong>
              </span>
            </Link>
          </div>
        </div>
        <div className="menu-bottom">
          <Link to="/contact" onClick={close}>
            Contact Us
          </Link>
          <Link to="/contact?type=Technical+assistance" onClick={close}>
            Technical Support
          </Link>
          <a href="mailto:customercare@astraladhesives.com">
            customercare@astraladhesives.com
          </a>
          <a href="tel:18003099393">1800 309 9393</a>
        </div>
      </dialog>
    </>
  );
}
const footerGroups = menuSections.map(({ id, label, groups }) => {
  const links = groups.flatMap(([, items]) => items);
  const selected = {
    solutions: ["/solutions", ...["terrace","bathroom","exterior","basement","podium","tiling"].map(key=>placeUrl(key))],
    resources: [
      "/calculator",
      "/visualizer",
      "/walltect",
      "/compare",
      "/resources?kind=tds",
      "/resources?kind=brochure",
      "/resources?kind=video",
      "/blogs",
    ],
  }[id];
  return {
    id,
    label,
    links: selected
      ? selected
          .map((to) => links.find(([, path]) => path === to))
          .filter(Boolean)
      : links,
  };
});

export function Footer() {
  const [expanded, setExpanded] = useState(null);
  const location = useLocation();
  useEffect(() => setExpanded(null), [location]);
  useEffect(() => {
    if (!expanded) return;
    const trigger = document.getElementById("foot-trigger-" + expanded);
    if (
      trigger?.getClientRects().length &&
      trigger.getBoundingClientRect().top < 80
    ) {
      trigger.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [expanded]);
  return (
    <footer className="site-footer">
      <div className="foot-inner">
        <h2>Need help choosing the right product?</h2>
        <div className="foot-actions">
          <Link to="/advisor">Find My Product</Link>
          <Link to="/contact">Contact Us</Link>
        </div>
        <nav aria-label="Footer" className="foot-nav">
          {footerGroups.map(({ id, label, links }) => (
            <section key={id}>
              <h3>
                <span>{label}</span>
                <button
                  id={"foot-trigger-" + id}
                  type="button"
                  aria-expanded={expanded === id}
                  aria-controls={"foot-" + id}
                  onClick={() => setExpanded(expanded === id ? null : id)}
                >
                  {label}
                  {expanded === id ? <Minus size={18} /> : <Plus size={18} />}
                </button>
              </h3>
              <div id={"foot-" + id} data-open={expanded === id}>
                {links.map(([name, to]) => (
                  <Link key={to} to={to} onClick={() => setExpanded(null)}>
                    {name}
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </nav>
        <div className="foot-brand">
          <Link to="/" aria-label="TruBuild home">
            <img src="/images/wordmark-clean.webp" alt="TruBuild" />
          </Link>
          <p>Advanced waterproofing &amp; tiling solutions by Astral.</p>
        </div>
        <div className="foot-contact">
          <a href="tel:18003099393">1800 309 9393</a>
          <a href="mailto:customercare@astraladhesives.com">
            customercare@astraladhesives.com
          </a>
        </div>
        <nav className="footer-social" aria-label="Follow TruBuild">
          {[
            ["Facebook", "https://www.facebook.com/astraltrubuild", Facebook],
            [
              "Instagram",
              "https://www.instagram.com/astral_trubuild/",
              Instagram,
            ],
            ["YouTube", "https://www.youtube.com/@AstralTrubuild", Youtube],
          ].map(([name, href, Icon]) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`TruBuild on ${name}`}
            >
              <Icon size={20} />
            </a>
          ))}
        </nav>
        <div className="foot-legal">
          <span>© {new Date().getFullYear()} Astral Limited</span>
          <nav aria-label="Company and legal">
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact Us</Link>
            <a
              href="https://www.trubuild.in/privacy-policy/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>
            <a
              href="https://www.trubuild.in/terms-conditions/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms of Use
            </a>
            <Link to="/sources">Content &amp; Image Credits</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export function Breadcrumb({ items = [] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {items.map((x, i) => (
        <React.Fragment key={i}>
          <span>/</span>
          {x.to ? (
            <Link to={x.to}>{x.label}</Link>
          ) : (
            <span aria-current="page">{x.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
export function PageIntro({ title, accent, description, eyebrow, children }) {
  return (
    <section className="page-intro">
      <div className="wrap">
        <Breadcrumb items={[{ label: eyebrow || title }]} />
        <div className="intro-row">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1>
              {title}
              {accent && (
                <>
                  <br />
                  <em>{accent}</em>
                </>
              )}
            </h1>
          </div>
          <div className="intro-side">
            <p>{description}</p>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
export function AdvisorBanner() {
  return (
    <section className="advisor-banner">
      <div>
        <span className="eyebrow">THE TRUBUILD PRODUCT ADVISOR</span>
        <h2>
          The right product.
          <br />
          Without the guesswork.
        </h2>
        <p>
          Tell us what you’re working on. We’ll help you explore your options.
        </p>
      </div>
      <Button to="/advisor" variant="light">
        Find my solution
      </Button>
    </section>
  );
}
export function ProductCard({ product: p, compare, toggle, children }) {
  return (
    <article className="product-card">
      <Link className="product-media" aria-label={"View "+p.name} to={"/products/" + p.id}>
        <img
          loading="lazy"
          src={p.image}
          alt={p.imageKind === "application"?"":
            "TruBuild " +
            p.name +
            (p.imageKind === "document"
              ? " technical data sheet preview"
              : " official packaging")
          }
        />
      </Link>
      <div className="product-info">
        <p className="eyebrow">{p.category}</p>
        <Link to={"/products/" + p.id}>
          <h3>{p.name}</h3>
        </Link>
        {children}
        <div className="product-card-actions">
          <QuickView product={p} className="product-card-view"/>
          {toggle && (
            <button
              className={"compare-toggle " + (compare ? "selected" : "")}
              onClick={() => toggle(p.id)}
              aria-pressed={!!compare}
              aria-label={
                (compare ? "Remove " : "Add ") +
                p.name +
                (compare ? " from comparison" : " to comparison")
              }
            >
              {compare ? <Check size={16} /> : <Columns2 size={16} />}{" "}
              {compare ? "Selected" : "Compare"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
export function ProductGrid({ items, compare = [], toggle, renderNote }) {
  return (
    <div className="product-grid">
      {items.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          compare={compare.includes(p.id)}
          toggle={toggle}
        >
          {renderNote?.(p)}
        </ProductCard>
      ))}
    </div>
  );
}
export function SolutionCard({ solution: s }) {
  return (
    <Link
      to={"/solutions/" + s.id}
      className={"solution-card solution-" + s.id}
    >
      <img loading="lazy" src={s.image || "/images/architecture.webp"} alt="" />
      <div className="solution-shade" />

      <div className="solution-bottom">
        <h3>{s.name}</h3>
        <p>{s.summary}</p>
      </div>
    </Link>
  );
}
