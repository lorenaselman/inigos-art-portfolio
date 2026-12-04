"use client";

import { useState } from "react";
import { drawings } from "@/content/drawings";
import { seedFrom } from "@/lib/unfurl";
import { UnfurlDrawing } from "./UnfurlDrawing";
import { DrawingLightbox } from "./DrawingLightbox";
import s from "./DrawingsDesk.module.css";

/** Where each sheet lies on the table (desktop); phones get one column. */
const place = [
  { col: "1 / 7", mt: 0, rot: -1.2 },
  { col: "8 / 13", mt: 14, rot: 1.6 },
  { col: "2 / 8", mt: 0, rot: 0.8 },
  { col: "9 / 13", mt: 10, rot: -2 },
  { col: "1 / 6", mt: 0, rot: 1.4 },
  { col: "7 / 11", mt: 18, rot: -1 },
  { col: "3 / 8", mt: 0, rot: -0.6 },
  { col: "8 / 13", mt: 12, rot: 1.2 },
];

export function DrawingsDesk() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className={s.desk}>
        {drawings.map((d, i) => (
          <li
            key={d.src}
            className={s.item}
            style={{ ["--col" as string]: place[i].col, ["--mt" as string]: `${place[i].mt}vh`, ["--rot" as string]: `${place[i].rot}deg` }}
          >
            <div className={s.tilt}>
              <button type="button" className={s.sheet} onClick={() => setOpen(i)} aria-label={`Open ${d.title} full size`}>
                <UnfurlDrawing
                  src={d.src}
                  alt={d.alt}
                  width={d.width}
                  height={d.height}
                  seed={seedFrom(d.src)}
                  sizes="(min-width: 1024px) 45vw, 92vw"
                  priority={i < 2}
                />
              </button>
            </div>
            {/* the title only; the medium appears on hover */}
            <p className={s.caption}>
              {d.title}
              <span className={s.medium}>, {d.mediumShort.toLowerCase()}</span>
            </p>
          </li>
        ))}
      </ul>
      <DrawingLightbox items={drawings} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </>
  );
}
