/** Shared shape for every piece of work on the site. */
export type Work = {
  /** Path under /public, e.g. "/work/cinema/periquete.jpg" */
  src: string;
  /** Pixel size of the file, used by next/image to reserve space */
  width: number;
  height: number;
  alt: string;
  title: string;
  year: number | string;
  medium: string;
  /** Where the work lives (film page, Vimeo, shop…). Use "#" until real. */
  link: string;
  /** Who made the placeholder file. Delete when the real asset arrives. */
  credit?: { author: string; source: string; licence: string };
};

export type Film = Work & {
  /** Iñigo's role on the production, shown on the still. */
  role: string;
  /** Short logline, one sentence. */
  logline: string;
  runtime?: string;
};

export type AnalogPhoto = Work & {
  /** Frame number as printed on the film edge, e.g. "14A" */
  frame: string;
  stock: string;
  /** Circled in grease pencil on the contact sheet. */
  favourite?: boolean;
};

export type DigitalPhoto = Work & {
  exif: { camera: string; lens: string; focal: string; aperture: string; shutter: string; iso: number };
};

export type Drawing = Work & {
  /** Kept short for the hover label: "Oils", "Charcoal", "Watercolour" */
  mediumShort: "Oils" | "Charcoal" | "Watercolour";
  size: string;
};
