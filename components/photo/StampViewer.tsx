"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { stampConfig as C } from "@/lib/motion";
import { useTheme } from "@/components/ThemeSlider";
import { useIsClient } from "@/lib/useIsClient";
import { getLenis } from "@/components/SmoothScroll";
import s from "./StampViewer.module.css";

export type StampItem = {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  caption: string;
  meta: string;
  kind: "analog" | "digital";
};

type Rect = { x: number; y: number; w: number; h: number };
type Flip = { x: number; y: number; scale: number; rotate: number };

const PAD = 0; // the photo is shown bare: no border or margin

function targetRect(item: StampItem): Rect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxW = vw * C.maxSize.w;
  const maxH = vh * C.maxSize.h - 64; // leave room for the caption
  const ar = item.width / item.height;
  let w = Math.min(maxW, (maxH - 2 * PAD) * ar + 2 * PAD);
  w = Math.max(220, w);
  const h = (w - 2 * PAD) / ar + 2 * PAD;
  return { x: (vw - w) / 2, y: (vh - h) / 2 - 24, w, h };
}

function flipFrom(thumb: DOMRect | null, t: Rect, tilt: number): Flip {
  if (!thumb) return { x: 0, y: 0, scale: 0.95, rotate: 0 };
  // the thumbnail shows the bare photo; the target includes the paper margin
  const scale = thumb.width / (t.w - 2 * PAD);
  return {
    x: thumb.left + thumb.width / 2 - (t.x + t.w / 2),
    y: thumb.top + thumb.height / 2 - (t.y + t.h / 2),
    scale,
    rotate: tilt,
  };
}

/**
 * The photo viewer. A thumbnail lifts off the page, travels to the
 * centre in a soft warm bloom, and settles; the room dims behind it. Click, Esc or swipe
 * sends it back along the same path. ←/→ step through the set.
 */
