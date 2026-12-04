"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { FS, STUDY, VS, foldLines, state } from "@/lib/unfurl";
import s from "./UnfurlDrawing.module.css";

type Stage = "pending" | "ball" | "playing" | "done" | "static";

/** Server and browser can differ in the last digits of Math.cos; round so hydration matches. */
const r5 = (v: number) => Math.round(v * 1e5) / 1e5;

/**
 * The fold line {p : p·n = off} clipped to the sheet (|x| ≤ hx, |y| ≤ 0.5), so the overlay never draws
 * outside the drawing (and never adds to the page's scroll width). Returns [x1, y1, x2, y2] or null.
 */
function clipToSheet(ang: number, off: number, hx: number): [number, number, number, number] | null {
  const nx = Math.cos(ang);
  const ny = Math.sin(ang);
  const px = nx * off;
  const py = ny * off;
  const dx = -ny;
  const dy = nx;
  let t0 = -Infinity;
  let t1 = Infinity;
  for (const [p, d, lim] of [
    [px, dx, hx],
    [py, dy, 0.5],
  ] as const) {
    if (Math.abs(d) < 1e-9) {
      if (Math.abs(p) > lim) return null;
      continue;
    }
    const a = (-lim - p) / d;
    const b = (lim - p) / d;
    t0 = Math.max(t0, Math.min(a, b));
    t1 = Math.min(t1, Math.max(a, b));
  }
  if (t0 >= t1) return null;
  return [px + dx * t0, py + dy * t0, px + dx * t1, py + dy * t1];
}

/**
 * A drawing that starts as a crumpled paper ball on the page and unfurls in place, seen from above.
 *
 * - Server render, no JS, reduced motion, no WebGL2 or any shader error: the plain image (state "static").
 * - Otherwise a WebGL2 context is created just before the drawing enters view, the ball is drawn, and the
 *   unfurl plays once when 60% of it is visible (0.5s delay, 0.85s). It never re-crumples.
 * - When it ends, the canvas is swapped for the plain image (identical by construction, plus the same faint
 *   fold lines as an overlay) and the WebGL context is released.
 */
