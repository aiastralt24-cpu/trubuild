import { createPortal } from "react-dom";
import React, { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { BenefitIcon } from "./ProductTools";
import { enquiryUrl } from "./data";
export function QuickView({ product: p, className }) {
  const dialog = useRef(null),
    [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) dialog.current.showModal();
  }, [open]);
  return (
    <>
      <button
        type="button"
        className={className + " quick-trigger"}
        aria-haspopup="dialog"
        aria-label={"Quick view " + p.name}
        onClick={() => setOpen(true)}
      >
        Quick view
      </button>
      {open &&
        createPortal(
          <dialog
            onClose={() => setOpen(false)}
            ref={dialog}
            className="quick-product"
            aria-label={p.name}
            onClick={(e) => {
              if (e.target === dialog.current) dialog.current.close();
            }}
          >
            <div className="quick-body">
              <button
                type="button"
                className="quick-close"
                aria-label="Close quick view"
                onClick={() => dialog.current.close()}
              >
                <X />
              </button>
              <img loading="lazy" src={p.image} alt="" />
              <section>
                <small>{p.category}</small>
                <h2>{p.name}</h2>
                <p>{p.subtitle || p.description}</p>
                {p.benefits.slice(0, 3).map((text) => (
                  <div className="quick-benefit" key={text}>
                    <BenefitIcon text={text} />
                    {text}
                  </div>
                ))}
                {p.packaging && (
                  <p>
                    <b>Pack sizes</b>
                    <br />
                    {p.packaging}
                  </p>
                )}
                <Link
                  className="tb-action"
                  to={"/products/" + p.id}
                  onClick={() => dialog.current.close()}
                >
                  View product
                </Link>
                <Link
                  className="tb-link"
                  to={enquiryUrl(p.name)}
                  onClick={() => dialog.current.close()}
                >
                  Enquire
                </Link>
              </section>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
