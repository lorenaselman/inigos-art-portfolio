/**
 * Site-wide settings. Every contact address and social link lives here and only here.
 */
export const site = {
  name: "Iñigo Marcos",
  fullName: "Iñigo Marcos Llamas",
  tagline: "Filmmaker and photographer, from Ciudad de México to Madrid",
  city: "Madrid",
  /** The two cities of the site: where he comes from and where he works. Shown with live local time. */
  cities: [
    { name: "Ciudad de México", short: "CDMX", timeZone: "America/Mexico_City" },
    { name: "Madrid", short: "MAD", timeZone: "Europe/Madrid" },
  ],
  /** From the CV. Used by "Request the full script" and the contact popover. */
  email: "marcosinigoll@gmail.com",
  social: {
    // TODO real asset: replace with Iñigo's real Instagram profile
    instagram: "https://www.instagram.com/your-handle",
    linkedin: "https://www.linkedin.com/in/i%C3%B1igo-marcos-llamas-249647280/",
  },
  scriptRequest: {
    subject: "Script request: Adventures in the Land of Music",
    body: "Hello Iñigo,\n\nI'd like to read the full screenplay of \"Adventures in the Land of Music\".\n\nName:\nCompany / project:\n\nThank you.",
  },
  /** Public CV, generated from content/cv.ts by `pnpm cv:pdf`. */
  cvPdf: "/inigo-marcos-cv.pdf",
  /** Newspaper furniture for the masthead. Bump the volume once a year if you like. */
  edition: { volume: "Vol. I", founded: 2020 },
} as const;

export const nav = [
  { href: "/cinema", label: "Cinema" },
  { href: "/photography", label: "Photography" },
  { href: "/drawings", label: "Drawings" },
  { href: "/about", label: "About" },
] as const;

export function mailto(to: string, subject: string, body?: string) {
  const q = new URLSearchParams({ subject, ...(body ? { body } : {}) });
  // URLSearchParams encodes spaces as "+", which mail clients show literally.
  return `mailto:${to}?${q.toString().replace(/\+/g, "%20")}`;
}
