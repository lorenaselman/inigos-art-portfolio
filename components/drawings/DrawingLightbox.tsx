"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Drawing } from "@/content/types";
import { getLenis } from "@/components/SmoothScroll";
import { useIsClient } from "@/lib/useIsClient";
import s from "./DrawingLightbox.module.css";

const ZOOM = 2.4;

/**
 * Full-size view of a drawing. Click (or press Z / +) to zoom in at the pointer, move to pan,
 * click again (or −) to zoom out. ←/→ change drawing, Esc closes.
 */
export function DrawingLightbox({
  items,
  index,
  onClose,
  onIndex,
}: {
  items: Drawing[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const reduce = useReducedMotion();
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const open = index !== null;
  const item = open ? items[index] : null;

  const mounted = useIsClient();

  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null;
    requestAnimationFrame(() => closeBtn.current?.focus({ preventScroll: true }));
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = prev;
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  const step = useCallback(
    (d: number) => {
      if (index === null) return;
      setZoom(false);
      onIndex((index + d + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );
  const close = useCallback(() => {
    setZoom(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "+" || e.key === "=" || e.key === "z") setZoom(true);
      else if (e.key === "-") setZoom(false);
      else if (e.key === "Tab" && dialog.current) {
        const f = dialog.current.querySelectorAll<HTMLElement>("button");
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, step]);

  const pan = (e: { clientX: number; clientY: number; currentTarget: HTMLElement }) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin({
      x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)),
    });
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && item && (
        <motion.div
          ref={dialog}
          key="lb"
          className={s.root}
          role="dialog"
          aria-modal="true"
          aria-label={`${item.title}, ${item.medium}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        >
          <div className={s.backdrop} onClick={close} />
          <motion.figure
            className={s.figure}
            initial={reduce ? false : { scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { scale: 0.97, opacity: 0, transition: { duration: 0.16 } }}
            transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
          >
            <button
              type="button"
              className={s.stage}
              data-zoom={zoom}
              onClick={(e) => {
                pan(e);
                setZoom((z) => !z);
              }}
              onPointerMove={zoom ? pan : undefined}
              aria-label={zoom ? "Zoom out" : "Zoom in"}
              style={{ aspectRatio: `${item.width} / ${item.height}` }}
            >
              <Image
                key={item.src}
                src={item.src}
                alt={item.alt}
                fill
                sizes="90vw"
                quality={90}
                className={s.img}
                style={{ transformOrigin: `${origin.x}% ${origin.y}%`, transform: zoom ? `scale(${ZOOM})` : "none" }}
                priority
              />
            </button>
            <figcaption className={s.cap}>
              <span className="text-[18px]">{item.title}</span>
              <span className="caption">{item.medium}</span>
            </figcaption>
          </motion.figure>

          <div className={s.controls}>
            <button type="button" className={s.ctl} onClick={() => setZoom(false)} aria-label="Zoom out" disabled={!zoom}>
              −
            </button>
            <button type="button" className={s.ctl} onClick={() => setZoom(true)} aria-label="Zoom in" disabled={zoom}>
              +
            </button>
            <button type="button" className={s.ctl} onClick={() => step(-1)} aria-label="Previous drawing">
              ←
            </button>
            <button type="button" className={s.ctl} onClick={() => step(1)} aria-label="Next drawing">
              →
            </button>
            <button ref={closeBtn} type="button" className={s.ctl} onClick={close} aria-label="Close">
              ✕
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
