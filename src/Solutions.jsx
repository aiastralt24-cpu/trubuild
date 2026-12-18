import React, { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ArrowLeft } from "lucide-react";
import { HouseMap } from "./BuildingTour";
import {
  places,
  placeUrl,
  recommendation,
  scopes,
  projects,
  detailLabel,
  guidance,
} from "./journey.mjs";
import { photo } from "./journeyPhoto";
import { sheetUses } from "./placeProducts.mjs";
import { TdsLink } from "./TdsDownload";
import { documentFor, enquiryUrl, products, solutions } from "./data";
import { ProductGrid } from "./components";
import { solutionContent } from "./solutionContent.mjs";
import "./place-journey.css";

const picture = (name) => "/images/" + name + ".webp";

function PlacePicker() {
  return (
    <>
      <div className="pj-place" id="applications">
        <HouseMap />
        <div className="pj-list">
          {Object.entries(places).map(([key, p]) => (
            <Link key={key} to={placeUrl(key)}>
              <img src={picture(p.image)} alt="" />
              {p.name}
              <ArrowUpRight size={16} />
            </Link>
          ))}
          <Link
            to={enquiryUrl("", "I need help identifying the right surface.")}
          >
            <img src={picture("guides/planning")} alt="" />
            Another space <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
      <section className="pj-guides">
        <div className="pj-title">
          <h2>Application guides</h2>
          <Link to="/products">
            All products <ArrowRight size={17} />
          </Link>
        </div>
        <div className="pj-cards">
          {solutions.map((s) => (
            <Link to={"/solutions/" + s.id} key={s.id}>
              <img src={s.image} loading="lazy" alt="" />
              <strong>
                {s.name}
                <ArrowUpRight size={18} />
              </strong>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

function Details({ place, project, scope, options }) {
  const available = Object.entries(scopes).filter(([, s]) =>
    s.places.includes(place),
  );
  const visible = scope
    ? options.filter(
        (option) => recommendation(place, project, scope, option).ids.length,
      )
    : options;
  return (
    <>
      {available.length > 0 && (
        <nav className="pj-scope" aria-label="Product type">
          {[[undefined, { label: "All types" }], ...available].map(
            ([id, s]) => (
              <Link
                key={s.label}
                aria-current={scope === id ? "true" : undefined}
                to={placeUrl(place, project, id)}
              >
                {s.label}
              </Link>
            ),
          )}
        </nav>
      )}
      <div className="pj-cards">
        {visible.map((option) => (
          <Link key={option} to={placeUrl(place, project, scope, option)}>
            <img src={photo(option)} alt="" />
            <strong>
              {detailLabel(option)}
              <ArrowUpRight size={18} />
            </strong>
          </Link>
        ))}
      </div>
      {scope && visible.length < options.length && (
        <Link className="pj-all" to={placeUrl(place, project)}>
          See options across all product types <ArrowRight size={18} />
        </Link>
      )}
      {!places[place].topics && (
        <Link className="pj-all" to={placeUrl(place, project, scope, "all")}>
          Show all matching products <ArrowRight size={18} />
        </Link>
      )}
    </>
  );
}

function productNote(product) {
  const [pages, use] = sheetUses[product.id];
  return (
    <div className="pj-note">
      {use}
      <TdsLink product={product} sheet={documentFor(product)}>
        Technical sheet · p. {pages} <ArrowUpRight size={15} />
      </TdsLink>
    </div>
  );
}

function Result({ place, project, detail, result, compare, toggle }) {
  const { guide, ids, filter, rule, confirmation } = result;
  const { steps, answer } = solutionContent[guide];
  const isPodium = place === "podium" && guide === "roof";
  const caption = detail === "all" ? projects[project] : detailLabel(detail);
  const support = enquiryUrl(
    "",
    [places[place].name, projects[project], caption]
      .filter((v, i, a) => a.indexOf(v) === i)
      .join(" — "),
  );
  return (
    <>
      <div className="pj-result">
        <img
          src={detail === "all" ? picture(places[place].image) : photo(detail)}
          alt=""
        />
        <div>
          <h3>{caption}</h3>
          <p>
            {isPodium
              ? "Identify the affected part of the podium, including drains, planters and slab junctions. Confirm the deck finish, drainage and expected traffic with the project team before deciding on a system."
              : rule?.note || guidance[detail] || answer}
          </p>
          {place === "tanks" && (
            <p>
              <b>Concrete tanks only.</b> Confirm the stored water use with the
              technical team, especially for drinking water. For plastic or
              metal tanks, ask for a separate assessment.
            </p>
          )}
          {rule?.confirm && !confirmation && (
            <p>
              <b>Selected condition</b> · {rule.confirm}{" "}
              <Link
                className="pj-edit"
                to={placeUrl(place, project, null, detail)}
              >
                Change
              </Link>
            </p>
          )}
          {!isPodium && !confirmation && (
            <details>
              <summary>Application steps</summary>
              <ol>
                {steps.map(([title, copy]) => (
                  <li key={title}>
                    <b>{title}</b>
                    <p>{copy}</p>
                  </li>
                ))}
              </ol>
            </details>
          )}
          <div className="pj-actions">
            {!isPodium && (
              <Link to={"/solutions/" + guide}>
                Read the guide <ArrowUpRight size={16} />
              </Link>
            )}
            {!confirmation && (
              <Link to="/calculator">
                Calculate quantity <ArrowUpRight size={16} />
              </Link>
            )}
            {ids.length > 0 && (
              <Link to={support}>
                Ask our team <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
        </div>
      </div>
      {confirmation ? (
        <div className="pj-support">
          <h3>Does this describe your site?</h3>
          <p>{confirmation}</p>
          <div className="pj-actions">
            <Link to={placeUrl(place, project, null, detail, true)}>
              Yes, show products <ArrowRight size={17} />
            </Link>
            <Link to={support}>
              No or unsure? Ask our team <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      ) : ids.length ? (
        <section className="range-page pj-matches">
          <div className="pj-title">
            <h3>
              {ids.length} matching product{ids.length === 1 ? "" : "s"}
            </h3>
            {rule ? (
              <Link to={placeUrl(place, project)}>
                Change details <ArrowRight size={17} />
              </Link>
            ) : (
              <Link to={"/surface/" + place + "?" + filter}>
                Refine filters <ArrowRight size={17} />
              </Link>
            )}
          </div>
          <ProductGrid
            renderNote={rule ? productNote : undefined}
            items={ids.map((id) => products.find((p) => p.id === id))}
            compare={compare}
            toggle={toggle}
          />
        </section>
      ) : (
        <div className="pj-support">
          <h3>No products match all your choices</h3>
          <p>
            Change your selections or share the project details with our
            technical team.
          </p>
          <Link to={support}>
            Get technical advice <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </>
  );
}

export function Solutions(props) {
  const [params] = useSearchParams();
  const place = Object.hasOwn(places, params.get("place"))
    ? params.get("place")
    : null;
  const project =
    place && Object.hasOwn(projects, params.get("project"))
      ? params.get("project")
      : null;
  const scope =
    Object.hasOwn(scopes, params.get("scope")) &&
    scopes[params.get("scope")].places.includes(place)
      ? params.get("scope")
      : undefined;
  const detail = params.get("detail");
  const result =
    project &&
    recommendation(
      place,
      project,
      scope,
      detail,
      params.get("confirmed") === detail,
    );
  const step = !place
    ? 0
    : !project
      ? 1
      : result.valid || (detail === "all" && !places[place].topics)
        ? 3
        : 2;
  const paths = [
    "/solutions",
    placeUrl(place, null, scope),
    placeUrl(place, project, scope),
  ];
  const focus = useRef(null);
  const query = params.toString();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    focus.current?.focus({ preventScroll: true });
  }, [query]);
  const heading = [
    "Where are you working?",
    "What are you planning?",
    project === "Repair"
      ? "What problem do you see?"
      : places[place]?.topics
        ? "What do you need help with?"
        : "Which area are you working on?",
    result?.confirmation
      ? "Check your site conditions"
      : result?.ids.length
        ? "Your solution"
        : "Project guidance",
  ][step];
  const context = [places[place]?.name, projects[project], scopes[scope]?.label]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="place-journey">
      <div className="pj-hero">
        <img
          src={picture(places[place]?.image || "architecture")}
          alt=""
          fetchPriority="high"
        />
        <div className="wrap">
          <h1>{places[place]?.name || "Every space has a solution."}</h1>
          <p>
            {step > 1
              ? [projects[project], scopes[scope]?.label]
                  .filter(Boolean)
                  .join(" · ")
              : step === 1
                ? "Choose a project type to narrow the options."
                : "Choose a place to explore treatments and products."}
          </p>
        </div>
      </div>
      <div className="wrap pj-body">
        <nav className="pj-progress" aria-label="Solution steps">
          {["Place", "Project", "Details", "Solutions"].map((name, i) => {
            const label = (
              <>
                <b>0{i + 1}</b>
                {name}
              </>
            );
            return i < step ? (
              <Link key={name} to={paths[i]}>
                {label}
              </Link>
            ) : (
              <span key={name} aria-current={step === i ? "step" : undefined}>
                {label}
              </span>
            );
          })}
        </nav>
        <div className="pj-title">
          <h2 ref={focus} tabIndex={-1}>
            {heading}
          </h2>
          {step ? (
            <Link to={paths[step - 1]}>
              <ArrowLeft size={17} />
              Back
            </Link>
          ) : (
            <Link to="/advisor">
              Find My Product <ArrowUpRight size={17} />
            </Link>
          )}
        </div>
        <div className="pj-stage" key={query}>
          {step === 0 && <PlacePicker />}
          {step === 1 && (
            <div className="pj-cards pj-projects">
              {Object.entries(projects).map(([key, title]) => (
                <Link key={key} to={placeUrl(place, key, scope)}>
                  <img
                    src={
                      key === "New"
                        ? "/images/about.avif"
                        : picture(
                            "guides/terrace-leak-inspection-before-monsoon-v2",
                          )
                    }
                    alt=""
                  />
                  <strong>
                    {title}
                    <ArrowRight />
                  </strong>
                </Link>
              ))}
            </div>
          )}
          {step === 2 && (
            <Details
              place={place}
              project={project}
              scope={scope}
              options={result.options}
            />
          )}
          {step === 3 && (
            <Result
              place={place}
              project={project}
              detail={detail}
              result={result}
              {...props}
            />
          )}
          {step > 0 && (
            <div className="pj-bottom">
              <Link to="/solutions">Change place</Link>
              {step < 3 && (
                <Link to={enquiryUrl("", context)}>
                  Not sure? Ask our team <ArrowUpRight size={16} />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
