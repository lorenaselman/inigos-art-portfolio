"use client";

import { useEffect, useId, useRef } from "react";
import {
  A24_TOKENS,
  A24_VARS,
  AMP,
  CROP,
  EROT,
  ERX,
  ERY,
  EXC,
  EY,
  MAXL,
  REST_EYE_L,
  REST_EYE_R,
  REST_ROOT,
  REST_TILDE,
  RISO_A,
  RISO_B,
  S,
  TAU,
  VIEW,
  clamp,
  smooth,
  tildeD,
} from "@/lib/logo";
import styles from "./Logo.module.css";

type Layer = { f: string; s?: string; sw?: number; dx?: number; dy?: number; op?: number };

/** The five stacked copies, bottom to top: 2 ghosts (double vision), 2 off-register colours, ink. */
function restLayers(): Layer[] {
  return [
    { f: "var(--ink)", op: 0 },
    { f: "var(--ink)", op: 0 },
    { f: A24_VARS[0], s: A24_VARS[0], sw: RISO_A.sw, dx: RISO_A.dx, dy: RISO_A.dy },
    { f: A24_VARS[3], s: A24_VARS[3], sw: RISO_B.sw, dx: RISO_B.dx, dy: RISO_B.dy },
    { f: "var(--ink)" },
  ];
}

function layerStyle(sp: Layer) {
  return {
    fill: sp.f || "none",
    stroke: sp.s || "none",
    strokeWidth: `${sp.sw || 0}px`,
    strokeLinejoin: "round" as const,
    paintOrder: "stroke",
    opacity: sp.op == null ? 1 : sp.op,
  };
}

/**
 * Iñigo's mark, "Riso Snap": a calligraphic tilde over two tall oval eyes, printed in ink over
 * two off-register A24 colours that snap to new pairs every ~520ms.
 *
 * interactive (default): breathing, hover growth, eyes that follow the cursor, auto blink, and the
 * dizzy easter egg (press repeatedly). interactive={false}: the same drawing at rest that only blinks.
 * Animation runs in one rAF loop through refs (no React state per frame) and pauses when the logo is
 * off-screen or the tab is hidden.
 */
