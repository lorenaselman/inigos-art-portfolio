/**
 * Every tunable animation number on the site lives in this file.
 */

export const ease = {
  out: [0.23, 1, 0.32, 1] as const,
  inOut: [0.77, 0, 0.175, 1] as const,
  drawer: [0.32, 0.72, 0, 1] as const,
};

/**
 * Postage-stamp click, studied frame by frame from reference/photo-click-postage-stamps.mp4:
 *  - 0–170ms: the page drops to near-black, the other stamps fade back
 *  - the stamp lifts, straightens out of its tilt (with a hair of overshoot), grows and travels to centre
 *  - a light sweep crosses the stamp while it travels, then a pointer-following sheen stays on it
 *  - close is the same path reversed, quicker
 */
export const stampConfig = {
  open: { type: "spring" as const, duration: 0.38, bounce: 0.14 },
  close: { type: "spring" as const, duration: 0.28, bounce: 0 },
  /** Opacity of the warm-night backdrop (rgb from the --night token). */
  backdrop: { light: 0.86, dark: 0.9, duration: 0.2 },
  /** How much the rest of the grid recedes while one stamp is up. */
  others: { scale: 0.985, y: 6, opacity: 0.35 },
  /** Size of the open stamp, as a share of the viewport. */
  maxSize: { w: 0.78, h: 0.8 },
  /** Corner radius of the photo thumbnails in px. Keep equal to --photo-radius in Galleries.module.css. */
  radius: 18,
  /** Starting tilt range for thumbnails in degrees, and the overshoot on arrival. */
  tilt: 2.2,
  overshoot: -0.6,
  /** Lift: drop-shadow strength while open (rgb from --shadow-rgb). */
  lift: { blur: 40, y: 24, alpha: 0.45 },
  light: {
    /** rgb triplets, all warm whites: restrained, never a flash. Analog is a touch warmer. */
    colour: { light: "255 246 232", dark: "255 240 222", analog: "255 228 198" },
    /** Peak opacity of the bloom as the stamp lifts. */
    bloom: 0.32,
    bloomDuration: 0.34,
    /** Resting pointer sheen once open. */
    sheen: 0.12,
  },
  /** Swipe-to-close: distance in px or velocity in px/s, whichever trips first. */
  swipe: { distance: 110, velocity: 500 },
};

export const themeConfig = {
  /** Cross-fade of the colour tokens when the theme changes (ms). The knob slide lives in ThemeSlider.module.css. */
  fadeDuration: 400,
};

/** Candlelight that follows the cursor (desktop only). Strength comes from --glow-opacity. */
export const cursorGlowConfig = {
  size: 560,
  /** 0..1 per frame; lower = lazier, more like a flame. */
  follow: 0.12,
};
