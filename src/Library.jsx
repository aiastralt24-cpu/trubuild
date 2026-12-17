import React from "react";
import { solutionContent } from "./solutionContent.mjs";
import { Link, useSearchParams } from "react-router-dom";
import { Search, FileText, BookOpen, Video, X } from "lucide-react";
import { products, resources, enquiryUrl } from "./data";
import { online } from "./enquiries.mjs";
import { TdsLink } from "./TdsDownload";
import { blogs } from "./blogs.mjs";
const media = [
  {
    kind: "video",
    title: "Boretite · Waterproofing around core cuts",
    url: "https://www.youtube.com/watch?v=D0G5f4gCXjY",
  },
  {
    kind: "video",
    title: "Ab Tip-Tip Nahi, TruBuild · Waterproofing, tiling and grouting",
    url: "https://www.youtube.com/watch?v=1ioP1PW6RGg",
  },
  {
    kind: "video",
    title: "TruBuild product videos on YouTube",
    url: "https://www.youtube.com/@AstralTrubuild",
  },
  ...[
    ["Waterproofing", "TRUBUILD-WATERPROOFING-BROCHURE"],
    ["Tile adhesives", "Trubuild-Tiles-Adhesives-Brochure-CC"],
    ["CHS", "Trubuild-CHS-Brochure"],
  ].map(([title, file]) => ({
    kind: "brochure",
    title: title + " brochure",
    url: "https://www.trubuild.in/wp-content/uploads/2024/03/" + file + ".pdf",
  })),
];
const types = {
  all: "All resources",
  tds: "Technical data sheets",
  brochure: "Brochures",
  video: "Videos",
  guide: "Guides",
  faq: "FAQs",
};
const questions = Object.entries(solutionContent).flatMap(([id, guide]) =>
  guide.faqs.map(([title, answer], index) => ({
    title,
    answer,
    kind: "faq",
    url: "/solutions/" + id,
    key: id + index,
  })),
);
const items = [
  ...resources
    .slice()
    .sort(
      (a, b) =>
        Number(a.title.includes("earlier website")) -
          Number(b.title.includes("earlier website")) ||
        a.title.localeCompare(b.title, "en", { numeric: true }),
    ),
  ...media,
  ...blogs.map((b) => ({ ...b, kind: "guide", url: "/blogs/" + b.slug })),
];
const clean = (s) =>
  s
    .toLowerCase()
    .replace(/plus/g, "+")
    .replace(/[^a-z0-9+]/g, "");
