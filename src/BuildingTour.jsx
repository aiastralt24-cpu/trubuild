import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { products, solutions } from "./data";
import { housePlaces, places, placeUrl } from "./journey.mjs";
import "./building-tour.css";

// Points are percentages of the uncropped house illustration.
const areas = [
  {
    id: "roof",
    point: [46, 15],
    title: "Roof waterproofing",
    product: "trubuild-rooftect-advanced",
    text: "Terraces face summer heat and monsoon rain. Rooftect coatings help keep water from seeping into the rooms below.",
  },
  {
    id: "tanks",
    point: [28, 8],
    title: "Concrete water tanks",
    product: "trubuild-aqualock-flexi",
    text: "Our coatings line concrete tanks and reservoirs. Check suitability for the intended water use.",
  },
  {
    id: "exterior",
    point: [63, 27],
    title: "Exterior wall coatings",
    product: "trubuild-walltect-top-coat",
    text: "Wind drives rain against the façade. Walltect primers and coatings protect the plaster beneath the exterior finish.",
  },
  {
    id: "wet",
    point: [26, 39],
    title: "Wet area waterproofing",
    product: "trubuild-aqualock",
    text: "In bathrooms and kitchens, waterproofing protects the surfaces beneath the finish, especially around drains and wall junctions.",
  },
  {
    id: "sealants",
    point: [78, 51],
    title: "Joint sealants",
    product: "trubuild-sealmaster-flexi",
    text: "Where window frames meet walls, flexible sealants close gaps while allowing the materials to expand and contract.",
  },
  {
    id: "tiling",
    point: [33, 66],
    title: "Tiling and grouting",
    product: "trufix-110",
    photo: "/images/guides/tiling.webp",
    text: "Trufix adhesives bond tiles to the prepared surface. Stylo grouts fill the joints and give the floor its finished colour.",
  },
  {
    id: "repair",
    point: [47, 79],
    title: "Concrete repair",
    product: "trubuild-buildcrete",
    text: "When concrete wears away, our bonding agents and polymer modifiers help repair mortar adhere to the existing surface.",
  },
  {
    id: "basement",
    point: [17, 84],
    title: "Basement protection",
    product: "trubuild-waterproofing-membrane-tru-pu",
    text: "Before soil goes back against a basement wall, waterproofing membranes form a barrier between damp ground and concrete.",
  },
];

export function HouseMap({ selected, select }) {
  return (
    <div
      className="tour-house"
      role="group"
      aria-label="Explore areas of the house"
    >
      <img
        src="/images/trubuild-cutaway.webp"
        loading="lazy"
        width="1536"
        height="1024"
        alt="Cutaway of a two-storey home with a concrete rooftop water tank, terrace and basement"
      />
      {areas.map(({ id, title, point: [x, y] }, i) => {
        const place = housePlaces[id];
        const label = select ? title : places[place].name;
        const Pin = select ? "button" : Link;
        return (
          <Pin
            key={id}
            style={{ left: x + "%", top: y + "%" }}
            aria-label={label}
            {...(select
              ? {
                  type: "button",
                  onClick: () => select(i),
                  "aria-pressed": i === selected,
                  "aria-controls": "tour-detail",
                }
              : { to: placeUrl(place) })}
          >
            <span>
              <Plus size={16} strokeWidth={3} />
            </span>
            <small aria-hidden="true">{label}</small>
          </Pin>
        );
      })}
    </div>
  );
}

export function BuildingTour({ id, className = "" }) {
  const [selected, select] = useState(0);
  const area = areas[selected];
  const product = products.find((p) => p.id === area.product);
  const scene = solutions.find((s) => s.id === area.id);
  const step = (delta) =>
    select((current) => (current + delta + areas.length) % areas.length);
  return (
    <section
      id={id}
      className={`building-tour ${className}`}
      data-motion
      aria-labelledby="tour-title"
    >
      <div className="tour-heading">
        <h2 id="tour-title">From roof to foundation</h2>
        <p>Select a point to explore the range.</p>
      </div>
      <div className="tour-stage">
        <HouseMap selected={selected} select={select} />
        <div className="tour-panel">
          <div id="tour-detail" aria-live="polite" aria-atomic="true">
            <div key={area.id}>
              <div className="tour-photo">
                <img src={area.photo || scene.image} alt="" />
                <Link
                  to={"/products/" + product.id}
                  aria-label={"View " + product.name}
                >
                  <img src={product.image} alt="" />
                  <span>
                    {product.name} <ArrowUpRight size={14} />
                  </span>
                </Link>
              </div>
              <div className="tour-caption">
                <h3>{area.title}</h3>
                <p>{area.text}</p>
                <Link to={placeUrl(housePlaces[area.id])}>
                  Explore solutions <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
          <div className="tour-controls">
            <button
              type="button"
              aria-label="Previous application"
              onClick={() => step(-1)}
            >
              <ArrowLeft size={19} />
            </button>
            <span>
              {String(selected + 1).padStart(2, "0")} /{" "}
              {String(areas.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              aria-label="Next application"
              onClick={() => step(1)}
            >
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