export function StampViewer({
  items,
  index,
  getThumb,
  onClose,
  onIndex,
  onExited,
}: {
  items: StampItem[];
  index: number | null;
  getThumb: (i: number) => HTMLElement | null;
  onClose: () => void;
  onIndex: (i: number) => void;
  /** Called once the stamp has landed back on its thumbnail. */
  onExited?: () => void;
}) {
  const reduce = useReducedMotion();
  const theme = useTheme();
  const open = index !== null;
  const item = open ? items[index] : null;
  const [flip, setFlip] = useState<Flip | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [stepping, setStepping] = useState(false);
  const [placeholder, setPlaceholder] = useState<string | null>(null);
  const [radius, setRadius] = useState<number>(C.radius);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const stampEl = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const lastIndex = useRef<number | null>(null);

  const mounted = useIsClient();

  const tiltFor = (i: number) => (i % 2 ? -1 : 1) * C.tilt;

  // measure when opened (and when stepping to another photo)
  /* eslint-disable react-hooks/set-state-in-effect -- measuring the DOM before paint is what layout effects are for */
  useLayoutEffect(() => {
    if (index === null || !item) return;
    const t = targetRect(item);
    setRect(t);
    // the thumbnail's already-loaded file shows instantly while the large one arrives
    const thumb = getThumb(index);
    setPlaceholder(thumb?.querySelector("img")?.currentSrc ?? null);
    // match the thumbnail's own corner radius (it is smaller on phones)
    const r = thumb ? parseFloat(getComputedStyle(thumb).borderTopLeftRadius) : NaN;
    setRadius(Number.isFinite(r) ? r : C.radius);
    if (lastIndex.current === null) {
      setFlip(flipFrom(getThumb(index)?.getBoundingClientRect() ?? null, t, tiltFor(index)));
      setStepping(false);
    } else {
      setStepping(true);
    }
    lastIndex.current = index;
  }, [index, item, getThumb]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // scroll lock + focus + keys
  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null;
    requestAnimationFrame(() => closeBtn.current?.focus({ preventScroll: true }));
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = prevOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  const requestClose = useCallback(() => {
    if (index === null || !rect) return onClose();
    // re-measure the thumbnail so the stamp returns to where it now is
    setFlip(flipFrom(getThumb(index)?.getBoundingClientRect() ?? null, rect, tiltFor(index)));
    lastIndex.current = null;
    // let the new exit target render before unmounting
    requestAnimationFrame(onClose);
  }, [index, rect, getThumb, onClose]);

  const step = useCallback(
    (d: number) => {
      if (index === null) return;
      onIndex((index + d + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "Tab" && dialog.current) {
        const f = dialog.current.querySelectorAll<HTMLElement>("button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, requestClose, step]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dist = Math.hypot(info.offset.x, info.offset.y);
    const vel = Math.hypot(info.velocity.x, info.velocity.y);
    if (dist > C.swipe.distance || vel > C.swipe.velocity) requestClose();
  };

  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const el = stampEl.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--py", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const glow = item
    ? item.kind === "analog"
      ? C.light.colour.analog
      : theme === "dark"
        ? C.light.colour.dark
        : C.light.colour.light
    : C.light.colour.light;
  const backdropAlpha = theme === "dark" ? C.backdrop.dark : C.backdrop.light;

  if (!mounted) return null;

  const from = flip ?? { x: 0, y: 0, scale: 0.95, rotate: 0 };
  const initial = reduce ? { opacity: 0, x: 0, y: 0, scale: 1, rotate: 0 } : { opacity: 1, ...from };
  const exit = reduce
    ? { opacity: 0, transition: { duration: 0.18 } }
    : { ...from, transition: C.close };

  return createPortal(
    <AnimatePresence onExitComplete={onExited}>
      {open && item && rect && (
        <div key="viewer" ref={dialog} className={s.root} role="dialog" aria-modal="true" aria-label={item.title}>
          <motion.div
            className={s.backdrop}
            style={{ backgroundColor: `rgb(var(--night) / ${backdropAlpha})` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } }}
            transition={{ duration: C.backdrop.duration, ease: [0.23, 1, 0.32, 1] }}
            onClick={requestClose}
          />

          <motion.div
            className={s.stampWrap}
            style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
            initial={initial}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
            exit={exit}
            transition={
              reduce
                ? { duration: 0.2 }
                : {
                    ...C.open,
                    rotate: { duration: 0.46, ease: [0.23, 1, 0.32, 1] },
                    opacity: { duration: 0.1 },
                  }
            }
            drag={!reduce}
            dragSnapToOrigin
            dragElastic={0.5}
            onDragEnd={onDragEnd}
          >
            <motion.div
              ref={stampEl}
              className={s.stamp}
              onPointerMove={onPointerMove}
              onTap={requestClose}
              style={{
                ["--glow" as string]: glow,
                filter: `drop-shadow(0 ${C.lift.y}px ${C.lift.blur}px rgb(var(--shadow-rgb) / ${C.lift.alpha}))`,
              }}
              initial={reduce ? false : { rotate: 0 }}
              animate={reduce ? undefined : { rotate: [0, C.overshoot, 0] }}
              transition={{ duration: 0.5, delay: 0.16, ease: "easeOut" }}
            >
              {/* rounded like its thumbnail while it travels, square (the photo's own edges) once it lands.
                  The wrapper is scaled during the flight, so the radius is divided by that scale. */}
              <motion.div
                className={s.photo}
                style={placeholder ? { backgroundImage: `url("${placeholder}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
                initial={reduce ? false : { borderRadius: radius / Math.max(0.05, from.scale) }}
                animate={{ borderRadius: 0 }}
                exit={reduce ? undefined : { borderRadius: radius / Math.max(0.05, from.scale), transition: C.close }}
                transition={C.open}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={item.src}
                    className="absolute inset-0"
                    initial={stepping ? { opacity: 0, filter: "blur(4px)" } : false}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <Image src={item.src} alt={item.alt} fill sizes="80vw" className="object-contain" priority draggable={false} />
                  </motion.div>
                </AnimatePresence>

                {!reduce && (
                  <>
                    {/* a soft, brief warm-white bloom as it lifts */}
                    <motion.span
                      key={`bloom-${index}`}
                      aria-hidden
                      className={s.bloom}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0, C.light.bloom, 0] }}
                      transition={{ duration: C.light.bloomDuration, times: [0, 0.35, 1], ease: "easeOut" }}
                    />
                  </>
                )}
                <span aria-hidden className={s.sheen} style={{ opacity: reduce ? 0 : C.light.sheen }} />
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            className={s.caption}
            style={{ top: rect.y + rect.h + 14 }}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.24, delay: reduce ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] }}
          >
            <p className="text-[18px] text-[var(--on-night)]">
              {item.title} <span className="text-[var(--on-night-muted)]">· {item.caption}</span>
            </p>
            {item.meta && (
              <p className="caption" style={{ color: "var(--on-night-muted)" }}>
                {item.meta}
              </p>
            )}
          </motion.div>

          <motion.div
            className={s.controls}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.2, delay: reduce ? 0 : 0.12 }}
          >
            <button type="button" className={s.ctl} onClick={() => step(-1)} aria-label="Previous photo">
              ←
            </button>
            <span className={`${s.count} kicker`} aria-live="polite">
              {index! + 1} / {items.length}
            </span>
            <button type="button" className={s.ctl} onClick={() => step(1)} aria-label="Next photo">
              →
            </button>
            <button ref={closeBtn} type="button" className={s.ctl} onClick={requestClose} aria-label="Close">
              ✕
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
