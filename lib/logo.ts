/**
 * Geometry and constants for the "Riso Snap" logo, ported unchanged from
 * reference/logo-riso-snap.html. Do not tune these: the rest pose depends on them.
 */

export const TAU = 2 * Math.PI;

/* Tilde: Didone-style calligraphic stroke, hairline tips, thick middle. */
export const TW = 38;
export const TN = 44;
export const HAIR = 0.7;
export const THICK = 3.5;
export const TY = -14;
export const AMP = 4;

/* Eyes: tall narrow ovals, tilted -12deg, right eye 2.2 units higher. */
export const ERX = 5.4;
export const ERY = 9.6;
export const EXC = 9;
export const EY = 10;
export const EROT = -12;

/* The whole lockup is drawn in local units and scaled by S inside a 360 × 300 box. */
export const S = 5.2;
export const MAXL = 5;
export const VIEW = { w: 360, h: 300, cx: 180, cy: 150 };

/** The six A24 palette tokens, in order: red, orange, yellow, green, cyan, blue. */
export const A24_TOKENS = ["--a24-red", "--a24-orange", "--a24-yellow", "--a24-green", "--a24-cyan", "--a24-blue"] as const;
export const A24_VARS = A24_TOKENS.map((t) => `var(${t})`);

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const smooth = (v: number) => {
  v = clamp(v, 0, 1);
  return v * v * (3 - 2 * v);
};

/** The tilde outline at a given wave amplitude and phase (verbatim from the reference). */
export function tildeD(amp: number, ph: number) {
  const Lp: string[] = [];
  const Rp: string[] = [];
  const s = (amp * TAU) / TW;
  const mx = s / Math.sqrt(1 + s * s);
  for (let i = 0; i <= TN; i++) {
    const u = i / TN;
    const x = -TW / 2 + TW * u;
    const y = -amp * Math.sin(TAU * u + ph);
    const sl = (-amp * TAU * Math.cos(TAU * u + ph)) / TW;
    const phi = Math.atan(sl);
    const nx = -Math.sin(phi);
    const ny = Math.cos(phi);
    const mod = Math.min(1, Math.abs(Math.sin(phi)) / mx);
    const env = Math.pow(Math.sin(Math.PI * u), 0.6);
    const w = (HAIR + (THICK - HAIR) * env * (0.25 + 0.75 * mod)) / 2;
    Lp.push((x + nx * w).toFixed(2) + " " + (y + ny * w + TY).toFixed(2));
    Rp.push((x - nx * w).toFixed(2) + " " + (y - ny * w + TY).toFixed(2));
  }
  return "M" + Lp.join("L") + "L" + Rp.reverse().join("L") + "Z";
}

/** The rest pose: no breathing offset, no wave phase. */
export const REST_TILDE = tildeD(AMP, 0);
export const REST_ROOT = `translate(${VIEW.cx} ${VIEW.cy}) rotate(0) scale(${S})`;
export const REST_EYE_L = `translate(${-EXC} ${EY}) rotate(${EROT}) scale(1 1)`;
export const REST_EYE_R = `translate(${EXC} ${EY - 2.2}) rotate(${EROT}) scale(1 1)`;

/** Off-register colour layers at rest (the snap moves the colours, never the offsets). */
export const RISO_A = { dx: 0.8, dy: 0.7, sw: 0.8 };
export const RISO_B = { dx: -0.7, dy: -0.5, sw: 0.8 };

/**
 * A tight crop of the 360 × 300 box around the logo at rest (with room for the breathing
 * and hover growth). Spins, orbiting dots and double vision draw past it: the SVG keeps
 * overflow visible.
 */
export const CROP = { x: 72, y: 34, w: 216, h: 228 };