export function UnfurlDrawing({
  src,
  alt,
  width,
  height,
  seed,
  sizes,
  priority = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  seed: number;
  sizes: string;
  /** Load eagerly (drawings that can be on the first screen). */
  priority?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = box.current!;
    const setStage = (v: Stage) => el.setAttribute("data-unfurl", v);

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof WebGL2RenderingContext === "undefined") {
      setStage("static");
      return;
    }

    let disposed = false;
    let gl: WebGL2RenderingContext | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let raf = 0;
    let t0: number | null = null;
    let dirty = true;
    let lastU = -1;
    let paper: [number, number, number] = [0.96, 0.94, 0.89];
    let res: { prog: WebGLProgram; vao: WebGLVertexArrayObject; buf: WebGLBuffer; tex: WebGLTexture; U: (n: string) => WebGLUniformLocation | null } | null = null;
    const fine = innerWidth >= 640 && (navigator.hardwareConcurrency || 8) > 4;
    let safety = 0;

    const fallback = () => {
      teardown();
      setStage("static");
    };

    /* ---------- sizing: the canvas covers the box plus a margin for the ball's shadow and overshoot ---------- */
    let geom = { boxW: 0, boxH: 0, m: 0 };
    const layout = () => {
      if (!canvas) return;
      const r = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = el.offsetWidth || r.width;
      const H = el.offsetHeight || r.height;
      const m = Math.round(H * 0.22);
      const boxW = Math.max(2, Math.round(W * dpr));
      const boxH = Math.max(2, Math.round(H * dpr));
      const mPx = Math.round(m * dpr);
      canvas.style.left = `${-m}px`;
      canvas.style.top = `${-m}px`;
      canvas.style.width = `${W + 2 * m}px`;
      canvas.style.height = `${H + 2 * m}px`;
      if (canvas.width !== boxW + 2 * mPx) canvas.width = boxW + 2 * mPx;
      if (canvas.height !== boxH + 2 * mPx) canvas.height = boxH + 2 * mPx;
      geom = { boxW, boxH, m: mPx };
      dirty = true;
    };

    /* ---------- GL setup ---------- */
    const init = async () => {
      if (gl || disposed) return;
      const im = img.current;
      if (!im) return fallback();
      try {
        if (!im.complete) await new Promise<void>((ok, bad) => {
          im.addEventListener("load", () => ok(), { once: true });
          im.addEventListener("error", () => bad(new Error("image")), { once: true });
        });
        await im.decode().catch(() => {});
      } catch {
        return fallback();
      }
      // the safety timer may already have shown the plain image
      if (disposed || el.getAttribute("data-unfurl") === "static") return;

      canvas = document.createElement("canvas");
      canvas.className = s.canvas;
      canvas.setAttribute("aria-hidden", "true");
      gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true });
      if (!gl) return fallback();
      try {
        const mk = (t: number, src: string) => {
          const sh = gl!.createShader(t)!;
          gl!.shaderSource(sh, src);
          gl!.compileShader(sh);
          if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(sh) || "shader");
          return sh;
        };
        const prog = gl.createProgram()!;
        const vs = mk(gl.VERTEX_SHADER, VS);
        const fs = mk(gl.FRAGMENT_SHADER, FS);
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link");
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        const vao = gl.createVertexArray()!;
        gl.bindVertexArray(vao);
        const buf = gl.createBuffer()!;
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "a");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        // the texture is the very file the <img> shows, so the colours and pixels match on the swap
        const tex = gl.createTexture()!;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
        // pre-scale to the exact on-screen pixel size with the browser's own high-quality scaler, so the
        // flat frame samples texels 1:1 and matches the <img> (mipmaps still serve the small ball)
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const tw = Math.max(2, Math.round((el.offsetWidth || 1) * dpr));
        const th = Math.max(2, Math.round((el.offsetHeight || 1) * dpr));
        const scaled = document.createElement("canvas");
        scaled.width = tw;
        scaled.height = th;
        const sx = scaled.getContext("2d")!;
        sx.imageSmoothingEnabled = true;
        sx.imageSmoothingQuality = "high";
        sx.drawImage(im, 0, 0, tw, th);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scaled);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const L = new Map<string, WebGLUniformLocation | null>();
        const U = (n: string) => {
          if (!L.has(n)) L.set(n, gl!.getUniformLocation(prog, n));
          return L.get(n)!;
        };
        res = { prog, vao, buf, tex, U };
      } catch (e) {
        if (process.env.NODE_ENV !== "production") console.warn("[UnfurlDrawing] falling back to the plain image:", e);
        return fallback();
      }

      // the paper tone: the average of the drawing's own border
      try {
        const c2 = document.createElement("canvas");
        c2.width = c2.height = 24;
        const x = c2.getContext("2d", { willReadFrequently: true })!;
        x.drawImage(im, 0, 0, 24, 24);
        const d = x.getImageData(0, 0, 24, 24).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let yy = 0; yy < 24; yy++)
          for (let xx = 0; xx < 24; xx++) {
            if (xx > 1 && xx < 22 && yy > 1 && yy < 22) continue;
            const i = (yy * 24 + xx) * 4;
            r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
          }
        paper = [r / n / 255, g / n / 255, b / n / 255];
      } catch {}

      el.appendChild(canvas);
      layout();
      draw(0);
      setStage("ball");
      window.clearTimeout(safety);
      if (pendingPlay) play();
    };

    /* ---------- drawing ---------- */
    const draw = (u: number) => {
      if (!gl || !res || !canvas) return;
      const st = state(u);
      const dark = document.documentElement.dataset.theme === "dark";
      const { U } = res;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(res.prog);
      gl.bindVertexArray(res.vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, res.tex);
      gl.uniform1i(U("uTex"), 0);
      gl.uniform2f(U("uRes"), canvas.width, canvas.height);
      gl.uniform1f(U("uScale"), geom.boxH / canvas.height);
      gl.uniform2f(U("uHalf"), (0.5 * geom.boxW) / geom.boxH, 0.5);
      // keep the ball about the same visual size for any aspect ratio (prototype sheet: 0.79 : 1)
      gl.uniform1f(U("uBall"), Math.sqrt(geom.boxW / geom.boxH / 0.79));
      gl.uniform1f(U("uK"), st.k);
      gl.uniform1f(U("uB"), st.b);
      gl.uniform1f(U("uWob"), st.wob);
      gl.uniform1f(U("uSize"), st.size);
      gl.uniform1f(U("uRot"), st.rot);
      gl.uniform1f(U("uLift"), st.lift);
      gl.uniform1f(U("uSettle"), st.settle);
      gl.uniform1f(U("uResid"), STUDY.resid);
      gl.uniform1f(U("uSeed"), seed);
      gl.uniform1f(U("uTooth"), STUDY.tooth);
      gl.uniform1f(U("uShadow"), STUDY.shadow * (dark ? STUDY.darkShadow : 1));
      gl.uniform1f(U("uFold"), STUDY.fold);
      gl.uniform1f(U("uFine"), fine ? 1 : 0);
      gl.uniform3f(U("uPaper"), paper[0], paper[1], paper[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      dirty = false;
      lastU = u;
    };

    const finish = () => {
      // The last frame equals the plain image in position, size and colour. The <img> (and its fold-line
      // overlay) is revealed underneath, and the canvas fades off it over 200ms so that the sub-pixel
      // resampling difference between a canvas and an <img> is never seen as a pop. Then GL is released.
      draw(1);
      setStage("done");
      const c = canvas;
      if (!c) return teardown();
      c.style.transition = "opacity 200ms ease-out";
      requestAnimationFrame(() => {
        c.style.opacity = "0";
        window.setTimeout(teardown, 240);
      });
    };

    let frozen = false;
    if (process.env.NODE_ENV !== "production") {
      // development-only hook for visual tests: freeze the timeline and draw any moment (0…1)
      (el as HTMLElement & { __unfurl?: unknown }).__unfurl = {
        seek: (u: number) => {
          frozen = true;
          draw(u);
        },
        ready: () => !!gl,
      };
    }
    const tick = (now: number) => {
      raf = 0;
      if (disposed || !gl || frozen) return;
      if (document.visibilityState !== "visible") return; // resumes on visibilitychange
      let u = 0;
      if (t0 !== null) u = Math.max(0, Math.min(1, (now - t0) / (STUDY.dur * 1000)));
      if (u !== lastU || dirty) draw(u);
      if (t0 !== null && u >= 1) return finish();
      if (t0 !== null || dirty) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    let pendingPlay = false;
    let played = false;
    const play = () => {
      if (played) return;
      if (!gl) {
        pendingPlay = true;
        return;
      }
      played = true;
      el.setAttribute("data-unfurl", "playing");
      t0 = performance.now() + STUDY.delay * 1000;
      kick();
    };

    /* ---------- teardown: release the WebGL context ---------- */
    function teardown() {
      cancelAnimationFrame(raf);
      raf = 0;
      if (gl) {
        if (res) {
          gl.deleteTexture(res.tex);
          gl.deleteBuffer(res.buf);
          gl.deleteVertexArray(res.vao);
          gl.deleteProgram(res.prog);
        }
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
      canvas?.remove();
      gl = null;
      res = null;
      canvas = null;
    }

    /* ---------- observers ---------- */
    // create the context just before the drawing scrolls in
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        // fetch the image now rather than waiting for the browser's lazy-load distance
        if (img.current && img.current.loading === "lazy") img.current.loading = "eager";
        init();
      },
      { rootMargin: "35% 0px 35% 0px" },
    );
    // if nothing is ready shortly after it is actually on screen, show the plain image instead of an empty box
    const armSafety = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      armSafety.disconnect();
      safety = window.setTimeout(() => {
        if (el.getAttribute("data-unfurl") === "pending") fallback();
      }, 2500);
    });
    armSafety.observe(el);
    // play once when 60% of it is visible
    const onScreen = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6 || (e.isIntersecting && e.intersectionRect.height >= innerHeight * 0.6)) {
          onScreen.disconnect();
          play();
        }
      },
      { threshold: [0, 0.6, 1] },
    );
    near.observe(el);
    onScreen.observe(el);

    const ro = new ResizeObserver(() => {
      if (!canvas) return;
      layout();
      kick();
    });
    ro.observe(el);
    const mo = new MutationObserver(() => {
      dirty = true; // theme changed: redraw the current frame, never replay
      kick();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const onVis = () => {
      if (document.visibilityState === "visible") kick();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      disposed = true;
      window.clearTimeout(safety);
      near.disconnect();
      armSafety.disconnect();
      onScreen.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      teardown();
    };
  }, [seed]);

  const folds = foldLines(seed);
  const hx = (0.5 * width) / height;
  const fid = Math.round(seed * 100);

  return (
    <div ref={box} className={s.box} data-unfurl="pending" style={{ aspectRatio: `${width} / ${height}` }}>
      <Image ref={img} src={src} alt={alt} fill sizes={sizes} className={s.img} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} />
      {/* the faint fold lines the paper keeps: drawn in the shader while it plays, here once it is flat.
          Two layers so each blends straight onto the image: creases multiply, ridges add light. */}
      {(["crease", "ridge"] as const).map((kind) => (
        <svg
          key={kind}
          className={`${s.folds} ${kind === "crease" ? s.crease : s.ridge}`}
          viewBox={`${r5(-hx)} -0.5 ${r5(2 * hx)} 1`}
          preserveAspectRatio="none"
          aria-hidden
        >
          <defs>
            <filter id={`${kind}-${fid}`} x="-1" y="-1" width="3" height="3">
              <feGaussianBlur stdDeviation="0.0023" />
            </filter>
          </defs>
          <g transform="scale(1 -1)" filter={`url(#${kind}-${fid})`}>
            {folds.map((f, i) => {
              if (kind === "ridge" && !f.light) return null;
              const o = kind === "crease" ? f.off : f.off + 0.0045;
              const seg = clipToSheet(f.ang, o, hx);
              if (!seg) return null;
              return (
                <line
                  key={i}
                  x1={r5(seg[0])}
                  y1={r5(seg[1])}
                  x2={r5(seg[2])}
                  y2={r5(seg[3])}
                  strokeWidth={r5((kind === "crease" ? f.w : 0.003) * Math.sqrt(Math.PI))}
                  strokeOpacity={r5(kind === "crease" ? 0.07 * f.dark : f.light)}
                />
              );
            })}
          </g>
        </svg>
      ))}
    </div>
  );
}
