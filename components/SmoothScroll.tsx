"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/** Lenis smooth scroll, off under prefers-reduced-motion. Also flags <html class="js"> for reveals. */
export function SmoothScroll() {
  const path = usePathname();

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, anchors: true });
    let raf = 0;
    const loop = (t: number) => {
      lenis?.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
  }, [path]);

  return null;
}
