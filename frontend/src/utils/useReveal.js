import { useEffect } from "react";

export function useReveal(key = "") {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll("[data-reveal]"));
    if (els.length === 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.setAttribute("data-reveal", "visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-reveal", "visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.setAttribute("data-reveal", "visible");
      } else {
        observer.observe(el);
      }
    });

    const safety = setTimeout(() => {
      document
        .querySelectorAll('[data-reveal=""]')
        .forEach((el) => el.setAttribute("data-reveal", "visible"));
    }, 900);

    return () => {
      clearTimeout(safety);
      observer.disconnect();
    };
  }, [key]);
}
