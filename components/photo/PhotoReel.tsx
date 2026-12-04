"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { photoAnalog } from "@/content/photoAnalog";
import { photoDigital } from "@/content/photoDigital";
import { site } from "@/content/site";
import { Logo } from "@/components/Logo";
import s from "./PhotoReel.module.css";

type Frame = { src: string; alt: string; title: string; ratio: number; kind: "analog" | "digital" };

/** A snippet of the roll: analog and digital, alternating. Order = the order they come out of the canister. */
const pickA = [9, 6, 3, 1];
const pickD = [8, 0, 4, 7];
const FRAMES: Frame[] = pickA.flatMap((a, i) => {
  const pa = photoAnalog[a];
  const pd = photoDigital[pickD[i]];
  return [
    { src: pa.src, alt: pa.alt, title: pa.title, ratio: pa.width / pa.height, kind: "analog" as const },
    { src: pd.src, alt: pd.alt, title: pd.title, ratio: pd.width / pd.height, kind: "digital" as const },
  ];
});

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The Photography page's headline: a 35mm canister wearing Iñigo's logo, and the film rolling out of it as
 * you scroll. The section pins (position: sticky) while the strip is pulled out frame by frame; the spool
 * knob turns with it; at the end the tail of the roll reaches the canister: END OF REEL.
 *
 * Without JavaScript, or with reduced motion, nothing pins: the strip simply lies out of the canister and
 * can be scrolled sideways.
 */
export function PhotoReel() {
  const section = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const sec = section.current!;
    const st = strip.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // stays static

    sec.setAttribute("data-pin", "");
    let travel = 0;
    let raf = 0;
    let lastX = NaN;
    const frames = Array.from(st.querySelectorAll<HTMLElement>("[data-frame]"));
    const win = st.parentElement!;

    const measure = () => {
      // the film always spans the whole window: at the start its free end sits at the window's right edge
      travel = Math.max(0, st.scrollWidth - win.clientWidth);
      // one pixel of scroll pulls one pixel of film
      sec.style.height = `${Math.round(window.innerHeight + travel)}px`;
      lastX = NaN;
      update();
    };

    const update = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const range = Math.max(1, sec.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / range));
      // start: the leader at the far edge, the first frames already out; end: the tail sits at the mouth
      const x = -travel * (1 - p);
      if (x === lastX) return;
      lastX = x;
      st.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      // the spool turns with the film
      knob.current?.style.setProperty("--turn", `${(x * 0.35).toFixed(1)}px`);
      // frames that have cleared the canister mouth
      const w = win.getBoundingClientRect();
      let out = 0;
      for (const f of frames) if (f.getBoundingClientRect().left >= w.left - 1) out++;
      if (count.current) count.current.textContent = `${pad(out)} / ${pad(FRAMES.length)}`;
      if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
      if (status.current) status.current.textContent = p > 0.985 ? "End of reel" : p < 0.01 ? "Scroll to roll out" : "Rolling out";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      sec.removeAttribute("data-pin");
      sec.style.height = "";
      st.style.transform = "";
    };
  }, []);

  return (
    <section ref={section} className={s.reel} aria-labelledby="photo-title">
      <div className={s.sticky}>
        <div className={`${s.top} frame`}>
          <span className="t-small">
            {photoAnalog.length} analog · {photoDigital.length} digital
          </span>
          <span className="t-small hidden sm:inline">Roll 01 · {site.cities.map((c) => c.short).join(" — ")}</span>
        </div>

        <div className={s.stage}>
          {/* the canister: its label is the page title */}
          <div className={s.can}>
            <span ref={knob} className={s.post} aria-hidden />
            <span className={`${s.cap} ${s.capTop}`} aria-hidden />
            <div className={s.body}>
              <div className={s.label}>
                <span className={s.logo}>
                  <Logo size={64} interactive={false} label={`${site.name} logo`} />
                </span>
                <h1 id="photo-title" className={s.title}>
                  Photography
                </h1>
                <span className={s.byline} aria-hidden>
                  {site.name} · 35mm &amp; digital · 400
                </span>
                <span className={s.mark} aria-hidden />
              </div>
            </div>
            <span className={`${s.cap} ${s.capBottom}`} aria-hidden />
            <span className={s.lip} aria-hidden />
          </div>

          {/* the film, clipped at the canister mouth */}
          <div className={s.window} aria-hidden>
            <div ref={strip} className={s.strip}>
              <div className={s.tail}>
                <span className={s.endWord}>End of reel</span>
                <span className={s.edge}>{site.name}</span>
              </div>
              {[...FRAMES].reverse().map((f, i) => {
                const n = FRAMES.length - i;
                return (
                  <figure key={f.src} className={s.frame} data-frame style={{ aspectRatio: String(f.ratio) }}>
                    <Image src={f.src} alt="" fill sizes="(min-width: 768px) 34vw, 46vw" className={s.img} />
                    <figcaption className={s.edge}>
                      ▸ {pad(n)} · {f.kind}
                    </figcaption>
                  </figure>
                );
              })}
              <div className={s.leader}>
                <span className={s.edge}>Roll 01 ▸</span>
              </div>
            </div>
          </div>
        </div>

        <div className={`${s.readout} frame`} aria-hidden>
          <span className="t-small">
            Frame <span ref={count}>00 / {pad(FRAMES.length)}</span>
          </span>
          <span className={s.track}>
            <span ref={bar} className={s.bar} />
          </span>
          <span ref={status} className="t-small">
            Scroll to roll out
          </span>
        </div>
      </div>
      <p className="sr-only">
        A film canister with {site.name}&apos;s logo; scrolling rolls out a strip of {FRAMES.length} photographs, analog and
        digital: {FRAMES.map((f) => f.title).join(", ")}.
      </p>
    </section>
  );
}
