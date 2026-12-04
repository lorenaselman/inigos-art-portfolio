"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { films } from "@/content/cinema";
import { photoAnalog } from "@/content/photoAnalog";
import { photoDigital } from "@/content/photoDigital";
import { drawings } from "@/content/drawings";

type Box = { x: number; y: number; w: number; z: number };
type Piece = {
  key: string;
  href: string;
  label: string;
  src: string;
  alt: string;
  ratio: string;
  /** position + width in % of the stage: phone (m, null = desktop only) and desktop (d). The layouts are laid out
   *  so that no two pictures touch, with a clear band under each for its two-line caption (checked at the
   *  narrowest stage), and gaps wider than the cursor drift. */
  m: Box | null;
  d: Box;
  depth: number;
  priority?: boolean;
};

const film = (t: string) => films.find((f) => f.title === t)!;
const respira = film("Respira");
const sonora = film("Imagen Sonora");

const pieces: Piece[] = [
  { key: "respira", href: "/cinema", label: `${respira.title}, ${respira.role.toLowerCase()}`, src: respira.src, alt: respira.alt, ratio: "2.39 / 1", depth: 0.5, priority: true, d: { x: 0, y: 0, w: 46, z: 2 }, m: { x: 0, y: 0, w: 86, z: 2 } },
  { key: "tram", href: "/photography", label: photoAnalog[9].title, src: photoAnalog[9].src, alt: photoAnalog[9].alt, ratio: "3 / 2", depth: 1.2, d: { x: 51, y: 4, w: 22, z: 2 }, m: { x: 54, y: 30, w: 46, z: 2 } },
  { key: "woman", href: "/drawings", label: `${drawings[0].title}, ${drawings[0].mediumShort.toLowerCase()}`, src: drawings[0].src, alt: drawings[0].alt, ratio: `${drawings[0].width} / ${drawings[0].height}`, depth: 0.8, d: { x: 78, y: 0, w: 22, z: 2 }, m: { x: 0, y: 26, w: 48, z: 2 } },
  { key: "night", href: "/photography", label: photoDigital[8].title, src: photoDigital[8].src, alt: photoDigital[8].alt, ratio: "4 / 5", depth: 1.6, d: { x: 35, y: 36, w: 18, z: 2 }, m: { x: 62, y: 53, w: 32, z: 2 } },
  { key: "cove", href: "/photography", label: photoAnalog[6].title, src: photoAnalog[6].src, alt: photoAnalog[6].alt, ratio: "3 / 2", depth: 1, d: { x: 0, y: 33, w: 30, z: 2 }, m: { x: 0, y: 52, w: 54, z: 2 } },
  { key: "dancer", href: "/drawings", label: `${drawings[5].title}, ${drawings[5].mediumShort.toLowerCase()}`, src: drawings[5].src, alt: drawings[5].alt, ratio: `${drawings[5].width} / ${drawings[5].height}`, depth: 1.3, d: { x: 58, y: 31, w: 19, z: 2 }, m: null },
  { key: "sonora", href: "/cinema", label: `${sonora.title}, ${sonora.role.toLowerCase()}`, src: sonora.src, alt: sonora.alt, ratio: "2.39 / 1", depth: 0.7, d: { x: 32, y: 72, w: 46, z: 2 }, m: { x: 18, y: 79, w: 82, z: 2 } },
  { key: "girl", href: "/photography", label: photoAnalog[1].title, src: photoAnalog[1].src, alt: photoAnalog[1].alt, ratio: "3 / 2", depth: 0.9, d: { x: 0, y: 71, w: 26, z: 2 }, m: null },
];

function CollagePiece({ p, mx, my }: { p: Piece; mx: MotionValue<number>; my: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * p.depth * 8);
  const y = useTransform(my, (v) => v * p.depth * 6);
  const m = p.m ?? { x: 0, y: 0, w: 0, z: 0 };
  const vars = {
    "--mx": `${m.x}%`, "--my": `${m.y}%`, "--mw": `${m.w}%`, "--mz": m.z,
    "--dx": `${p.d.x}%`, "--dy": `${p.d.y}%`, "--dw": `${p.d.w}%`, "--dz": p.d.z,
  } as CSSProperties;
  return (
    <motion.div className={`collage-piece absolute ${p.m ? "" : "max-md:hidden"}`} style={{ ...vars, x, y }}>
      <Link href={p.href} transitionTypes={["nav-forward"]} className="collage-link block" aria-label={`${p.label}. Open ${p.href.slice(1)}`}>
        <div className="collage-lift relative overflow-hidden bg-surface" style={{ aspectRatio: p.ratio }}>
          <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 40vw, 80vw" className="object-cover" priority={p.priority} />
        </div>
        <span className="collage-cap caption">{p.label}</span>
      </Link>
    </motion.div>
  );
}

/** The front page picture: work from every discipline laid out loosely, never overlapping, drifting with the cursor by depth. */
export function Collage() {
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 80, damping: 18, mass: 0.6 });
  const my = useSpring(rawY, { stiffness: 80, damping: 18, mass: 0.6 });

  useEffect(() => {
    const el = stage.current;
    if (!el || reduce || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      rawX.set(((e.clientX - r.left) / r.width - 0.5) * 2);
      rawY.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    const leave = () => {
      rawX.set(0);
      rawY.set(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [reduce, rawX, rawY]);

  return (
    <div ref={stage} className="collage-stage relative">
      {pieces.map((p) => (
        <CollagePiece key={p.key} p={p} mx={mx} my={my} />
      ))}
    </div>
  );
}
