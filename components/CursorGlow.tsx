"use client";

import { useEffect, useRef } from "react";
import { cursorGlowConfig as C } from "@/lib/motion";

/**
 * Candlelight: a faint pool of --accent that trails the cursor across the paper.
 * Desktop pointers only, behind the content, off under reduced motion. Transform only.
 */
export function CursorGlow() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    let x = innerWidth / 2;
    let y = innerHeight / 3;
    let tx = x;
    let ty = y;
    let raf = 0;
    let running = false;
    const half = C.size / 2;

    const tick = () => {
      x += (tx - x) * C.follow;
      y += (ty - y) * C.follow;
      node.style.transform = `translate3d(${(x - half).toFixed(1)}px, ${(y - half).toFixed(1)}px, 0)`;
      if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) raf = requestAnimationFrame(tick);
      else running = false;
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      node.dataset.on = "true";
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    const onLeave = () => delete node.dataset.on;

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={el} className="cursor-glow" aria-hidden style={{ width: C.size, height: C.size }} />;
}