function Resource({ item: r }) {
  const product = products.find(
    (p) => p.id === (r.productId || r.relatedProductId),
  );
  const title = r.title.replace(/^TRUBUILD /i, "");
  const Icon =
    r.kind === "video" ? Video : r.kind === "brochure" ? BookOpen : FileText;
  const content = (
    <>
      {r.thumbnail ? (
        <img src={r.thumbnail} alt="" loading="lazy" />
      ) : product?.imageKind === "packaging" ? (
        <img className="tb-pack" src={product.image} alt="" loading="lazy" />
      ) : (
        <span className="tb-file">
          <Icon />
        </span>
      )}
      <div>
        <h2>{title}</h2>
        <small>
          {r.kind === "video"
            ? "YouTube"
            : r.kind === "guide"
              ? "Application guide"
              : r.kind === "brochure"
                ? "Brochure · PDF"
                : r.pending
                  ? "Earlier edition · Request current TDS"
                  : "Technical data sheet · PDF" +
                    (r.bytes
                      ? " · " + (r.bytes / 1048576).toFixed(1) + " MB"
                      : "")}
        </small>
      </div>
      <strong>
        {r.pending
          ? "Request TDS"
          : {
              tds: online ? "Get TDS" : "Request TDS",
              guide: "Read",
              brochure: "Open PDF",
              video: "Watch",
            }[r.kind]}
      </strong>
    </>
  );
  if (r.kind === "tds")
    return (
      <TdsLink
        className="tb-row"
        sheet={r}
        product={product || { id: "", name: r.title }}
      >
        {content}
      </TdsLink>
    );
  if (r.kind === "guide")
    return (
      <Link className="tb-row" to={r.url}>
        {content}
      </Link>
    );
  return (
    <a className="tb-row" href={r.url} target="_blank" rel="noreferrer">
      {content}
    </a>
  );
}
export function Resources() {
  const [params, set] = useSearchParams();
  const q = params.get("search") || "",
    kind = Object.hasOwn(types, params.get("kind"))
      ? params.get("kind")
      : "all";
  const library =
    kind === "faq"
      ? questions
      : kind === "all" && q.trim()
        ? [...items, ...questions]
        : items;
  const filtered = library.filter((r) => {
    if (kind !== "all" && kind !== r.kind) return false;
    const product = products.find(
      (p) => p.id === (r.productId || r.relatedProductId),
    );
    const text = clean(
      [
        r.title,
        r.sourceTitle,
        r.answer,
        product?.name,
        r.kind,
        types[r.kind],
        product?.category,
        ...(product?.aliases || []),
      ].join(" "),
    );
    return q
      .trim()
      .split(/\s+/)
      .every((word) => text.includes(clean(word)));
  });
  const limit = 10,
    pages = Math.ceil(filtered.length / limit),
    page = Math.max(1, Math.min(pages, parseInt(params.get("page"), 10) || 1));
  function change(k, search, n = 1) {
    set(
      {
        ...(k === "all" ? {} : { kind: k }),
        ...(search ? { search } : {}),
        ...(n > 1 ? { page: n } : {}),
      },
      { replace: true },
    );
  }
  return (
    <div className="tb-page tb-library">
      <div className="tb-shell">
        <div className="tb-library-top">
          <h1>Resources</h1>
          <Link
            className="tb-link"
            to={enquiryUrl("", "Please help me find a technical document.")}
          >
            Request a document
          </Link>
        </div>
        <label className="tb-search">
          <Search />
          <input
            type="search"
            value={q}
            aria-label="Search resources"
            placeholder="Search by product, code or topic"
            onChange={(e) => change(kind, e.target.value)}
          />
          {q && (
            <button aria-label="Clear search" onClick={() => change(kind, "")}>
              <X />
            </button>
          )}
        </label>
        <nav className="tb-kinds" aria-label="Resource type">
          {Object.entries(types).map(([k, label]) => (
            <button
              key={k}
              aria-pressed={k === kind}
              onClick={() => change(k, q)}
            >
              {label}
            </button>
          ))}
        </nav>
        {kind === "all" && !q && page === 1 && (
          <nav className="featured-reads" aria-label="Featured resources">
            {[
              "roof-waterproofing-coverage-calculation",
              "large-format-tile-adhesive-planning",
            ].map((slug) => {
              const guide = blogs.find((b) => b.slug === slug);
              return (
                <Link key={slug} to={"/blogs/" + slug}>
                  <img src={guide.thumbnail} alt="" />
                  <span>
                    <small>Featured guide</small>
                    {guide.title}
                  </span>
                </Link>
              );
            })}
          </nav>
        )}
        <div className="tb-results" id="library-results">
          <p role="status">
            {filtered.length
              ? (page - 1) * limit +
                1 +
                "–" +
                Math.min(page * limit, filtered.length) +
                " of " +
                filtered.length +
                " results"
              : "No matching resources"}
          </p>
          {filtered.slice((page - 1) * limit, page * limit).map((r) =>
            r.kind === "faq" ? (
              <details className="library-faq" key={r.key}>
                <summary>{r.title}</summary>
                <p>{r.answer}</p>
                <Link className="tb-link" to={r.url}>
                  Read the full guide
                </Link>
              </details>
            ) : (
              <Resource key={r.url} item={r} />
            ),
          )}
          {!filtered.length && (
            <button className="tb-link" onClick={() => change("all", "")}>
              Clear search and filters
            </button>
          )}
          {pages > 1 && (
            <div className="tb-paging">
              {[page - 1, page + 1].map((n, i) => (
                <button
                  key={i}
                  disabled={n < 1 || n > pages}
                  onClick={() => {
                    change(kind, q, n);
                    document.querySelector(".tb-kinds").scrollIntoView();
                  }}
                >
                  {i ? "Next" : "Previous"}
                </button>
              ))}
              <span>
                Page {page} of {pages}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
