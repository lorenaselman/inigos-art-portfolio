"use client";

import Image from "next/image";
import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { photoAnalog } from "@/content/photoAnalog";
import { photoDigital } from "@/content/photoDigital";
import type { Work } from "@/content/types";
import { StampViewer, type StampItem } from "./StampViewer";
import s from "./Galleries.module.css";

/** Arrow keys move focus between photos; Up/Down jump a visual row. */
function onGridKeys(e: KeyboardEvent<HTMLElement>) {
  const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
  if (!keys.includes(e.key)) return;
  const btns = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-thumb]"));
  const i = btns.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  const top0 = btns[0].getBoundingClientRect().top;
  const cols = Math.max(1, btns.filter((b) => Math.abs(b.getBoundingClientRect().top - top0) < 4).length);
  const next =
    e.key === "ArrowLeft" ? i - 1
    : e.key === "ArrowRight" ? i + 1
    : e.key === "ArrowUp" ? i - cols
    : e.key === "ArrowDown" ? i + cols
    : e.key === "Home" ? 0
    : btns.length - 1;
  btns[Math.min(btns.length - 1, Math.max(0, next))]?.focus();
}

/** A clean grid of photographs; any one lifts into the viewer on click. */
function PhotoGrid({ photos, kind, ratio }: { photos: Work[]; kind: StampItem["kind"]; ratio: string }) {
  const [active, setActive] = useState<number | null>(null);
  // stays set until the photo has flown back, so the thumbnail is not doubled
  const [lifted, setLifted] = useState<number | null>(null);
  const thumbs = useRef<(HTMLElement | null)[]>([]);
  const items: StampItem[] = useMemo(
    () => photos.map((p) => ({ src: p.src, width: p.width, height: p.height, alt: p.alt, title: p.title, caption: `${p.year}`, meta: "", kind })),
    [photos, kind],
  );
  const getThumb = useCallback((i: number) => thumbs.current[i] ?? null, []);
  const open = (i: number) => {
    setActive(i);
    setLifted(i);
  };

  return (
    <>
      <ul className={`${s.grid} ${s[kind]}`} data-dimmed={active !== null} onKeyDown={onGridKeys}>
        {photos.map((p, i) => (
          <li key={p.src} className={s.cell} data-active={lifted === i} data-reveal style={{ ["--i" as string]: i % 3 }}>
            <button type="button" data-thumb className={s.thumb} onClick={() => open(i)} aria-label={`Open ${p.title}, ${p.year}`}>
              <span
                className={s.frame}
                style={{ aspectRatio: ratio }}
                ref={(n) => {
                  thumbs.current[i] = n;
                }}
              >
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 31vw, 46vw" className={s.img} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <StampViewer
        items={items}
        index={active}
        getThumb={getThumb}
        onClose={() => setActive(null)}
        onIndex={open}
        onExited={() => setLifted(null)}
      />
    </>
  );
}

export function AnalogSection() {
  return <PhotoGrid photos={photoAnalog} kind="analog" ratio="3 / 2" />;
}
export function DigitalSection() {
  return <PhotoGrid photos={photoDigital} kind="digital" ratio="4 / 5" />;
}
