"use client";

import { useEffect } from "react";

/**
 * One observer for the whole site: any element with [data-reveal] rises in once
 * as it enters. Stagger comes from a --i custom property set in markup.
 * Content is only hidden when <html class="js"> is present, so it never stays
 * invisible if scripts fail. A MutationObserver picks up content that arrives
 * after navigation.
 *
 * Render it as the LAST child of each page's <main>: its effect then runs after
 * the page content above it has hydrated, so the attributes it sets never race
 * React's hydration.
 */
export function RevealObserver() {
  useEffect(() => {
    const show = (el: Element) => ((el as HTMLElement).dataset.in = "true");
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-reveal]").forEach(show);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            show(e.target);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
    );
    const scan = (root: ParentNode) =>
      root.querySelectorAll("[data-reveal]:not([data-in='true'])").forEach((el) => io.observe(el));
    scan(document);
    const mo = new MutationObserver((muts) => {
      for (const m of muts)
        m.addedNodes.forEach((n) => {
          if (n instanceof Element) {
            if (n.matches("[data-reveal]")) io.observe(n);
            scan(n);
          }
        });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