export function Logo({
  size = 64,
  interactive = true,
  label = "Iñigo Marcos",
  className = "",
}: {
  /** Rendered width in px; height follows the crop. */
  size?: number;
  interactive?: boolean;
  label?: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const root = useRef<SVGGElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const ewL = useRef<SVGGElement>(null);
  const ewR = useRef<SVGGElement>(null);
  const tPath = useRef<SVGPathElement>(null);
  const uses = useRef<{ t: SVGUseElement[]; l: SVGUseElement[]; r: SVGUseElement[] }>({ t: [], l: [], r: [] });
  const orb = useRef<SVGCircleElement[]>([]);

  const height = Math.round((size * CROP.h) / CROP.w);
  const rest = restLayers();

  /* ---------- static variant: blink only ---------- */
  useEffect(() => {
    if (interactive) return;
    const el = svg.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const blink = () => {
      if (document.visibilityState === "visible") {
        el.classList.add(styles.blinking);
        window.setTimeout(() => el.classList.remove(styles.blinking), 240);
      }
      timer = window.setTimeout(blink, 2800 + Math.random() * 1800);
    };
    timer = window.setTimeout(blink, 900);
    return () => window.clearTimeout(timer);
  }, [interactive]);

  /* ---------- interactive variant: the full Riso Snap engine ---------- */
  useEffect(() => {
    if (!interactive) return;
    const st = stage.current!;
    const svgEl = svg.current!;
    const rootEl = root.current!;
    const eyesEl = eyes.current!;
    const ewLEl = ewL.current!;
    const ewREl = ewR.current!;
    const tEl = tPath.current!;
    const { t: tu, l: e1, r: e2 } = uses.current;
    const dots = orb.current;

    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const CAN_HOVER = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const MOT = RM ? 0 : 1;

    // RGB of the palette tokens, for the orbiting dots' ping-pong interpolation
    const css = getComputedStyle(document.documentElement);
    const PAL = A24_TOKENS.map((tk) => {
      const h = css.getPropertyValue(tk).trim().replace("#", "");
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    });
    const colorAt = (p: number) => {
      p = ((p % 1) + 1) % 1;
      const q = (p < 0.5 ? p * 2 : (1 - p) * 2) * (PAL.length - 1);
      const i = Math.min(PAL.length - 2, Math.floor(q));
      const f = q - i;
      const a = PAL[i];
      const b = PAL[i + 1];
      return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
    };

    const L = { d: 0, z: 0, ph: 0, pe: 0, surge: 0, spin: 0, spinT: 0, kick: 0, press: 0, last: 0, cool: false, was: false, busy: false, h: 0, hover: false };
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };

    /* layers: identical to the reference, except that under reduced motion the colours stay put
       and the double vision is a static spread instead of a drifting one */
    const layers = (t: number): Layer[] => {
      const z = L.z;
      const g = z > 0.04 ? z : 0;
      const k = RM ? 0 : Math.floor(t / (520 - z * 300));
      const a = A24_VARS[k % 6];
      const b = A24_VARS[(k + 3) % 6];
      const cx1 = RM ? 1 : Math.cos(t / 290);
      const sy1 = RM ? 1 : Math.sin(t / 230);
      const cx2 = RM ? 1 : Math.cos(t / 310);
      const sy2 = RM ? 1 : Math.sin(t / 250);
      return [
        { f: "var(--ink)", dx: g * 3 * cx1, dy: g * 0.8 * sy1, op: g * 0.38 },
        { f: "var(--ink)", dx: -g * 3 * cx2, dy: -g * 0.8 * sy2, op: g * 0.38 },
        { f: a, s: a, sw: RISO_A.sw, dx: RISO_A.dx, dy: RISO_A.dy },
        { f: b, s: b, sw: RISO_B.sw, dx: RISO_B.dx, dy: RISO_B.dy },
        { f: "var(--ink)" },
      ];
    };
    const applyLayer = (u: SVGUseElement, sp: Layer) => {
      const s = u.style;
      s.fill = sp.f || "none";
      s.stroke = sp.s || "none";
      s.strokeWidth = (sp.sw || 0) + "px";
      s.opacity = String(sp.op == null ? 1 : sp.op);
      u.setAttribute("transform", `translate(${(sp.dx || 0).toFixed(2)} ${(sp.dy || 0).toFixed(2)})`);
    };

    /* behaviours */
    const blink = () => {
      if (L.busy) return;
      L.busy = true;
      svgEl.classList.add(styles.blinking);
      L.surge = 1; // each blink advances the colour phase
      later(() => {
        svgEl.classList.remove(styles.blinking);
        L.busy = false;
      }, 240);
    };
    const press = () => {
      L.d = Math.min(1.3, L.d + 0.22); // each press adds dizziness
      L.last = performance.now();
      L.press = 1; // press-in feedback
      L.kick += (Math.random() < 0.5 ? -1 : 1) * (3 + L.z * 5) * MOT; // small knock (degrees)
      if (L.z < 0.2) blink();
      wake();
    };
    const onPointerDown = () => press();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat) press();
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      const r = svgEl.getBoundingClientRect();
      // the svg shows CROP of the 360 × 300 box; map back to the reference's coordinates
      const vx = CROP.x + ((e.clientX - r.left) / r.width) * CROP.w;
      const vy = CROP.y + ((e.clientY - r.top) / r.height) * CROP.h;
      const lx = (vx - VIEW.cx) / S;
      const ly = (vy - VIEW.cy) / S;
      const k = 1 - L.z;
      eyesEl.style.transform = `translate(${clamp((lx / 30) * 1.3, -1.3, 1.3) * k}px,${clamp(ly / 30, -1, 1) * k}px)`;
    };
    const onEnter = () => {
      if (CAN_HOVER) L.hover = true;
      wake();
    };
    const onLeave = () => {
      L.hover = false;
      eyesEl.style.transform = "";
    };
    st.addEventListener("pointerdown", onPointerDown);
    st.addEventListener("keydown", onKeyDown);
    st.addEventListener("pointermove", onPointerMove);
    st.addEventListener("pointerenter", onEnter);
    st.addEventListener("pointerleave", onLeave);

    let autoBlink = 0;
    if (!RM) {
      const go = () => {
        if (L.z < 0.2 && visible) blink();
        autoBlink = window.setTimeout(go, 2800 + Math.random() * 1800);
      };
      autoBlink = window.setTimeout(go, 900);
    }

    let lastK = -1;
    let lastZ = -1;
    const step = (dt: number, t: number) => {
      // dizziness meter d: decays .22/s while clicking, .4/s after 900ms idle; z is its smoothed 0..1 intensity
      const idle = t - L.last > 900;
      L.d = Math.max(0, L.d - dt * (idle ? 0.4 : 0.22));
      L.z += (smooth((L.d - 0.25) / 0.75) - L.z) * Math.min(1, dt * 9);
      if (L.d < 0.02 && L.z < 0.01) L.z = 0;
      const z = L.z;

      // overload: one slow full spin, then drop back to dizzy so it can recover
      if (L.d >= 1.15 && !L.cool && MOT) {
        L.cool = true;
        L.spinT += 360;
        L.d = 0.55;
        later(() => {
          L.cool = false;
        }, 1600);
      }
      // recovery: slow double blink after a dizzy spell
      if (z > 0.5) L.was = true;
      if (L.was && L.d < 0.15) {
        L.was = false;
        blink();
        later(blink, 520);
      }

      L.surge = Math.max(0, L.surge - dt * 1.4);
      L.press = Math.max(0, L.press - dt * 7);
      L.kick *= 1 - Math.min(1, dt * 6);
      if (Math.abs(L.kick) < 0.01) L.kick = 0;
      L.spin += (L.spinT - L.spin) * Math.min(1, dt * 3.2);
      L.h += ((L.hover ? 1 : 0) - L.h) * Math.min(1, dt * 8);
      L.ph += dt * (RM ? 0 : 0.05 * (1 + L.h * 1.5) + 0.35 * L.surge + z * 0.3);
      L.pe += dt * z * 8 * MOT;

      // return exactly to the rest pose once steady (wave phase and spin counter are normalised)
      if (z < 0.15) {
        const tgt = Math.round(L.pe / TAU) * TAU;
        L.pe += (tgt - L.pe) * Math.min(1, dt * 5);
        if (Math.abs(tgt - L.pe) < 0.004) L.pe = 0;
        if (L.spinT !== 0 && Math.abs(L.spinT - L.spin) < 0.4) {
          L.spin = 0;
          L.spinT = 0;
        }
      }

      // tilde: slow breathing, slightly bigger on hover, much wavier when dizzy
      const br = MOT * 0.4 * Math.sin(t / 1700);
      tEl.setAttribute("d", tildeD(AMP * (1 + 0.25 * L.h + z * 1.4 * MOT), br + L.pe));

      // whole logo: press-in, knock, sway and stagger when dizzy, spin on overload
      const a = L.spin + L.kick + MOT * z * 9 * Math.sin(t / 260);
      const tx = MOT * z * 5 * Math.sin(t / 410 + 1);
      const ty = MOT * z * 1.5 * Math.sin(t / 330);
      const ps = 1 - 0.04 * L.press;
      rootEl.setAttribute(
        "transform",
        `translate(${(VIEW.cx + tx * S).toFixed(1)} ${(VIEW.cy + ty * S).toFixed(1)}) rotate(${a.toFixed(2)}) scale(${(S * ps).toFixed(3)})`,
      );

      // eyes: orbit in opposite directions, wobble and squash when dizzy
      const rr = z * 2.4 * MOT;
      const aL = t / 210;
      const aR = -t / 190 + 1;
      ewLEl.setAttribute(
        "transform",
        `translate(${(-EXC + rr * Math.cos(aL)).toFixed(2)} ${(EY + rr * Math.sin(aL)).toFixed(2)}) rotate(${(EROT + MOT * z * 16 * Math.sin(t / 180)).toFixed(1)}) scale(1 ${(1 - z * 0.16 * MOT).toFixed(3)})`,
      );
      ewREl.setAttribute(
        "transform",
        `translate(${(EXC + rr * Math.cos(aR)).toFixed(2)} ${(EY - 2.2 + rr * Math.sin(aR)).toFixed(2)}) rotate(${(EROT + MOT * z * 16 * Math.sin(t / 160 + 2)).toFixed(1)}) scale(1 ${(1 - z * 0.2 * MOT).toFixed(3)})`,
      );

      // layers: only touch the 15 <use> nodes when something they show has changed
      const k = RM ? 0 : Math.floor(t / (520 - z * 300));
      if (k !== lastK || z !== lastZ || z > 0) {
        lastK = k;
        lastZ = z;
        const sp = layers(t);
        for (let j = 0; j < MAXL; j++) {
          applyLayer(tu[j], sp[j]);
          applyLayer(e1[j], sp[j]);
          applyLayer(e2[j], sp[j]);
        }
      }

      // three small palette dots orbit above the tilde while dizzy (never at rest or with reduced motion)
      const on = MOT ? clamp((z - 0.5) / 0.3, 0, 1) : 0;
      dots.forEach((c, i) => {
        if (on === 0) {
          if (c.style.opacity !== "0") c.style.opacity = "0";
          return;
        }
        const ang = t / 320 + i * 2.094;
        const dep = Math.sin(ang);
        c.setAttribute("cx", (16 * Math.cos(ang)).toFixed(2));
        c.setAttribute("cy", (-25 + 4 * dep).toFixed(2));
        c.setAttribute("r", (1.3 + 0.5 * dep).toFixed(2));
        c.style.fill = colorAt(L.ph + i * 0.3);
        c.style.opacity = String(on);
      });
    };

    /* loop: runs while visible; under reduced motion it only runs while the egg is active */
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let running = false;
    const settled = () => RM && L.d === 0 && L.z === 0 && L.press === 0 && L.kick === 0;
    // fully at rest only the slow breathing (a ~10s cycle) and the 520ms colour snap move,
    // so the loop does its work at ~20fps; any interaction returns it to every frame
    const calm = () =>
      L.d === 0 && L.z === 0 && !L.hover && L.h < 0.01 && L.press === 0 && L.kick === 0 && L.spinT === 0 && L.surge === 0 && !L.busy;
    let acc = 0;
    const tick = (now: number) => {
      const raw = (now - last) / 1000;
      if (calm()) {
        acc += raw;
        last = now;
        if (acc < 0.05) {
          raf = requestAnimationFrame(tick);
          return;
        }
      } else {
        acc += raw;
        last = now;
      }
      const dt = Math.min(0.033, acc); // cap dt
      acc = 0;
      step(dt, now);
      if (visible && document.visibilityState === "visible" && !settled()) raf = requestAnimationFrame(tick);
      else running = false;
    };
    function wake() {
      if (running || !visible || document.visibilityState !== "visible") return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !RM) wake();
    });
    const onVis = () => {
      if (document.visibilityState === "visible" && !RM) wake();
    };
    document.addEventListener("visibilitychange", onVis);
    // start once the page has finished loading and the main thread is idle, so the logo never
    // competes with the first paint of the photographs
    let startId = 0;
    const start = () => {
      io.observe(st);
      if (!RM) wake();
    };
    const whenIdle = () => {
      if (typeof window.requestIdleCallback === "function") startId = window.requestIdleCallback(start, { timeout: 2000 });
      else startId = globalThis.setTimeout(start, 300) as unknown as number;
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    return () => {
      cancelAnimationFrame(raf);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(startId);
      window.clearTimeout(startId);
      window.removeEventListener("load", whenIdle);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.clearTimeout(autoBlink);
      timers.forEach((id) => window.clearTimeout(id));
      st.removeEventListener("pointerdown", onPointerDown);
      st.removeEventListener("keydown", onKeyDown);
      st.removeEventListener("pointermove", onPointerMove);
      st.removeEventListener("pointerenter", onEnter);
      st.removeEventListener("pointerleave", onLeave);
    };
  }, [interactive]);

  const T = `${uid}-T`;
  const E = `${uid}-E`;
  const copies = (ref: string, key: "t" | "l" | "r") =>
    rest.map((sp, j) => (
      <use
        key={j}
        href={`#${ref}`}
        ref={(n) => {
          if (n) uses.current[key][j] = n;
        }}
        style={layerStyle(sp)}
        transform={`translate(${(sp.dx || 0).toFixed(2)} ${(sp.dy || 0).toFixed(2)})`}
      />
    ));

  const drawing = (
    <svg
      ref={svg}
      viewBox={`${CROP.x} ${CROP.y} ${CROP.w} ${CROP.h}`}
      width={size}
      height={height}
      className={styles.svg}
      aria-hidden
      focusable="false"
    >
      <defs>
        <path id={T} ref={tPath} d={REST_TILDE} />
        <ellipse id={E} rx={ERX} ry={ERY} />
      </defs>
      <g ref={root} transform={REST_ROOT}>
        <g>{copies(T, "t")}</g>
        <g ref={eyes} className={styles.eyes}>
          <g ref={ewL} transform={REST_EYE_L}>
            <g className={styles.bk}>{copies(E, "l")}</g>
          </g>
          <g ref={ewR} transform={REST_EYE_R}>
            <g className={styles.bk}>{copies(E, "r")}</g>
          </g>
        </g>
        {interactive && (
          <g>
            {[0, 1, 2].map((i) => (
              <circle
                key={i}
                r={1.5}
                ref={(n) => {
                  if (n) orb.current[i] = n;
                }}
                style={{ opacity: 0 }}
              />
            ))}
          </g>
        )}
      </g>
    </svg>
  );

  if (!interactive) {
    return (
      <span className={`${styles.static} ${className}`} role="img" aria-label={label}>
        {drawing}
      </span>
    );
  }

  return (
    <div
      ref={stage}
      className={`${styles.stage} ${className}`}
      role="button"
      tabIndex={0}
      aria-label={`${label}. Press it a few times.`}
    >
      {drawing}
    </div>
  );
}
