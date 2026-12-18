import { useEffect } from "react";

// Content is visible by default. Only elements entering the viewport animate.
export function useHomeMotion(root) {
  useEffect(() => {
    const el = root.current;
    if (
      !el ||
      !("IntersectionObserver" in window) ||
      !Element.prototype.animate
    )
      return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(min-width: 901px) and (hover: hover)");
    const animations = new Set();
    let revealObserver;
    const reveal = (target) => {
      if (target.dataset.motionSeen) return;
      target.dataset.motionSeen = "true";
      if (reduced.matches || target.contains(document.activeElement)) return;
      const order = Number(target.dataset.motionOrder || 0);
      const distance = desktop.matches ? 16 : 10;
      const animation = target.animate(
        [
          { opacity: 0, transform: `translateY(${distance}px)` },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: desktop.matches ? 520 : 380,
          delay: Math.min(order, 3) * (desktop.matches ? 65 : 35),
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "backwards",
        },
      );
      animations.add(animation);
      animation.onfinish = animation.oncancel = () =>
        animations.delete(animation);
    };
    const setup = () => {
      revealObserver?.disconnect();
      animations.forEach((animation) => animation.cancel());
      if (reduced.matches) return;
      revealObserver = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              reveal(entry.target);
              revealObserver.unobserve(entry.target);
            }
          }),
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
      );
      el.querySelectorAll("[data-motion]:not([data-motion-seen])").forEach(
        (target) => revealObserver.observe(target),
      );
    };
    const onFocus = (event) => {
      const target = event.target.closest("[data-motion]");
      if (!target) return;
      target.dataset.motionSeen = "true";
      revealObserver?.unobserve(target);
      target.getAnimations().forEach((animation) => animation.finish());
    };
    setup();
    reduced.addEventListener("change", setup);
    desktop.addEventListener("change", setup);
    el.addEventListener("focusin", onFocus);
    return () => {
      revealObserver?.disconnect();
      animations.forEach((animation) => animation.cancel());
      el.removeEventListener("focusin", onFocus);
      reduced.removeEventListener("change", setup);
      desktop.removeEventListener("change", setup);
    };
  }, [root]);
}
